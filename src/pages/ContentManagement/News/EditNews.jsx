// EditNews.jsx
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
    tags: "",
    author: "",
  });

  const [bannerPreview, setBannerPreview] = useState({ image: "", video: "" });
  const [loading, setLoading] = useState(true);
  const [submitting, setSubmitting] = useState(false);

  // Fetch news entry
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
          bannerImage: "",
          tags: Array.isArray(entry.tags) ? entry.tags.join(", ") : "",
          author: "",
        });

        setBannerPreview({
          image: entry.bannerImage || "",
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
    setFormData((prev) => ({ ...prev, [name]: value }));
  };

  // Handle banner image file selection
  const handleBannerImageChange = (e) => {
    const file = e.target.files[0];
    if (!file) return;

    setFormData((prev) => ({ ...prev, bannerImageFile: file }));
    setBannerPreview({ ...bannerPreview, image: URL.createObjectURL(file) });
  };

  const handleSubmit = async (e) => {
    e.preventDefault();

    if (!formData.title.trim() || !formData.header.trim() || !formData.description.trim()) {
      toast.error("Title, Header, and Description are required.");
      return;
    }

    setSubmitting(true);

    try {
      const payload = new FormData();
      payload.append("title", formData.title);
      payload.append("header", formData.header);
      payload.append("description", formData.description);
      payload.append("tags", formData.tags ? formData.tags.split(",").map((t) => t.trim()).join(",") : "");
      if (formData.bannerImageFile) {
        payload.append("bannerImage", formData.bannerImageFile);
      }

      const res = await api.put(`/news-and-blogs/${id}`, payload, {
        headers: { "Content-Type": "multipart/form-data" },
      });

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
    <div className="max-w-4xl mx-auto p-6 bg-white rounded shadow">
      <h1 className="text-3xl font-bebas mb-6 text-center">Edit News</h1>

      <form onSubmit={handleSubmit} className="space-y-5">
        {/* Type */}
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

        {/* Header */}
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

        {/* Description */}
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

        {/* Banner Image */}
        <div>
          <label className="block mb-1 font-semibold">Banner Image</label>
          <input
            type="file"
            accept="image/*"
            onChange={handleBannerImageChange}
            className="w-full border border-gray-300 rounded px-3 py-2"
          />
          {bannerPreview.image && (
            <img
              src={bannerPreview.image}
              alt="Banner Preview"
              className="mt-2 max-h-40 object-cover rounded"
            />
          )}
        </div>

        {/* Tags */}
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

        <button
          type="submit"
          disabled={submitting}
          className={`w-full py-3 font-bebas tracking-wider text-white rounded ${submitting ? "bg-gray-400" : "bg-blue-600 hover:bg-blue-700"} transition`}
        >
          {submitting ? "Updatting..." : "Update News"}
        </button>
      </form>
    </div>
  );
};

export default EditNews;