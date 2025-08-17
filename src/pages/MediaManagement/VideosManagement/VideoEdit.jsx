import React, { useEffect, useState } from "react";
import { useLocation, useNavigate } from "react-router-dom";
import api from "../../../util/api.js";
import { toast } from "react-toastify";

const VideoEdit = () => {
  const location = useLocation();
  const navigate = useNavigate();
  const videoId = location.state?.videoId;

  const [loading, setLoading] = useState(false);
  const [isEditing, setIsEditing] = useState(false);
  const [videoData, setVideoData] = useState({
    title: "",
    description: "",
    youtubeEmbedUrl: "",
    category: "",
    isHighlight: false,
    visibility: "Public",
    videoCreator: "",
    tags: [],
  });

  const [tagsString, setTagsString] = useState("");

  // Fetch video details on mount
  useEffect(() => {
    if (!videoId) {
      toast.error("No video ID provided");
      navigate(-1);
      return;
    }

    const fetchVideo = async () => {
      setLoading(true);
      try {
        const res = await api.get(`/video/fetch/${videoId}`);
        if (res.data?.data) {
          const data = res.data.data;
          setVideoData({
            title: data.title || "",
            description: data.description || "",
            youtubeEmbedUrl: data.youtubeEmbedUrl || "",
            category: data.category || "",
            isHighlight: data.isHighlight || false,
            visibility: data.visibility || "Public",
            videoCreator: data.videoCreator || "",
            tags: data.tags || [],
          });
          setTagsString((data.tags || []).join(", "));
        } else {
          toast.error("Video data not found");
          navigate(-1);
        }
      } catch (error) {
        toast.error("Failed to fetch video data");
        navigate(-1);
      } finally {
        setLoading(false);
      }
    };

    fetchVideo();
  }, [videoId, navigate]);

  // Handle form input changes
  const handleChange = (e) => {
    const { name, value, type, checked } = e.target;
    setVideoData((prev) => ({
      ...prev,
      [name]: type === "checkbox" ? checked : value,
    }));
  };

  // Handle tags input change as comma-separated string
  const handleTagsChange = (e) => {
    const value = e.target.value;
    setTagsString(value);
    const tagsArray = value
      .split(",")
      .map((tag) => tag.trim())
      .filter((tag) => tag.length > 0);
    setVideoData((prev) => ({
      ...prev,
      tags: tagsArray,
    }));
  };

  // Toggle edit/save button
  const handleEditSave = async () => {
    if (isEditing) {
      if (!videoData.title.trim() || !videoData.youtubeEmbedUrl.trim()) {
        toast.error("Title and YouTube Embed URL are required.");
        return;
      }
      try {
        setLoading(true);
        const res = await api.put(`/video/edit/${videoId}`, videoData);
        toast.success(res.data.message || "Video updated successfully");
        setIsEditing(false);
        navigate("/admin/media-management");
      } catch (error) {
        toast.error(error.response?.data?.message || "Failed to update video");
      } finally {
        setLoading(false);
      }
    } else {
      setIsEditing(true);
    }
  };

  if (loading) return <p>Loading...</p>;

  return (
    <div className="max-w-3xl mx-auto p-6">
      <h2 className="text-3xl font-bebas mb-6 text-center">Edit Video</h2>

      <form
        onSubmit={(e) => {
          e.preventDefault();
          handleEditSave();
        }}
      >
        {/* Title */}
        <label className="block mb-2 font-semibold" htmlFor="title">
          Title <span className="text-red-500">*</span>
        </label>
        <input
          id="title"
          name="title"
          type="text"
          disabled={!isEditing}
          value={videoData.title}
          onChange={handleChange}
          className="w-full border border-gray-300 rounded px-3 py-2 mb-4"
          required
        />

        {/* Description */}
        <label className="block mb-2 font-semibold" htmlFor="description">
          Description
        </label>
        <textarea
          id="description"
          name="description"
          disabled={!isEditing}
          value={videoData.description}
          onChange={handleChange}
          rows={4}
          className="w-full border border-gray-300 rounded px-3 py-2 mb-4"
        />

        {/* YouTube Embed URL */}
        <label className="block mb-2 font-semibold" htmlFor="youtubeEmbedUrl">
          YouTube Embed URL <span className="text-red-500">*</span>
        </label>
        <input
          id="youtubeEmbedUrl"
          name="youtubeEmbedUrl"
          type="text"
          disabled={!isEditing}
          value={videoData.youtubeEmbedUrl}
          onChange={handleChange}
          placeholder="https://www.youtube.com/embed/VIDEO_ID"
          className="w-full border border-gray-300 rounded px-3 py-2 mb-4"
          required
        />

        {/* Video Preview */}
        {videoData.youtubeEmbedUrl && (
          <div className="mb-6">
            <iframe
              title="Video Preview"
              src={videoData.youtubeEmbedUrl}
              frameBorder="0"
              allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture"
              allowFullScreen
              className="w-full h-64 rounded"
            />
          </div>
        )}

        {/* Category */}
        <label className="block mb-2 font-semibold" htmlFor="category">
          Category <span className="text-red-500">*</span>
        </label>
        <input
          id="category"
          name="category"
          type="text"
          disabled={!isEditing}
          value={videoData.category}
          onChange={handleChange}
          className="w-full border border-gray-300 rounded px-3 py-2 mb-4"
          required
        />

        {/* Highlight */}
        <label className="inline-flex items-center mb-4">
          <input
            type="checkbox"
            name="isHighlight"
            disabled={!isEditing}
            checked={videoData.isHighlight}
            onChange={handleChange}
            className="mr-2"
          />
          Highlight
        </label>

        {/* Visibility */}
        <label className="block mb-2 font-semibold" htmlFor="visibility">
          Visibility
        </label>
        <select
          id="visibility"
          name="visibility"
          disabled={!isEditing}
          value={videoData.visibility}
          onChange={handleChange}
          className="w-full border border-gray-300 rounded px-3 py-2 mb-4"
        >
          <option value="Public">Public</option>
          <option value="LogedIn">LogedIn</option>
          <option value="VIP">VIP</option>
        </select>

        {/* Video Creator */}
        <label className="block mb-2 font-semibold" htmlFor="videoCreator">
          Video Creator <span className="text-red-500">*</span>
        </label>
        <input
          id="videoCreator"
          name="videoCreator"
          type="text"
          disabled={!isEditing}
          value={videoData.videoCreator}
          onChange={handleChange}
          className="w-full border border-gray-300 rounded px-3 py-2 mb-4"
          required
        />

        {/* Tags */}
        <label className="block mb-2 font-semibold" htmlFor="tags">
          Tags (comma separated)
        </label>
        <input
          id="tags"
          name="tags"
          type="text"
          disabled={!isEditing}
          value={tagsString}
          onChange={handleTagsChange}
          className="w-full border border-gray-300 rounded px-3 py-2 mb-6"
        />

        <button
          type="submit"
          className={`px-6 py-2 w-full font-bebas tracking-wider rounded text-white ${
            isEditing
              ? "bg-green-600 hover:bg-green-700"
              : "bg-blue-600 hover:bg-blue-700"
          }`}
          disabled={loading}
        >
          {isEditing ? "Save" : "Edit"}
        </button>
      </form>
    </div>
  );
};

export default VideoEdit;
