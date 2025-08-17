import React, { useEffect, useState } from "react";
import { useParams, useNavigate } from "react-router-dom";
import api from "../../../util/api.js";
import { toast } from "react-toastify";

const LiveBlogDetails = () => {
  const { id } = useParams();
  const navigate = useNavigate();
  const [blog, setBlog] = useState(null);
  const [loading, setLoading] = useState(true);
  const [preview, setPreview] = useState(false);
  const [error, setError] = useState("");

  // Fetch blog details
  useEffect(() => {
    const fetchBlog = async () => {
      try {
        const { data } = await api.get(`/live-coverage/fetch/${id}`);
        setBlog(data.data);
      } catch (err) {
        setError("Failed to fetch blog details");
      } finally {
        setLoading(false);
      }
    };
    fetchBlog();
  }, [id]);

  // Handle input changes
  const handleChange = (e) => {
    const { name, value, type, checked } = e.target;
    setBlog((prev) => ({
      ...prev,
      [name]: type === "checkbox" ? checked : value,
    }));
  };

  // Save blog
  const handleSave = async () => {
    try {
      const { data, message } = await api.put(
        `/live-coverage/edit/${id}`,
        blog
      );
      toast.success("Updated Successfull.");
      setTimeout(() => navigate("/admin/race-management"), 1500);
    } catch (err) {
      alert(err.response?.data?.message || "Failed to save blog");
    }
  };

  if (loading) return <p>Loading blog details...</p>;
  if (error) return <p className="text-red-500">{error}</p>;
  if (!blog) return <p>No blog found</p>;

  return (
    <div className="p-6 space-y-6 flex justify-center">
      <div className="w-full max-w-5xl bg-white rounded-3xl shadow-lg p-8 space-y-6">
        <h1 className="text-3xl font-bebas mb-6 text-center">Edit Live Blog</h1>

        {!preview ? (
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            {/* Title + Slug */}
            <div className="md:col-span-1 col-span-2">
              <input
                name="title"
                value={blog.title || ""}
                onChange={handleChange}
                placeholder="Title"
                className="border rounded p-2 w-full"
              />
            </div>
            <div className="md:col-span-1 col-span-2">
              <input
                name="slug"
                value={blog.slug || ""}
                onChange={handleChange}
                placeholder="Slug"
                className="border rounded p-2 w-full"
              />
            </div>

            {/* Platform + URL/Video ID */}
            <div className="md:col-span-1 col-span-2">
              <input
                name="platform"
                value={blog.platform || ""}
                onChange={handleChange}
                placeholder="Platform"
                className="border rounded p-2 w-full"
              />
            </div>
            <div className="md:col-span-1 col-span-2">
              <input
                name="urlOrVideoId"
                value={blog.urlOrVideoId || ""}
                onChange={handleChange}
                placeholder="URL or Video ID"
                className="border rounded p-2 w-full"
              />
            </div>
            <textarea
              name="description"
              value={blog.description || ""}
              onChange={handleChange}
              placeholder="Description"
              rows={4}
              className="border rounded p-2 col-span-2"
            />
            <div className="md:col-span-1 col-span-2">
              <input
                name="metaTitle"
                value={blog.metaTitle || ""}
                onChange={handleChange}
                placeholder="Meta Title"
                className="border rounded p-2 w-full"
              />
            </div>
            <div className="md:col-span-1 col-span-2">
              <input
                name="tags"
                value={blog.tags?.join(",") || ""}
                onChange={(e) =>
                  setBlog((prev) => ({
                    ...prev,
                    tags: e.target.value.split(","),
                  }))
                }
                placeholder="Tags (comma separated)"
                className="border rounded p-2 w-full"
              />
            </div>

            {/* Checkboxes */}
            <label className="flex items-center space-x-2 col-span-2">
              <input
                type="checkbox"
                name="adminApproval"
                checked={blog.adminApproval || false}
                onChange={handleChange}
              />
              <span>Admin Approved</span>
            </label>
          </div>
        ) : (
          // Preview Mode
          <div className="border rounded p-4 space-y-4">
            <h2 className="text-xl font-bebas tracking-wider font-bold">
              {blog.title}
            </h2>
            <p className="text-gray-600">{blog.description}</p>
            {blog.urlOrVideoId && (
              <iframe
                src={blog.urlOrVideoId}
                title={blog.title}
                className="w-full h-64 md:h-96 rounded-lg"
                frameBorder="0"
                allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture"
                allowFullScreen
              ></iframe>
            )}
            <p className="text-sm text-gray-500">Slug: {blog.slug}</p>
            <p className="text-sm">Tags: {blog.tags?.join(", ")}</p>
            <p className="text-sm">Platform: {blog.platform}</p>
          </div>
        )}

        {/* Action Buttons */}
        <div className="flex flex-col sm:flex-row gap-4 pt-4">
          <button
            onClick={() => setPreview((p) => !p)}
            className="w-full sm:flex-1 text-center py-2 rounded-lg font-bebas tracking-wider transition shadow
               bg-gray-500 hover:bg-gray-600 focus:outline-none focus:ring-2 focus:ring-gray-400 text-white"
          >
            {preview ? "Back to Edit" : "Preview"}
          </button>
          {!preview && (
            <button
              onClick={handleSave}
              className="w-full sm:flex-1 text-center py-2 rounded-lg font-bebas tracking-wider transition shadow
                 bg-blue-600 hover:bg-blue-700 focus:outline-none focus:ring-2 focus:ring-blue-400 text-white"
            >
              Save
            </button>
          )}
        </div>
      </div>
    </div>
  );
};

export default LiveBlogDetails;
