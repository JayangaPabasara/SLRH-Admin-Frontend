import React, { useState } from "react";
import api from "../../../util/api.js";
import { toast } from "react-toastify";
import { useNavigate } from "react-router-dom";

const AddNewVideo = () => {
  const [title, setTitle] = useState("");
  const [description, setDescription] = useState("");
  const [youtubeEmbedUrl, setYoutubeEmbedUrl] = useState("");
  const [category, setCategory] = useState("");
  const [isHighlight, setIsHighlight] = useState(false);
  const [visibility, setVisibility] = useState("Public");
  const [videoCreator, setVideoCreator] = useState("");
  const [tags, setTags] = useState("");

  const navigate = useNavigate();

  const [loading, setLoading] = useState(false);

  const handleSubmit = async (e) => {
    e.preventDefault();

    if (!title.trim() || !youtubeEmbedUrl.trim()) {
      toast.error(
        "Please fill in the required fields: Title and YouTube Embed URL"
      );
      return;
    }

    // Prepare data object
    const data = {
      title: title.trim(),
      description: description.trim(),
      youtubeEmbedUrl: youtubeEmbedUrl.trim(),
      category: category.trim(),
      isHighlight,
      visibility,
      videoCreator: videoCreator.trim(),
      tags: tags
        .split(",")
        .map((tag) => tag.trim())
        .filter((tag) => tag.length > 0),
    };

    try {
      setLoading(true);
      const res = await api.post("/video/add", data);
      toast.success(res.data.message || "Video added successfully");
      navigate("/admin/media-management");
      // Clear form
      setTitle("");
      setDescription("");
      setYoutubeEmbedUrl("");
      setCategory("");
      setIsHighlight(false);
      setVisibility("Public");
      setVideoCreator("");
      setTags("");
    } catch (error) {
      console.error(error);
      toast.error(
        error.response?.data?.message ||
          "Failed to add video. Please try again."
      );
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="max-w-3xl mx-auto p-6 bg-white rounded shadow">
      <h2 className="text-3xl font-bebas mb-6 text-center">Add New Video</h2>
      <form onSubmit={handleSubmit} className="space-y-4">
        <div>
          <label className="block font-medium mb-1" htmlFor="title">
            Title <span className="text-red-500">*</span>
          </label>
          <input
            id="title"
            type="text"
            value={title}
            onChange={(e) => setTitle(e.target.value)}
            required
            className="w-full border border-gray-300 rounded px-3 py-2"
          />
        </div>

        <div>
          <label className="block font-medium mb-1" htmlFor="description">
            Description
          </label>
          <textarea
            id="description"
            value={description}
            onChange={(e) => setDescription(e.target.value)}
            rows={3}
            className="w-full border border-gray-300 rounded px-3 py-2"
          />
        </div>

        <div>
          <label className="block font-medium mb-1" htmlFor="youtubeEmbedUrl">
            YouTube Embed URL <span className="text-red-500">*</span>
          </label>
          <input
            id="youtubeEmbedUrl"
            type="url"
            placeholder="https://www.youtube.com/embed/VIDEO_ID"
            value={youtubeEmbedUrl}
            onChange={(e) => setYoutubeEmbedUrl(e.target.value)}
            required
            className="w-full border border-gray-300 rounded px-3 py-2"
          />
        </div>

        <div>
          <label className="block font-medium mb-1" htmlFor="category">
            Category
          </label>
          <input
            id="category"
            type="text"
            value={category}
            onChange={(e) => setCategory(e.target.value)}
            className="w-full border border-gray-300 rounded px-3 py-2"
          />
        </div>

        <div className="flex items-center space-x-2">
          <input
            id="isHighlight"
            type="checkbox"
            checked={isHighlight}
            onChange={(e) => setIsHighlight(e.target.checked)}
            className="h-4 w-4"
          />
          <label htmlFor="isHighlight" className="font-medium">
            Highlight Video
          </label>
        </div>

        <div>
          <label className="block font-medium mb-1" htmlFor="visibility">
            Visibility
          </label>
          <select
            id="visibility"
            value={visibility}
            onChange={(e) => setVisibility(e.target.value)}
            className="w-full border border-gray-300 rounded px-3 py-2"
          >
            <option value="Public">Public</option>
            <option value="LogedIn">LogedIn</option>
            <option value="VIP">VIP</option>
          </select>
        </div>

        <div>
          <label className="block font-medium mb-1" htmlFor="videoCreator">
            Video Creator
          </label>
          <input
            id="videoCreator"
            type="text"
            value={videoCreator}
            onChange={(e) => setVideoCreator(e.target.value)}
            className="w-full border border-gray-300 rounded px-3 py-2"
          />
        </div>

        <div>
          <label className="block font-medium mb-1" htmlFor="tags">
            Tags (comma separated)
          </label>
          <input
            id="tags"
            type="text"
            value={tags}
            onChange={(e) => setTags(e.target.value)}
            placeholder="e.g. music, tutorial, education"
            className="w-full border border-gray-300 rounded px-3 py-2"
          />
        </div>

        <button
          type="submit"
          disabled={loading}
          className={`bg-blue-600 font-bebas tracking-wider w-full text-white px-6 py-2 rounded hover:bg-blue-700 transition ${
            loading ? "opacity-70 cursor-not-allowed" : ""
          }`}
        >
          {loading ? "Submitting..." : "Add Video"}
        </button>
      </form>
    </div>
  );
};

export default AddNewVideo;
