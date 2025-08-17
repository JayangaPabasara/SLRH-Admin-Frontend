import React from "react";
import { Link } from "react-router-dom";

const Unauthorized = () => {
  return (
    <div className="min-h-[60vh] flex flex-col items-center justify-center">
      <h2 className="text-2xl font-bold mb-4">Unauthorized</h2>
      <p className="mb-4">You do not have permission to view this page.</p>
      <Link to="/admin/dashboard" className="text-blue-600 underline">
        Back to dashboard
      </Link>
    </div>
  );
};

export default Unauthorized;
