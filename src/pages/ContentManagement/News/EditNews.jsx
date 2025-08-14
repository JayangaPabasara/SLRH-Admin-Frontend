import React, { useEffect, useState } from "react";
import { useParams, useNavigate } from "react-router-dom";
import api from "../../../util/api.js";
import { toast } from "react-toastify";

const EditNews = () => {
  const { id } = useParams();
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

  const [loading, setLoading] = useState(true);
  const [submitting, setSubmitting] = useState(false);

  // Fetch single news entry by ID on mount
  useEffect(() => {
    const fetchNews = async () => {
      try {
        setLoading(true);
        const res = await api.get(`/news-and-blogs/${id}`);
        const entry = res.data.entry;

        if (entry.type !== "News") {
          toast.error("This is not a News entry.");
          navigate("/admin/content-management");
          return;
        }

        setFormData({
          type: entry.type,
          title: entry.title || "",
          header: entry.header || "",
          description: entry.description || "",
          bannerImage: entry.bannerImage || "",
          bannerVideo: entry.bannerVideo || "",
          tags: Array.isArray(entry.tags) ? entry.tags.join(", ") : "",
          author: "",
        });
      } catch (error) {
        toast.error(error.response?.data?.message || "Failed to fetch news.");
        navigate("/admin/content-management");
      } finally {
        setLoading(false);
      }
    };

    fetchNews();
  }, [id, navigate]);

  const handleChange = (e) => {
    const { name, value } = e.target;
    setFormData((prev) => ({
      ...prev,
      [name]: value,
    }));
  };

  const handleSubmit = async (e) => {
    e.preventDefault();

    if (
      !formData.title.trim() ||
      !formData.header.trim() ||
      !formData.description.trim()
    ) {
      toast.error("Title, Header, and Description are required.");
      return;
    }

    setSubmitting(true);

    try {
      const payload = {
        title: formData.title,
        header: formData.header,
        description: formData.description,
        bannerImage: formData.bannerImage,
        bannerVideo: formData.bannerVideo,
        tags: formData.tags
          ? formData.tags
              .split(",")
              .map((t) => t.trim())
              .filter(Boolean)
          : [],
      };

      const res = await api.put(`/news-and-blogs/${id}`, payload);
      toast.success(res.data.message || "News updated successfully.");
      navigate("/admin/content-management");
    } catch (error) {
      toast.error(error.response?.data?.message || "Failed to update news.");
    } finally {
      setSubmitting(false);
    }
  };

  if (loading) return <p className="p-4">Loading news data...</p>;

  return (
    <div className="max-w-3xl mx-auto p-6">
      <h1 className="text-3xl font-bold mb-6 font-bebas">Edit News</h1>

      <form onSubmit={handleSubmit} className="space-y-5">
        {/* Type (fixed) */}
        <div>
          <label className="block mb-1 font-semibold">Type</label>
          <input
            type="text"
            name="type"
            value="News"
            readOnly
            className="w-full border border-gray-300 rounded px-3 py-2 bg-gray-100 cursor-not-allowed"
          />
        </div>

        {/* Title */}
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

        {/* Header */}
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

        {/* Description */}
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

        {/* Banner Image */}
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

        {/* Banner Video */}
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

        {/* Tags */}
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

        <button
          type="submit"
          disabled={submitting}
          className={`w-full py-3 text-white rounded ${
            submitting ? "bg-gray-400" : "bg-blue-600 hover:bg-blue-700"
          } transition`}
        >
          {submitting ? "Updating..." : "Update News"}
        </button>
      </form>
    </div>
  );
};

export default EditNews;
