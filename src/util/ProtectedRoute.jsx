import React from "react";
import { Navigate, useLocation } from "react-router-dom";

const ProtectedRoute = ({ children }) => {
  const location = useLocation();
  const raw = localStorage.getItem("adminUser");
  let isAdminLoggedIn = false;

  try {
    isAdminLoggedIn = !!(raw && JSON.parse(raw));
  } catch {
    isAdminLoggedIn = false;
  }

  if (!isAdminLoggedIn) {
    return <Navigate to="/" state={{ from: location }} replace />;
  }

  return children;
};

export default ProtectedRoute;
