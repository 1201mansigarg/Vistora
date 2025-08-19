import express from "express";
import { createOrder, getMyOrders, getOrderById, markAsPaid } from "../controllers/orderController.js";
import protect from "../middleware/authMiddleware.js";

const router = express.Router();

// Create new order
router.post("/", protect, createOrder);

// Get logged-in user's orders
router.get("/myorders", protect, getMyOrders);

// Get specific order by ID
router.get("/:id", protect, getOrderById);

// Mark order as paid
router.put("/:id/pay", protect, markAsPaid);

// OTP payment route removed

export default router;
