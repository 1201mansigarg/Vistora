import React, { useContext } from "react";
import { CartContext } from "../Context/CartContext";
import { useNavigate } from "react-router-dom";
import "./Cart.css";

const Cart = () => {
  const { cartItems, increaseQty, decreaseQty, removeFromCart, clearCart, getTotalPrice } = useContext(CartContext);
  const navigate = useNavigate();

  const goToCheckout = () => {
    navigate("/checkout");
  };

  return (
    <div className="cart-container">
      {cartItems.map((item) => (
        <div key={item.product} className="cart-item">
          <img src={item.image} alt={item.name} className="cart-product-image" />
          <div className="cart-details">
            <h3>{item.name}</h3>
            <p>Price: ₹{item.price}</p>

            <div className="quantity-controls">
              <button onClick={() => decreaseQty(item.product)}>-</button>
              <span>{item.quantity}</span>
              <button onClick={() => increaseQty(item.product)}>+</button>
            </div>

            <p>Subtotal: ₹{(item.price * item.quantity).toFixed(2)}</p>
            <button className="remove-btn" onClick={() => removeFromCart(item.product)}>
              Remove
            </button>
          </div>
        </div>
      ))}

      <div className="cart-total">Total: ₹{getTotalPrice()}</div>

      <div className="cart-buttons">
        <button onClick={clearCart}>Clear Cart</button>
        <button onClick={goToCheckout}>Proceed to Checkout</button>
      </div>
    </div>
  );
};

export default Cart;
