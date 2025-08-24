// src/components/PrivateRoute.jsx
import React from "react";
import { Navigate } from "react-router-dom";

const PrivateRoute = ({ children }) => {
  const isAuthenticated = localStorage.getItem("token"); // or context

  return isAuthenticated ? children : <Navigate to="/Authform" />;
};

export default PrivateRoute;
