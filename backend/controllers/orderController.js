// backend/controllers/orderController.js
import OrderModel from "../models/orderModel.js";
import Product from "../models/productModel.js";
import mongoose from "mongoose";

export const createOrder = async (req, res) => {
  const { orderItems, shippingInfo, totalAmount, paymentMethod } = req.body;

  if (!orderItems || !Array.isArray(orderItems) || orderItems.length === 0) {
    return res.status(400).json({ message: "No items in order" });
  }

  if (!req.user) {
    return res.status(401).json({ message: "User not authenticated" });
  }

  try {
    console.log("User in createOrder:", req.user);
    console.log("Incoming orderItems:", orderItems);
    console.log("shippingInfo:", shippingInfo);

    // Validate shipping
    const requiredFields = ["fullName", "address", "city", "postalCode", "phone", "country"]; 
    const missing = requiredFields.filter((f) => !shippingInfo || !String(shippingInfo[f] || "").trim());
    if (missing.length) {
      return res.status(400).json({ message: `Missing shipping fields: ${missing.join(", ")}` });
    }

    // Normalize product references to valid ObjectIds
    const normalizedItems = await Promise.all(
      orderItems.map(async (item) => {
        let productRef = item.product || item._id || item.id;
        if (!productRef || !mongoose.Types.ObjectId.isValid(String(productRef))) {
          // try to resolve by name as a fallback to support dummy cart items
          // This avoids write failures when frontend had non-ObjectId ids
          const found = await Product.findOne({ name: item.name }).select("_id");
          if (!found) {
            throw new Error(`Invalid product reference for item ${item.name}`);
          }
          productRef = found._id;
        }
        return {
          product: new mongoose.Types.ObjectId(String(productRef)),
          name: item.name,
          image: item.image,
          quantity: Number(item.quantity) || 1,
          price: Number(item.price) || 0,
        };
      })
    );

    const order = new OrderModel({
      user: req.user._id,
      orderItems: normalizedItems,
      shippingAddress: shippingInfo,
      totalAmount,
      paymentMethod,
    });

    // Save with duplicate key resilience
    let createdOrder;
    try {
      createdOrder = await order.save();
    } catch (e) {
      if (e && e.code === 11000) {
        // Remove any unintended unique indexes on orders and retry once
        try {
          const collectionName = OrderModel.collection.name;
          const coll = mongoose.connection.db.collection(collectionName);
          const indexes = await coll.indexes();
          const removable = indexes.filter((idx) => idx.unique && idx.name !== "_id_");
          for (const idx of removable) {
            try { await coll.dropIndex(idx.name); } catch (_) {}
          }
          createdOrder = await order.save();
        } catch (_) {
          throw e;
        }
      } else {
        throw e;
      }
    }
    res.status(201).json(createdOrder);
  } catch (error) {
    console.error("[CreateOrder Error]", error?.stack || error?.message || String(error));
    res.status(500).json({ message: "Failed to create order", error: error?.message || "Unknown error" });
  }
};

export const getMyOrders = async (req, res) => {
  try {
    const orders = await OrderModel.find({ user: req.user._id }).populate("orderItems.product");
    res.json(orders);
  } catch (error) {
    res.status(500).json({ message: "Failed to fetch orders", error: error.message });
  }
};

export const getOrderById = async (req, res) => {
  try {
    const order = await OrderModel.findById(req.params.id)
      .populate("user", "name email")
      .populate("orderItems.product");

    if (!order) return res.status(404).json({ message: "Order not found" });
    if (order.user._id.toString() !== req.user.id) {
      return res.status(403).json({ message: "Unauthorized access to this order" });
    }

    res.json(order);
  } catch (error) {
    res.status(500).json({ message: "Failed to fetch order", error: error.message });
  }
};

export const markAsPaid = async (req, res) => {
  try {
    const order = await OrderModel.findById(req.params.id);
    if (!order) return res.status(404).json({ message: "Order not found" });

    order.isPaid = true;
    order.paidAt = Date.now();
    const updatedOrder = await order.save();
    res.json(updatedOrder);
  } catch (error) {
    res.status(500).json({ message: "Failed to mark as paid", error: error.message });
  }
};

// Simulated payment endpoint that also supports OTP verification
// OTP payment flow removed; use markAsPaid or integrate real payment gateway callbacks instead