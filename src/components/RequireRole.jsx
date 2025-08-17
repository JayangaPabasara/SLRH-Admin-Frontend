import React from "react";
import { Navigate } from "react-router-dom";
import { getCurrentUser } from "../util/auth.js";

const RequireRole = ({ roles = [], children }) => {
  const user = getCurrentUser();

  if (!user) {
    return <Navigate to="/" replace />;
  }

  if (user.role === "Admin") return children;

  if (!roles || roles.length === 0) {
    return children; 
  }

  if (!roles.includes(user.role)) {
    return <Navigate to="/admin/unauthorized" replace />;
  }

  return children;
};

export default RequireRole;
