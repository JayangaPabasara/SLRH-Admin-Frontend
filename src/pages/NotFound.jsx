import React from "react";
import { useNavigate } from "react-router-dom";
import { MdOutlineErrorOutline } from "react-icons/md";
import { FiHome } from "react-icons/fi";

const NotFound = () => {
  const navigate = useNavigate();

  const goToDashboard = () => {
    navigate("/admin/dashboard", { replace: true });
  };

  return (
    <div className="min-h-screen flex items-center justify-center bg-gray-50 p-6">
      <div className="max-w-xl w-full text-center rounded-2xl shadow-lg bg-white p-10">
        {/* Big error icon */}
        <div className="mx-auto w-24 h-24 flex items-center justify-center rounded-full bg-red-50 mb-6">
          <MdOutlineErrorOutline
            className="text-red-600"
            size={48}
            aria-hidden="true"
          />
        </div>

        {/* Headline */}
        <h1 className="text-4xl font-semibold text-gray-800 mb-3">
          404 — Page not found
        </h1>

        <p className="text-gray-600 mb-6">
          The page you're looking for doesn't exist or you may not have
          permission to view it. It might have been moved or removed. Try
          returning to the dashboard.
        </p>

        {/* Action button */}
        <div className="flex justify-center gap-3">
          {/* button: go to dashboard */}
          <button
            onClick={goToDashboard}
            className="inline-flex items-center gap-2 px-5 py-3 bg-indigo-600 hover:bg-indigo-700 focus:bg-indigo-700 text-white rounded-lg shadow-sm transition-colors"
            aria-label="Go to dashboard"
          >
            <FiHome size={18} aria-hidden="true" />
            <span className="font-medium">Back to Dashboard</span>
          </button>
        </div>

        {/* small hint */}
        <p className="text-xs text-gray-400 mt-6">
          If you believe this is an error, contact the site administrator.
        </p>
      </div>
    </div>
  );
};

export default NotFound;
