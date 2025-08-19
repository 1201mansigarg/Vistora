import React, { useContext } from "react";
import { Navigate, useLocation } from "react-router-dom";
import { AuthContext } from "../Context/AuthContext";

const ProtectedRoute = ({ children }) => {
  const { currentUser, loading } = useContext(AuthContext);
  const location=useLocation();

  if (loading) return null; 

  return currentUser ? children : <Navigate to="/login" state={{from:location}} replace />;
};

export default ProtectedRoute;
