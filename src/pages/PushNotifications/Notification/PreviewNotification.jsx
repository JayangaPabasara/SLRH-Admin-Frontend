import React, { useEffect, useState } from "react";
import { useLocation, useNavigate } from "react-router-dom";
import api from "../../../util/api.js";
import { toast } from "react-toastify";

const PreviewNotification = () => {
  const location = useLocation();
  const navigate = useNavigate();

  const notificationId = location.state?.notification?._id;
  const [notification, setNotification] = useState(null);
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);

  // Editable fields
  const [heading, setHeading] = useState("");
  const [content, setContent] = useState("");
  const [actionLink, setActionLink] = useState("");
  const [thumbnail, setThumbnail] = useState(""); // Local preview

  // Fetch latest notification from backend
  const fetchNotification = async () => {
    if (!notificationId) return;
    try {
      const res = await api.get(`/notifications/fetch/${notificationId}`);
      const data = res.data.data;
      setNotification(data);
      setHeading(data.heading);
      setContent(data.content);
      setActionLink(data.actionLink || "");
      setThumbnail(data.thumbnail || "");
    } catch (err) {
      console.error(err);
      toast.error("Failed to load notification");
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchNotification();
  }, [notificationId]);

  if (!notificationId) {
    return (
      <div className="p-6 text-center">
        <p>No notification selected.</p>
        <button
          onClick={() => navigate(-1)}
          className="mt-4 px-4 py-2 bg-blue-600 text-white rounded"
        >
          Go Back
        </button>
      </div>
    );
  }

  const handleThumbnailChange = (e) => {
    const file = e.target.files[0];
    if (file) {
      // Show local preview while editing
      setThumbnail(URL.createObjectURL(file));
    }
  };

  const handleSave = async () => {
    try {
      setSaving(true);

      const formData = new FormData();
      formData.append("heading", heading);
      formData.append("content", content);
      formData.append("actionLink", actionLink);

      // If user selected a new thumbnail
      const fileInput = document.getElementById("thumbnailInput");
      if (fileInput?.files[0]) {
        formData.append("thumbnail", fileInput.files[0]);
      }

      const res = await api.put(
        `/notifications/edit/${notificationId}`,
        formData,
        {
          headers: { "Content-Type": "multipart/form-data" },
        }
      );

      toast.success(res.data.message);
      setNotification(res.data.data); // Update preview with backend URL
      setThumbnail(res.data.data.thumbnail || ""); // Update background with new thumbnail
    } catch (err) {
      console.error(err);
      toast.error(err.response?.data?.message || "Failed to save");
    } finally {
      setSaving(false);
    }
  };

  if (loading) return <p className="p-6">Loading...</p>;

  return (
    <div className="p-6 max-w-3xl mx-auto">
      {/* Edit Form */}
      <div className="bg-white shadow-md rounded-xl p-6 mb-8 space-y-4">
        <h1 className="text-3xl font-bebas mb-6 text-center">
          Edit Notification
        </h1>
        <div>
          <label className="block font-medium">Heading</label>
          <input
            type="text"
            className="w-full border rounded p-2"
            value={heading}
            onChange={(e) => setHeading(e.target.value)}
          />
        </div>

        <div>
          <label className="block font-medium">Content (HTML allowed)</label>
          <textarea
            className="w-full border rounded p-2"
            rows={5}
            value={content}
            onChange={(e) => setContent(e.target.value)}
          />
        </div>

        <div>
          <label className="block font-medium">Action Link</label>
          <input
            type="text"
            className="w-full border rounded p-2"
            value={actionLink}
            onChange={(e) => setActionLink(e.target.value)}
          />
        </div>

        <div>
          <label className="block font-medium">Thumbnail</label>
          <input
            type="file"
            id="thumbnailInput"
            onChange={handleThumbnailChange}
          />
        </div>

        <button
          className="px-6 w-full font-bebas tracking-wider py-2 bg-green-600 text-white rounded hover:bg-green-700"
          onClick={handleSave}
          disabled={saving}
        >
          {saving ? "Saving..." : "Save & Preview"}
        </button>
      </div>

      {/* Preview */}
      <div className="bg-white shadow-md rounded-xl p-6">
        <h2 className="text-3xl font-bebas mb-6 text-center">
          Notification Preview
        </h2>
        <div
          className="relative w-full min-h-[60vh] bg-center bg-cover flex items-center justify-center p-6 rounded shadow-lg"
          style={{
            backgroundImage: `url('${thumbnail || ""}')`,
            backgroundRepeat: "no-repeat",
            backgroundPosition: "center",
            backgroundSize: "cover",
          }}
        >
          <div className="absolute inset-0 bg-black/60 bg-opacity-20 rounded"></div>
          <div className="relative max-w-3xl bg-opacity-70 text-white p-6 rounded shadow-lg">
            <h2 className="text-3xl font-bebas mb-6 text-center">{heading}</h2>
            <div dangerouslySetInnerHTML={{ __html: content }} />
            {actionLink && (
              <a
                href={actionLink}
                target="_blank"
                rel="noopener noreferrer"
                className="inline-block font-bebas tracking-wider mt-4 px-4 py-2 bg-blue-600 rounded hover:bg-blue-700"
              >
                Learn More
              </a>
            )}
          </div>
        </div>
      </div>
    </div>
  );
};

export default PreviewNotification;
