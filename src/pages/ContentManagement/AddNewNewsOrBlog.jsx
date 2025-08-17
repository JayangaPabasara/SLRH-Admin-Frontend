import React, { useState, useEffect } from "react";
import api from "../../util/api.js";
import { toast } from "react-toastify";
import { useNavigate } from "react-router-dom";

const AddNewNewsOrBlog = () => {
  const navigate = useNavigate();

  const [formData, setFormData] = useState({
    type: "News",
    title: "",
    header: "",
    description: "",
    bannerImage: null,
    tags: "",
    author: "",
  });

  const [bannerPreview, setBannerPreview] = useState(null);
  const [loading, setLoading] = useState(false);

  // Handle text inputs
  const handleChange = (e) => {
    const { name, value } = e.target;
    setFormData((prev) => ({
      ...prev,
      [name]: value,
    }));
  };

  // Handle banner image file selection
  const handleImageChange = (e) => {
    const file = e.target.files[0];
    if (!file) return;

    setFormData((prev) => ({
      ...prev,
      bannerImage: file,
    }));

    setBannerPreview(URL.createObjectURL(file));
  };

  const handleSubmit = async (e) => {
    e.preventDefault();

    if (formData.type === "Blog" && !formData.author.trim()) {
      toast.error("Author is required for Blogs.");
      return;
    }

    if (!formData.title.trim() || !formData.header.trim() || !formData.description.trim()) {
      toast.error("Title, Header, and Description are required.");
      return;
    }

    setLoading(true);
    try {
      const payload = new FormData();
      payload.append("type", formData.type);
      payload.append("title", formData.title);
      payload.append("header", formData.header);
      payload.append("description", formData.description);
      payload.append("tags", formData.tags);
      if (formData.type === "Blog") payload.append("author", formData.author);

      // Append either banner image file or video URL
      if (formData.bannerImage) {
        payload.append("bannerImage", formData.bannerImage);
      }

      const res = await api.post("/news-and-blogs", payload, {
        headers: { "Content-Type": "multipart/form-data" },
      });

      toast.success(res.data.message || "Entry created successfully.");
      navigate("/admin/content-management");
      // Reset form
      setFormData({
        type: "News",
        title: "",
        header: "",
        description: "",
        bannerImage: null,
        tags: "",
        author: "",
      });
      setBannerPreview(null);
    } catch (error) {
      toast.error(error.response?.data?.message || "Failed to create entry.");
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="bg-white shadow-md rounded-xl p-6 lg:m-20">
      <div className="max-w-3xl mx-auto p-6">
        <h1 className="text-3xl font-bebas mb-6 text-center">Add New News / Blog</h1>
        <form onSubmit={handleSubmit} className="space-y-5">
          <div>
            <label className="block mb-1 font-semibold">Type</label>
            <select
              name="type"
              value={formData.type}
              onChange={handleChange}
              className="w-full border border-gray-300 rounded px-3 py-2"
              required
            >
              <option value="News">News</option>
              <option value="Blog">Blog</option>
            </select>
          </div>

          <div>
            <label className="block mb-1 font-semibold">Title <span className="text-red-500">*</span></label>
            <input
              type="text"
              name="title"
              value={formData.title}
              onChange={handleChange}
              className="w-full border border-gray-300 rounded px-3 py-2"
              required
            />
          </div>

          <div>
            <label className="block mb-1 font-semibold">Header <span className="text-red-500">*</span></label>
            <input
              type="text"
              name="header"
              value={formData.header}
              onChange={handleChange}
              className="w-full border border-gray-300 rounded px-3 py-2"
              required
            />
          </div>

          <div>
            <label className="block mb-1 font-semibold">Description <span className="text-red-500">*</span></label>
            <textarea
              name="description"
              value={formData.description}
              onChange={handleChange}
              rows={6}
              className="w-full border border-gray-300 rounded px-3 py-2"
              required
            />
          </div>

          <div>
            <label className="block mb-1 font-semibold">Banner Image</label>
            <input
              type="file"
              accept="image/*"
              onChange={handleImageChange}
              className="w-full border border-gray-300 rounded px-3 py-2"
            />
          </div>

          {bannerPreview && formData.bannerImage && (
            <div className="mt-2">
              <p className="text-sm font-semibold mb-1">Banner Image Preview:</p>
              <img src={bannerPreview} alt="Banner Preview" className="w-full max-h-64 object-contain rounded" />
            </div>
          )}

          <div>
            <label className="block mb-1 font-semibold">Tags (comma separated)</label>
            <input
              type="text"
              name="tags"
              value={formData.tags}
              onChange={handleChange}
              placeholder="tag1, tag2, tag3"
              className="w-full border border-gray-300 rounded px-3 py-2"
            />
          </div>

          {formData.type === "Blog" && (
            <div>
              <label className="block mb-1 font-semibold">Author *</label>
              <input
                type="text"
                name="author"
                value={formData.author}
                onChange={handleChange}
                placeholder="Author Name"
                className="w-full border border-gray-300 rounded px-3 py-2"
                required
              />
            </div>
          )}

          <button
            type="submit"
            disabled={loading}
            className={`w-full py-3 font-bebas tracking-wider text-white rounded ${
              loading ? "bg-gray-400" : "bg-blue-600 hover:bg-blue-700"
            } transition`}
          >
            {loading ? "Submitting..." : "Submit"}
          </button>
        </form>
      </div>
    </div>
  );
};

export default AddNewNewsOrBlog;
