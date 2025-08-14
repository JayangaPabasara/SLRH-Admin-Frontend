import React, { useState } from "react";
import api from "../../util/api.js";
import { toast } from "react-toastify";
import { useNavigate } from "react-router-dom";

const AddNewNews = () => {
  const navigate = useNavigate();

  const [formData, setFormData] = useState({
    type: "News",
    title: "",
    header: "",
    description: "",
    bannerImage: "",
    bannerVideo: "",
    tags: "",
    author: "",
  });

  const [loading, setLoading] = useState(false);

  // Handle input changes
  const handleChange = (e) => {
    const { name, value } = e.target;
    setFormData((prev) => ({
      ...prev,
      [name]: value,
    }));
  };

  // Submit form
  const handleSubmit = async (e) => {
    e.preventDefault();

    if (formData.type === "Blog" && formData.author.trim() === "") {
      toast.error("Author is required for Blogs.");
      return;
    }

    if (
      !formData.title.trim() ||
      !formData.header.trim() ||
      !formData.description.trim()
    ) {
      toast.error("Title, Header, and Description are required.");
      return;
    }

    setLoading(true);

    try {
      const payload = {
        type: formData.type,
        title: formData.title,
        header: formData.header,
        description: formData.description,
        bannerImage: formData.bannerImage,
        bannerVideo: formData.bannerVideo,
        tags: formData.tags
          ? formData.tags.split(",").map((t) => t.trim())
          : [],
        author: formData.type === "Blog" ? formData.author : undefined,
      };

      const res = await api.post("/news-and-blogs", payload);
      toast.success(res.data.message || "Entry created successfully.");
      navigate("/admin/content-management");

      // Clear form after success
      setFormData({
        type: "News",
        title: "",
        header: "",
        description: "",
        bannerImage: "",
        bannerVideo: "",
        tags: "",
        author: "",
      });
    } catch (error) {
      toast.error(error.response?.data?.message || "Failed to create entry.");
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="bg-white shadow-md rounded-xl p-6 lg:m-20">
      <div className="max-w-3xl mx-auto p-6">
        <h1 className="text-3xl font-bold mb-6 font-bebas">
          Add New News / Blog
        </h1>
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
            <label className="block mb-1 font-semibold">Title *</label>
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
            <label className="block mb-1 font-semibold">Header *</label>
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
            <label className="block mb-1 font-semibold">Description *</label>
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
            <label className="block mb-1 font-semibold">Banner Image URL</label>
            <input
              type="url"
              name="bannerImage"
              value={formData.bannerImage}
              onChange={handleChange}
              placeholder="https://example.com/image.jpg"
              className="w-full border border-gray-300 rounded px-3 py-2"
            />
          </div>

          <div>
            <label className="block mb-1 font-semibold">Banner Video URL</label>
            <input
              type="url"
              name="bannerVideo"
              value={formData.bannerVideo}
              onChange={handleChange}
              placeholder="https://example.com/video.mp4"
              className="w-full border border-gray-300 rounded px-3 py-2"
            />
          </div>

          <div>
            <label className="block mb-1 font-semibold">
              Tags (comma separated)
            </label>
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
                required={formData.type === "Blog"}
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

export default AddNewNews;
