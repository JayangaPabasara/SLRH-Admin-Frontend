import React, { useState, useEffect } from "react";
import { useParams, useNavigate } from "react-router-dom";
import api from "../../../util/api.js";
import { toast } from "react-toastify";

const EditBlog = () => {
  const { id } = useParams();
  const navigate = useNavigate();

  const [blog, setBlog] = useState({
    title: "",
    header: "",
    description: "",
    bannerImage: "",
    bannerVideo: "",
    tags: "",
    author: "",
  });
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);

  // Fetch blog data by ID
  const fetchBlog = async () => {
    try {
      setLoading(true);
      const res = await api.get(`/news-and-blogs/${id}`);
      const entry = res.data.entry;

      if (entry.type !== "Blog") {
        toast.error("This entry is not a blog.");
        navigate("/admin/content-management");
        return;
      }

      setBlog({
        title: entry.title || "",
        header: entry.header || "",
        description: entry.description || "",
        bannerImage: entry.bannerImage || "",
        bannerVideo: entry.bannerVideo || "",
        tags: (entry.tags || []).join(", "),
        author: entry.author || "",
      });
    } catch (error) {
      toast.error(error.response?.data?.message || "Failed to fetch blog.");
      navigate("/admin/content-management");
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchBlog();
  }, [id]);

  // Handle form input change
  const handleChange = (e) => {
    const { name, value } = e.target;
    setBlog((prev) => ({ ...prev, [name]: value }));
  };

  // Handle form submit
  const handleSubmit = async (e) => {
    e.preventDefault();

    if (!blog.title.trim()) {
      toast.error("Title is required");
      return;
    }
    if (!blog.author.trim()) {
      toast.error("Author is required");
      return;
    }

    try {
      setSaving(true);
      // Prepare payload
      const payload = {
        title: blog.title,
        header: blog.header,
        description: blog.description,
        bannerImage: blog.bannerImage,
        bannerVideo: blog.bannerVideo,
        tags: blog.tags
          .split(",")
          .map((tag) => tag.trim())
          .filter(Boolean),
        author: blog.author,
      };

      await api.put(`/news-and-blogs/${id}`, payload);
      toast.success("Blog updated successfully.");
      navigate("/admin/content-management");
    } catch (error) {
      toast.error(error.response?.data?.message || "Failed to update blog.");
    } finally {
      setSaving(false);
    }
  };

  if (loading) return <p className="p-4">Loading blog details...</p>;

  return (
    <div className="max-w-4xl mx-auto p-6 bg-white rounded shadow">
      <h1 className="text-3xl text-center font-bebas font-bold mb-6">
        Edit Blog
      </h1>

      <form onSubmit={handleSubmit} className="space-y-6">
        {/* Title */}
        <div>
          <label htmlFor="title" className="block font-semibold mb-1">
            Title <span className="text-red-500">*</span>
          </label>
          <input
            type="text"
            id="title"
            name="title"
            value={blog.title}
            onChange={handleChange}
            className="w-full border border-gray-300 rounded px-3 py-2"
            required
          />
        </div>

        {/* Header */}
        <div>
          <label htmlFor="header" className="block font-semibold mb-1">
            Header
          </label>
          <textarea
            id="header"
            name="header"
            value={blog.header}
            onChange={handleChange}
            rows={2}
            className="w-full border border-gray-300 rounded px-3 py-2 resize-none"
          />
        </div>

        {/* Description */}
        <div>
          <label htmlFor="description" className="block font-semibold mb-1">
            Description
          </label>
          <textarea
            id="description"
            name="description"
            value={blog.description}
            onChange={handleChange}
            rows={6}
            className="w-full border border-gray-300 rounded px-3 py-2 resize-y"
          />
        </div>

        {/* Banner Image URL */}
        <div>
          <label htmlFor="bannerImage" className="block font-semibold mb-1">
            Banner Image URL
          </label>
          <input
            type="url"
            id="bannerImage"
            name="bannerImage"
            value={blog.bannerImage}
            onChange={handleChange}
            className="w-full border border-gray-300 rounded px-3 py-2"
            placeholder="https://example.com/image.jpg"
          />
        </div>

        {/* Banner Video URL */}
        <div>
          <label htmlFor="bannerVideo" className="block font-semibold mb-1">
            Banner Video URL
          </label>
          <input
            type="url"
            id="bannerVideo"
            name="bannerVideo"
            value={blog.bannerVideo}
            onChange={handleChange}
            className="w-full border border-gray-300 rounded px-3 py-2"
            placeholder="https://example.com/video.mp4"
          />
        </div>

        {/* Tags */}
        <div>
          <label htmlFor="tags" className="block font-semibold mb-1">
            Tags (comma separated)
          </label>
          <input
            type="text"
            id="tags"
            name="tags"
            value={blog.tags}
            onChange={handleChange}
            className="w-full border border-gray-300 rounded px-3 py-2"
            placeholder="news, technology, update"
          />
        </div>

        {/* Author */}
        <div>
          <label htmlFor="author" className="block font-semibold mb-1">
            Author <span className="text-red-500">*</span>
          </label>
          <input
            type="text"
            id="author"
            name="author"
            value={blog.author}
            onChange={handleChange}
            className="w-full border border-gray-300 rounded px-3 py-2"
            required
          />
        </div>

        {/* Buttons */}
        <div className="flex gap-4">
          <button
            type="button"
            className="flex-1 font-bebas tracking-wider min-w-0 px-4 py-2 border border-gray-400 rounded hover:bg-gray-100 cursor-pointer disabled:opacity-60 disabled:cursor-not-allowed"
            onClick={() => navigate("/admin/content-management")}
            disabled={saving}
          >
            Cancel
          </button>

          <button
            type="submit"
            className="flex-1 font-bebas tracking-wider min-w-0 bg-blue-600 text-white px-6 py-2 rounded hover:bg-blue-700 cursor-pointer disabled:opacity-60 disabled:cursor-not-allowed"
            disabled={saving}
          >
            {saving ? "Saving..." : "Save Changes"}
          </button>
        </div>
      </form>
    </div>
  );
};

export default EditBlog;
