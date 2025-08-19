import React, { useState, useContext } from "react";
import { AuthContext } from "../Context/AuthContext";
import { useNavigate, Link } from "react-router-dom";
import "./Signup.css";

const Signup = () => {
  const { signup } = useContext(AuthContext);
  const navigate = useNavigate();

  const [formData, setFormData] = useState({
    name: "",
    email: "",
    password: ""
  });

  const [error, setError] = useState("");

  const handleChange = (e) => {
    setFormData(prev => ({
      ...prev,
      [e.target.name]: e.target.value
    }));
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    const { name, email, password } = formData;

    if (!name || !email || !password) {
      setError("Please fill in all fields");
      return;
    }

    const ok = await signup(name, email, password);
    if (ok) {
      alert("Signup successful!");
      navigate("/");
    } else {
      setError("Signup failed. Try again.");
    }
  };

  return (
    <div className="auth-container">
      <h2>Create Your Account</h2>
      <form onSubmit={handleSubmit} className="auth-form">
        <input type="text" name="name" placeholder="Full Name"
          value={formData.name} onChange={handleChange} required />
        <input type="email" name="email" placeholder="Email Address"
          value={formData.email} onChange={handleChange} required />
        <input type="password" name="password" placeholder="Create Password"
          value={formData.password} onChange={handleChange} required />

        {error && <p className="error-msg">{error}</p>}

        <button type="submit" className="auth-btn">Sign Up</button>
        <p>Already have an account? <Link to="/login">Login</Link></p>
      </form>
    </div>
  );
};

export default Signup;
