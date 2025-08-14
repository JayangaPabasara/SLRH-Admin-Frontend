import React, { useState, useEffect, useRef } from "react";
import { useNavigate } from "react-router-dom";
import logoutIcon from "../../assets/icon/logout.png";

const UserProfile = () => {
  const [isDropdownOpen, setIsDropdownOpen] = useState(false);
  const dropdownRef = useRef(null);
  const navigate = useNavigate();

  const adminUser = JSON.parse(localStorage.getItem("adminUser"));

  const toggleDropdown = () => {
    setIsDropdownOpen((prev) => !prev);
  };

  const handleLogout = () => {
    localStorage.removeItem("adminUser");
    setIsDropdownOpen(false);
    setTimeout(() => navigate("/"), 200);
  };

  useEffect(() => {
    const handleClickOutside = (event) => {
      if (dropdownRef.current && !dropdownRef.current.contains(event.target)) {
        setIsDropdownOpen(false);
      }
    };
    document.addEventListener("mousedown", handleClickOutside);
    return () => document.removeEventListener("mousedown", handleClickOutside);
  }, []);

  return (
    <div className="relative inline-block text-left" ref={dropdownRef}>
      <button
        onClick={toggleDropdown}
        className="bg-gray-100 px-4 py-2 rounded-full text-gray-700 font-semibold hover:bg-gray-200 transition"
      >
        {adminUser?.memberName || "Admin"}
      </button>

      {/* Dropdown */}
      {isDropdownOpen && (
        <div className="absolute right-0 mt-2 w-52 bg-white border rounded-lg shadow-xl z-50 transition-all duration-200 animate-fadeIn">
          <div className="p-3 border-b">
            <p className="text-xs text-gray-500">{adminUser?.email}</p>
            <p className="text-xs text-gray-400 capitalize">
              {adminUser?.role}
            </p>
          </div>

          <div className="py-2">
            <button
              onClick={handleLogout}
              className="w-full text-left px-4 py-2 text-sm text-red-600 hover:bg-red-50 flex justify-between items-center transition"
            >
              Logout
              <img src={logoutIcon} alt="Logout" className="w-5 h-5 ml-2" />
            </button>
          </div>
        </div>
      )}
    </div>
  );
};

export default UserProfile;
