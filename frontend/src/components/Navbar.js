import React, { useContext, useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import "./Navbar.css";
import { CartContext } from "../Context/CartContext";
import { AuthContext } from "../Context/AuthContext";
import Logo from "../assets/vistora-logo.svg";

const Navbar = () => {
  const { cartItems } = useContext(CartContext);
  const { currentUser, logout } = useContext(AuthContext);
  const navigate = useNavigate();
  const [q, setQ] = useState("");

  const handleLogout = () => {
    logout();
    navigate("/login");
  };

  const onSearch = (e) => {
    e.preventDefault();
    const query = q.trim();
    if (query) navigate(`/product?q=${encodeURIComponent(query)}`);
  };

  return (
    <nav className="navbar">
      <div className="navbar-logo">
        <Link to="/" className="brand">
          <img src={Logo} alt="Vistora" className="brand-logo" />
          <span className="brand-text">Vistora</span>
        </Link>
      </div>
      <ul className="navbar-links">
        <li><Link to="/">Home</Link></li>
        <li><Link to="/product">Product</Link></li>
        <li><Link to="/contact">Contact</Link></li>
        <li><Link to="/cart">Cart({cartItems.length})</Link></li>
        {currentUser && <li><Link to="/orders">Orders</Link></li>}
      </ul>
      <div className="navbar-auth">
        {currentUser ? (
          <>
            <span className="welcome-msg">Welcome, {currentUser.name || currentUser.email}</span>
            <button onClick={handleLogout} className="btn-logout">Logout</button>
          </>
        ) : (
          <>
            <Link to="/signup" className="btn-signup">Signup</Link>
            <Link to="/login" className="btn-login">Login</Link>
          </>
        )}
      </div>
      <form className="navbar-search" onSubmit={onSearch} style={{ marginLeft: 12 }}>
        <input
          type="text"
          placeholder="Search products..."
          value={q}
          onChange={(e) => setQ(e.target.value)}
          style={{ padding: "6px 8px", borderRadius: 6, border: "1px solid #ddd" }}
        />
      </form>
    </nav>
  );
};

export default Navbar;
