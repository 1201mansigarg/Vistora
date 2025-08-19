// src/Context/AuthContext.js
import React, { createContext, useState, useEffect } from "react";
import axios from "axios";

export const AuthContext = createContext();

export const AuthProvider = ({ children }) => {
  const [currentUser, setCurrentUser] = useState(null);
  const [token, setToken] = useState(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const storedUser = localStorage.getItem("vistora-user");
    const storedToken = localStorage.getItem("vistora-token");
    if (storedUser) {
      try {
        setCurrentUser(JSON.parse(storedUser));
      } catch (e) {
        console.error("Failed to parse vistora-user", e);
      }
    }
    if (storedToken) {
      setToken(storedToken);
    }
    setLoading(false);
  }, []);

  useEffect(() => {
    if (currentUser) {
      localStorage.setItem("vistora-user", JSON.stringify(currentUser));
    } else {
      localStorage.removeItem("vistora-user");
    }
  }, [currentUser]);

  useEffect(() => {
    if (token) {
      localStorage.setItem("vistora-token", token);
    } else {
      localStorage.removeItem("vistora-token");
    }
  }, [token]);

  const signup = async (name, email, password) => {
    try {
      const res = await axios.post("http://localhost:5000/api/users/signup", {
        name,
        email,
        password,
      });
      setCurrentUser(res.data.user);
      setToken(res.data.token);
      return true;
    } catch (err) {
      console.error("Signup failed", err);
      return false;
    }
  };

  const login = async (email, password) => {
    try {
      const res = await axios.post("http://localhost:5000/api/users/login", {
        email,
        password,
      });
      setCurrentUser(res.data.user);
      setToken(res.data.token || res.data.accessToken || res.data.authToken);
      return true;
    } catch (err) {
      console.error("Login failed", err);
      return false;
    }
  };

  const logout = () => {
    setCurrentUser(null);
    setToken(null);
  };

  return (
    <AuthContext.Provider value={{ currentUser, token, loading, login, signup, logout }}>
      {children}
    </AuthContext.Provider>
  );
};
