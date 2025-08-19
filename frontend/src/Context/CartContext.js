// src/Context/CartContext.js
import { createContext, useState, useEffect } from "react";

export const CartContext = createContext();

export const CartProvider = ({ children }) => {
  // Load initial cart from localStorage or use empty array
  const [cartItems, setCartItems] = useState(() => {
    try {
      const savedCart = localStorage.getItem("mycart");
      return savedCart ? JSON.parse(savedCart) : [];
    } catch (error) {
      console.error("Failed to parse cart from localStorage", error);
      return [];
    }
  });

  // Save cartItems to localStorage whenever it changes
  useEffect(() => {
    localStorage.setItem("mycart", JSON.stringify(cartItems));
  }, [cartItems]);

  const safeProductId = (product) => {
    // product can be an object with _id, id, or already a string id
    if (!product) return null;
    if (typeof product === "string") return product;
    if (product._id) return String(product._id);
    if (product.id) return String(product.id);
    // fallback - stringify object (not ideal but prevents crash)
    return String(product);
  };

  const addToCart = (product) => {
    const productId = safeProductId(product);
    if (!productId) {
      console.warn("addToCart called with invalid product:", product);
      return;
    }

    const existingItem = cartItems.find((item) => item.product === productId);

    if (existingItem) {
      setCartItems((prevItems) =>
        prevItems.map((item) =>
          item.product === productId
            ? { ...item, quantity: item.quantity + 1 }
            : item
        )
      );
    } else {
      setCartItems((prevItems) => [
        ...prevItems,
        {
          product: productId, // store as string id
          name: product.name,
          price: product.price,
          image: product.image,
          quantity: 1,
        },
      ]);
    }
  };

  const increaseQty = (productId) => {
    setCartItems((prevItems) =>
      prevItems.map((item) =>
        item.product === productId
          ? { ...item, quantity: item.quantity + 1 }
          : item
      )
    );
  };

  const decreaseQty = (productId) => {
    setCartItems((prevItems) =>
      prevItems
        .map((item) =>
          item.product === productId
            ? { ...item, quantity: item.quantity - 1 }
            : item
        )
        .filter((item) => item.quantity > 0)
    );
  };

  const removeFromCart = (productId) => {
    setCartItems((prevItems) =>
      prevItems.filter((item) => item.product !== productId)
    );
  };

  const clearCart = () => {
    setCartItems([]);
    localStorage.removeItem("mycart");
  };

  const getTotalPrice = () => {
    return cartItems.reduce(
      (total, item) => total + item.price * item.quantity,
      0
    );
  };

  return (
    <CartContext.Provider
      value={{
        cartItems,
        addToCart,
        increaseQty,
        decreaseQty,
        removeFromCart,
        clearCart,
        getTotalPrice,
      }}
    >
      {children}
    </CartContext.Provider>
  );
};
