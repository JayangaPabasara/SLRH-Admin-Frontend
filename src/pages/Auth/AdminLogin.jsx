import React, { useState } from "react";
import axios from "axios";
import { Link, useNavigate } from "react-router-dom";
import { toast } from "react-toastify";
import SubmitButton from "../../components/common/SubmitButton";

const AdminLogin = () => {
  const [formData, setFormData] = useState({
    email: "",
    password: "",
  });

  const navigate = useNavigate();

  const handleChange = (e) => {
    setFormData((prev) => ({
      ...prev,
      [e.target.name]: e.target.value,
    }));
  };

  const handleSubmit = async (e) => {
    e.preventDefault();

    try {
      const res = await axios.post(
        "https://race-backend.fly.dev/api/user/admin/login",
        formData
      );

      localStorage.setItem("adminToken", res.data.token);
      localStorage.setItem("adminUser", JSON.stringify(res.data));

      toast.success("Login successful!");
      navigate("/admin/dashboard");
    } catch (err) {
      if (err.response?.data?.message) {
        toast.error(err.response.data.message);
      } else {
        toast.error("Login failed. Please try again.");
      }
    }
  };

  return (
    <div className="min-h-screen bg-gray-100 flex items-center justify-center px-4">
      <div className="bg-white shadow-md rounded-lg p-8 w-full max-w-md animate-fade-in">
        <h2 className="text-3xl font-semibold font-bebas text-center text-gray-800 mb-6">
          Admin Login
        </h2>
        <form onSubmit={handleSubmit} className="space-y-5">
          <div>
            <input
              type="email"
              name="email"
              value={formData.email}
              onChange={handleChange}
              required
              placeholder="Enter your email"
              className="w-full px-4 py-2 border font-roboto border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-[#165ffd] transition duration-200"
            />
          </div>

          <div>
            <input
              type="password"
              name="password"
              value={formData.password}
              onChange={handleChange}
              required
              placeholder="Enter your password"
              className="w-full px-4 py-2 border font-roboto border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-[#165ffd] transition duration-200"
            />
          </div>

          <SubmitButton type="submit">Login</SubmitButton>

          <p className="text-center text-gray-600 mt-4">
            Don't have an account?{" "}
            <Link to="/admin/register" className="text-[#165ffd] font-semibold">
              Register
            </Link>
          </p>
        </form>
      </div>
    </div>
  );
};

export default AdminLogin;
