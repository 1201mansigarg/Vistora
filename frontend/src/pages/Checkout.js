// src/components/Checkout.js
import React, { useContext, useState } from "react";
import { CartContext } from "../Context/CartContext";
import { useNavigate } from "react-router-dom";
import axios from "axios";
import "./Checkout.css";

const Checkout = () => {
  const { cartItems, getTotalPrice, clearCart } = useContext(CartContext);
  const navigate = useNavigate();

  const [formData, setFormData] = useState({
    fullName: "",
    address: "",
    city: "",
    postalCode: "",
    phone: "",
    country: "India",
    paymentMethod: "cod",
  });
  const [placing, setPlacing] = useState(false);

  const handleChange = (e) => {
    setFormData({ ...formData, [e.target.name]: e.target.value });
  };

  const handleSubmit = async (e) => {
    e.preventDefault();

    const token = localStorage.getItem("vistora-token");
    console.log("Token sent:", token);

    if (!token) {
      navigate("/login");
      return;
    }

    if (!cartItems || cartItems.length === 0) {
      alert("Your cart is empty.");
      return;
    }

    // Build payload ensuring product id is present
    const payload = {
      orderItems: cartItems.map((item) => ({
        // prefer a product id string that backend expects
        product: item.product || item._id || item.id,
        name: item.name,
        price: item.price,
        quantity: item.quantity,
        image: item.image,
      })),
      shippingInfo: formData,
      totalAmount: getTotalPrice(),
      paymentMethod: formData.paymentMethod,
    };

    console.log("Order payload:", payload);

    try {
      setPlacing(true);
      const res = await axios.post("http://localhost:5000/api/orders", payload, {
        headers: {
          Authorization: `Bearer ${token}`,
          "Content-Type": "application/json",
        },
      });

      if (res.status === 201) {
        // If paying by card, immediately mark as paid (no OTP)
        if (formData.paymentMethod === "card") {
          const orderId = res.data._id;
          const payRes = await axios.put(
            `http://localhost:5000/api/orders/${orderId}/pay`,
            {},
            { headers: { Authorization: `Bearer ${token}` } }
          );
          if (!payRes || payRes.status >= 400) {
            alert("Payment failed. Please try again.");
            setPlacing(false);
            return;
          }
        }
        console.log("Order placed:", res.data);
        clearCart();
        navigate("/thankyou");
      } else {
        console.warn("Unexpected response status:", res.status, res.data);
        alert("Something went wrong while placing your order.");
      }
    } catch (error) {
      console.error("Error placing order:", error.response?.data || error.message);
      alert(error.response?.data?.message || "Failed to place order. Please try again later.");
    } finally {
      setPlacing(false);
    }
  };

  return (
    <div className="checkout-container">
      <h2>Checkout</h2>
      <div className="checkout-wrapper">
        <div className="checkout-summary">
          <h3>Cart Summary</h3>
          {(!cartItems || cartItems.length === 0) ? (
            <p>Your cart is empty.</p>
          ) : (
            cartItems.map((item, index) => (
              <div key={item.product || item._id || index} className="checkout-item">
                <img src={item.image} alt={item.name} />
                <div>
                  <h4>{item.name}</h4>
                  <p>Price: ₹{item.price}</p>
                  <p>Quantity: {item.quantity}</p>
                  <p>Total: ₹{item.price * item.quantity}</p>
                </div>
              </div>
            ))
          )}
          <h3 className="checkout-total">Total: ₹{getTotalPrice()}</h3>
        </div>

        <div className="checkout-form">
          <h3>Shipping Info</h3>
          <form onSubmit={handleSubmit}>
            <input
              type="text"
              name="fullName"
              placeholder="Full Name"
              value={formData.fullName}
              onChange={handleChange}
              required
            />
            <input
              type="text"
              name="address"
              placeholder="Address"
              value={formData.address}
              onChange={handleChange}
              required
            />
            <input
              type="text"
              name="city"
              placeholder="City"
              value={formData.city}
              onChange={handleChange}
              required
            />
            <input
              type="text"
              name="postalCode"
              placeholder="Pincode"
              value={formData.postalCode}
              onChange={handleChange}
              required
            />
            <input
              type="text"
              name="phone"
              placeholder="Phone Number"
              value={formData.phone}
              onChange={handleChange}
              required
            />

            <h3>Payment Method</h3>
            <select
              name="paymentMethod"
              value={formData.paymentMethod}
              onChange={handleChange}
              required
            >
              <option value="">Select</option>
              <option value="cod">Cash on Delivery</option>
              <option value="card">Credit/Debit Card</option>
            </select>
            {formData.paymentMethod === "card" && null}

            <button type="submit" className="place-order-btn" disabled={placing}>
              {placing ? "Placing..." : "Place Order"}
            </button>
          </form>
        </div>
      </div>
    </div>
  );
};

export default Checkout;
