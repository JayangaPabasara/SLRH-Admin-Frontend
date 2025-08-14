if (typeof global === "undefined") {
  window.global = window;
}

import React, { useState } from "react";
import api from "../../../util/api";
import { toast } from "react-toastify";
import { useNavigate } from "react-router-dom";
import SubmitButton from "../../../components/common/SubmitButton";

import { Editor } from "react-draft-wysiwyg";
import { EditorState, convertToRaw } from "draft-js";
import draftToHtml from "draftjs-to-html";
import "react-draft-wysiwyg/dist/react-draft-wysiwyg.css";

const CreateNewNotification = () => {
  const navigate = useNavigate();

  // Convert initial content (HTML string) to EditorState for DraftJS
  const [editorState, setEditorState] = useState(() =>
    EditorState.createEmpty()
  );

  const [formData, setFormData] = useState({
    heading: "",
    content: "",
    thumbnailUrl: "",
    actionLink: "",
    scheduledPublishTime: "",
    visibility: "Public",
    status: "online",
  });

  const [thumbnailFile, setThumbnailFile] = useState(null);
  const [isScheduling, setIsScheduling] = useState(false);
  const [loading, setLoading] = useState(false);

  const handleChange = (e) => {
    const { name, value, type, checked } = e.target;
    setFormData((prev) => ({
      ...prev,
      [name]: type === "checkbox" ? checked : value,
    }));
  };

  const onEditorStateChange = (newEditorState) => {
    setEditorState(newEditorState);

    const rawContentState = convertToRaw(newEditorState.getCurrentContent());
    const htmlContent = draftToHtml(rawContentState);
    setFormData((prev) => ({
      ...prev,
      content: htmlContent,
    }));
  };

  const handleFileChange = (e) => {
    const file = e.target.files[0];
    setThumbnailFile(file || null);
    if (file) {
      setFormData((prev) => ({ ...prev, thumbnailUrl: "" }));
    }
  };

  const handleSubmit = async (e) => {
    e.preventDefault();

    if (!formData.heading.trim() || !formData.content.trim()) {
      toast.error("Heading and content are required.");
      return;
    }

    if (isScheduling && !formData.scheduledPublishTime) {
      toast.error("Please select a schedule time.");
      return;
    }

    try {
      setLoading(true);

      const data = new FormData();
      data.append("heading", formData.heading);
      data.append("content", formData.content);

      if (!thumbnailFile && formData.thumbnailUrl.trim()) {
        data.append("thumbnail", formData.thumbnailUrl.trim());
      }
      if (thumbnailFile) {
        data.append("thumbnail", thumbnailFile);
      }

      if (formData.actionLink.trim()) {
        data.append("actionLink", formData.actionLink.trim());
      }

      if (isScheduling) {
        data.append("scheduledPublishTime", formData.scheduledPublishTime);
        data.append("status", "offline");
      } else {
        data.append("status", "online");
      }

      data.append("visibility", formData.visibility);

      await api.post("/notifications/create", data, {
        headers: {
          "Content-Type": "multipart/form-data",
        },
      });

      toast.success(
        isScheduling
          ? "Notification scheduled successfully!"
          : "Notification published successfully!"
      );
      navigate("/admin/push-notifications");
    } catch (error) {
      console.error(error);
      toast.error(
        error.response?.data?.message || "Failed to create notification"
      );
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="max-w-3xl mx-auto bg-white shadow-md rounded-lg p-6">
      <h1 className="text-2xl font-bebas tracking-wider text-center font-bold mb-4">
        Create New Notification
      </h1>

      <form
        onSubmit={handleSubmit}
        className="space-y-4"
        encType="multipart/form-data"
      >
        {/* Heading */}
        <div>
          <label className="block font-medium mb-1">Heading</label>
          <input
            type="text"
            name="heading"
            value={formData.heading}
            onChange={handleChange}
            className="w-full border rounded p-2"
            placeholder="Enter notification heading"
            required
          />
        </div>

        {/* Content */}
        <div>
          <label className="block font-medium mb-1">Content</label>
          <Editor
            editorState={editorState}
            wrapperClassName="border rounded"
            editorClassName="p-2 min-h-[120px]"
            toolbarClassName="border-b"
            onEditorStateChange={onEditorStateChange}
            toolbar={{
              options: [
                "inline",
                "blockType",
                "fontSize",
                "list",
                "textAlign",
                "colorPicker",
                "link",
                "embedded",
                "emoji",
                "image",
                "remove",
                "history",
              ],
            }}
          />
        </div>

        {/* Thumbnail URL */}
        <div>
          <label className="block font-medium mb-1">Thumbnail URL</label>
          <input
            type="text"
            name="thumbnailUrl"
            value={formData.thumbnailUrl}
            onChange={handleChange}
            className="w-full border rounded p-2"
            placeholder="https://example.com/image.jpg"
            disabled={thumbnailFile !== null}
          />
        </div>

        {/* OR Upload Thumbnail File */}
        <div>
          <label className="block font-medium mb-1">
            Upload Thumbnail Image
          </label>
          <input type="file" accept="image/*" onChange={handleFileChange} />
          {thumbnailFile && (
            <p className="mt-1 text-sm text-gray-600">
              Selected file: {thumbnailFile.name}{" "}
              <button
                type="button"
                onClick={() => setThumbnailFile(null)}
                className="ml-2 text-red-600 underline"
              >
                Remove
              </button>
            </p>
          )}
        </div>

        {/* Action Link */}
        <div>
          <label className="block font-medium mb-1">Action Link</label>
          <input
            type="text"
            name="actionLink"
            value={formData.actionLink}
            onChange={handleChange}
            className="w-full border rounded p-2"
            placeholder="https://example.com"
          />
        </div>

        {/* Visibility */}
        <div>
          <label className="block font-medium mb-1">Visibility</label>
          <select
            name="visibility"
            value={formData.visibility}
            onChange={handleChange}
            className="w-full border rounded p-2"
          >
            <option value="Public">Public</option>
            <option value="LogedIn">Logged In</option>
            <option value="VIP">VIP</option>
          </select>
        </div>

        {/* Schedule toggle */}
        <div className="flex items-center gap-2">
          <input
            type="checkbox"
            checked={isScheduling}
            onChange={(e) => {
              setIsScheduling(e.target.checked);
              setFormData((prev) => ({
                ...prev,
                scheduledPublishTime: e.target.checked
                  ? prev.scheduledPublishTime
                  : "",
              }));
            }}
          />
          <span>Schedule this notification?</span>
        </div>

        {/* Schedule date/time */}
        {isScheduling && (
          <div>
            <label className="block font-medium mb-1">
              Scheduled Publish Time
            </label>
            <input
              type="datetime-local"
              name="scheduledPublishTime"
              value={formData.scheduledPublishTime}
              onChange={handleChange}
              className="w-full border rounded p-2"
              min={new Date().toISOString().slice(0, 16)}
            />
          </div>
        )}

        {/* Submit button */}
        <div>
          <SubmitButton type="submit" disabled={loading}>
            {loading
              ? "Saving..."
              : isScheduling
              ? "Schedule Notification"
              : "Publish Now"}
          </SubmitButton>
        </div>
      </form>
    </div>
  );
};

export default CreateNewNotification;
