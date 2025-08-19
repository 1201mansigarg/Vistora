import CartModel from "../models/cartModel.js";

// ✅ Correct version of getCart
export const getCart = async (req, res) => {
  try {
    const cart = await CartModel.findOne({ user: req.user._id }).populate("items.product");

    if (!cart) {
      return res.status(200).json({ items: [], totalAmount: 0 });
    }

    const items = cart.items.map((item) => {
      return {
        _id: item.product._id,
        name: item.product.name,
        price: item.product.price,
        image: item.product.image, // ✅ Ensure your Product model has `image` field
        quantity: item.quantity,
      };
    });

    const totalAmount = items.reduce((acc, item) => acc + item.price * item.quantity, 0);

    res.status(200).json({ items, totalAmount });
  } catch (error) {
    res.status(500).json({ message: "Failed to fetch cart", error: error.message });
  }
};

export const addToCart = async (req, res) => {
  const { productId, quantity = 1 } = req.body;
  try {
    let cart = await CartModel.findOne({ user: req.user.id });
    if (!cart) cart = new CartModel({ user: req.user.id, items: [] });

    const idx = cart.items.findIndex(item => item.product.toString() === productId);
    if (idx >= 0) {
      cart.items[idx].quantity += quantity;
    } else {
      cart.items.push({ product: productId, quantity });
    }
    await cart.save();
    res.json(cart);
  } catch (error) {
    res.status(500).json({ message: "Failed to add to cart", error: error.message });
  }
};

export const decreaseFromCart = async (req, res) => {
  const { productId } = req.body;
  try {
    const cart = await CartModel.findOne({ user: req.user.id });
    if (!cart) return res.status(404).json({ message: "Cart not found" });

    const idx = cart.items.findIndex(item => item.product.toString() === productId);
    if (idx >= 0) {
      if (cart.items[idx].quantity > 1) {
        cart.items[idx].quantity -= 1;
      } else {
        cart.items.splice(idx, 1);
      }
      await cart.save();
      res.json(cart);
    } else {
      res.status(404).json({ message: "Product not in cart" });
    }
  } catch (error) {
    res.status(500).json({ message: "Failed to decrease quantity", error: error.message });
  }
};

export const removeFromCart = async (req, res) => {
  const { productId } = req.params;
  try {
    const cart = await CartModel.findOne({ user: req.user.id });
    if (!cart) return res.status(404).json({ message: "Cart not found" });

    cart.items = cart.items.filter(item => item.product.toString() !== productId);
    await cart.save();
    res.json(cart);
  } catch (error) {
    res.status(500).json({ message: "Failed to remove product", error: error.message });
  }
};

export const clearCart = async (req, res) => {
  try {
    const cart = await CartModel.findOne({ user: req.user.id });
    if (cart) {
      cart.items = [];
      await cart.save();
    }
    res.json({ message: "Cart cleared" });
  } catch (error) {
    res.status(500).json({ message: "Failed to clear cart", error: error.message });
  }
};
