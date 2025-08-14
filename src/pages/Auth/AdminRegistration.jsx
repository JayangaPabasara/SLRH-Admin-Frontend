import React, { useState } from "react";
import axios from "axios";
import { toast } from "react-toastify";
import { Link, useNavigate } from "react-router-dom";
import SubmitButton from "../../components/common/SubmitButton";

const AdminRegistration = () => {
  const [formData, setFormData] = useState({
    name: "",
    email: "",
    password: "",
    role: "Admin",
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
      const response = await axios.post(
        "https://race-backend.fly.dev/api/user/admin/register",
        formData
      );

      toast.success(response.data.message);
      setFormData({ name: "", email: "", password: "", role: "Admin" });

      setTimeout(() => {
        navigate("/");
      }, 1500);
    } catch (err) {
      if (err.response?.data?.message) {
        toast.error(err.response.data.message);
      } else {
        toast.error("An unexpected error occurred.");
      }
    }
  };

  return (
    <div className="min-h-screen bg-gray-100 flex items-center justify-center px-4">
      <div className="bg-white shadow-md rounded-lg p-8 w-full max-w-md animate-fade-in">
        <h2 className="text-3xl font-semibold font-bebas text-center text-gray-800 mb-6">
          Admin Registration
        </h2>
        <form onSubmit={handleSubmit} className="space-y-5">
          <div>
            <input
              type="text"
              name="name"
              value={formData.name}
              onChange={handleChange}
              required
              placeholder="Enter your name"
              className="w-full px-4 py-2 border font-roboto border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-[#165ffd] transition duration-200"
            />
          </div>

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

          <div>
            <select
              name="role"
              value={formData.role}
              onChange={handleChange}
              className="w-full px-4 py-2 border font-roboto border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-[#165ffd] transition duration-200"
            >
              <option value="Admin">Admin</option>
              <option value="Editor">Editor</option>
              <option value="Photographer">Photographer</option>
              <option value="Reporter">Reporter</option>
            </select>
          </div>

          <SubmitButton type="submit">Register</SubmitButton>

          <p className="text-center text-gray-600 mt-4">
            Already have an account?{" "}
            <Link
              to="http://localhost:5173/"
              className="text-[#165ffd] font-semibold"
            >
              Login
            </Link>
          </p>
        </form>
      </div>
    </div>
  );
};

export default AdminRegistration;
