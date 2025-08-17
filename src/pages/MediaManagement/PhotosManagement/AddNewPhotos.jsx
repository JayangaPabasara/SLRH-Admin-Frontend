import React, { useState, useRef, useEffect } from "react";
import { useNavigate } from "react-router-dom";
import api from "../../../util/api.js";
import { toast } from "react-toastify";

const AddNewPhotos = () => {
  const navigate = useNavigate();

  // Form fields
  const [title, setTitle] = useState("");
  const [description, setDescription] = useState("");
  const [category, setCategory] = useState("");
  const [tags, setTags] = useState("");
  const [visibility, setVisibility] = useState("Public");
  const [highlight, setHighlight] = useState(false);

  // Staging images
  const [stagedFiles, setStagedFiles] = useState([]);
  const [stagedPreviews, setStagedPreviews] = useState([]);

  // Already uploaded gallery
  const [gallery, setGallery] = useState(null);

  const [loadingSave, setLoadingSave] = useState(false);
  const [uploadingStage, setUploadingStage] = useState(false);

  const fileInputRef = useRef(null);

  // Add selected files from file input to stagedFiles
  const handleAddToStage = (e) => {
    e.preventDefault();
    const input = fileInputRef.current;
    if (!input || !input.files || input.files.length === 0) {
      toast.error("Please choose one or more images first.");
      return;
    }

    const files = Array.from(input.files);

    const newFiles = files.filter((f) => {
      return !stagedFiles.some(
        (sf) =>
          sf.name === f.name &&
          sf.size === f.size &&
          sf.lastModified === f.lastModified
      );
    });

    if (newFiles.length === 0) {
      toast.info("No new images to add.");
      input.value = "";
      return;
    }

    // Create previews
    const newPreviews = newFiles.map((f) => URL.createObjectURL(f));

    setStagedFiles((prev) => [...prev, ...newFiles]);
    setStagedPreviews((prev) => [...prev, ...newPreviews]);

    input.value = "";
  };

  // Remove a staged image by index
  const removeStagedImage = (index) => {
    setStagedFiles((prev) => {
      const next = [...prev];
      next.splice(index, 1);
      return next;
    });
    setStagedPreviews((prev) => {
      try {
        URL.revokeObjectURL(prev[index]);
      } catch (e) {}
      const next = [...prev];
      next.splice(index, 1);
      return next;
    });
  };

  // Clear all staged images
  const clearStaged = () => {
    stagedPreviews.forEach((p) => {
      try {
        URL.revokeObjectURL(p);
      } catch (e) {}
    });
    setStagedFiles([]);
    setStagedPreviews([]);
    if (fileInputRef.current) fileInputRef.current.value = "";
  };

  // Save gallery
  const handleSaveGallery = async (e) => {
    e.preventDefault();

    if (!title.trim()) {
      toast.error("Gallery title is required");
      return;
    }

    if (stagedFiles.length === 0) {
      toast.error(
        "Please add/upload at least one image before saving the gallery."
      );
      return;
    }

    const formData = new FormData();
    formData.append("title", title);
    formData.append("description", description);
    formData.append("category", category);
    formData.append("tags", tags);
    formData.append("visibility", visibility);
    formData.append("highlight", highlight ? "true" : "false");

    stagedFiles.forEach((file) => {
      formData.append("pictures", file);
    });

    try {
      setLoadingSave(true);
      const res = await api.post("/photo/upload", formData);
      toast.success("Gallery saved successfully.");
      setGallery(res.data);

      // cleanup staged previews
      stagedPreviews.forEach((p) => {
        try {
          URL.revokeObjectURL(p);
        } catch (e) {}
      });
      setStagedFiles([]);
      setStagedPreviews([]);

      // Redirect to media-management
      setTimeout(() => {
        navigate("/admin/media-management");
      }, 600);
    } catch (err) {
      console.error(err);
      toast.error(err.response?.data?.error || "Failed to save gallery");
    } finally {
      setLoadingSave(false);
    }
  };

  const handleDeleteImageFromGallery = async (filename) => {
    if (!gallery?._id) return;
    try {
      await api.delete(`/photo/${gallery._id}/image/${filename}`);
      toast.success("Image removed from gallery.");
      setGallery((prev) => ({
        ...prev,
        pictures: prev.pictures.filter((p) => p.filename !== filename),
      }));
    } catch (err) {
      console.error(err);
      toast.error("Failed to remove image");
    }
  };

  // Revoke object URLs when component unmounts
  useEffect(() => {
    return () => {
      stagedPreviews.forEach((p) => {
        try {
          URL.revokeObjectURL(p);
        } catch (e) {}
      });
    };
  }, []);

  return (
    <div className="max-w-4xl mx-auto p-6 bg-white shadow-lg rounded-lg">
      <h1 className="text-3xl font-bebas mb-6 text-center">
        Add New Photo Gallery
      </h1>

      {/* Metadata fields */}
      <div className="space-y-4 mb-6">
        <input
          type="text"
          placeholder="Gallery Title *"
          value={title}
          onChange={(e) => setTitle(e.target.value)}
          className="w-full border p-2 rounded"
          required
        />

        <textarea
          placeholder="Description (optional)"
          value={description}
          onChange={(e) => setDescription(e.target.value)}
          className="w-full border p-2 rounded h-20"
        />

        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          <input
            type="text"
            placeholder="Category (optional)"
            value={category}
            onChange={(e) => setCategory(e.target.value)}
            className="w-full border p-2 rounded"
          />
          <input
            type="text"
            placeholder="Tags (comma separated)"
            value={tags}
            onChange={(e) => setTags(e.target.value)}
            className="w-full border p-2 rounded"
          />
        </div>

        <div className="flex flex-col md:flex-row items-center gap-4">
          {/* Visibility Select */}
          <div className="w-full md:w-1/2">
            <select
              value={visibility}
              onChange={(e) => setVisibility(e.target.value)}
              className="border p-2 rounded w-full"
            >
              <option value="Public">Public</option>
              <option value="LogedIn">Logged In</option>
              <option value="VIP">VIP</option>
            </select>
          </div>

          {/* Highlight Checkbox */}
          <div className="w-full md:w-1/2 flex items-center">
            <label className="flex items-center gap-2 w-full">
              <input
                type="checkbox"
                checked={highlight}
                onChange={(e) => setHighlight(e.target.checked)}
                className="w-6 h-6"
              />
              Highlight Gallery
            </label>
          </div>
        </div>
      </div>

      <div className="mb-6 border p-2 rounded-xl border-amber-400">
        <label className="block mb-2 font-medium">Choose Images</label>
        <div className="flex flex-wrap justify-between items-center">
          <input
            ref={fileInputRef}
            type="file"
            accept="image/*"
            multiple
            className="border p-2 rounded flex-grow min-w-[180px]"
          />
          <button
            onClick={handleAddToStage}
            className="cursor-pointer mt-5 font-bebas tracking-wider bg-green-600 text-white px-4 py-2 rounded hover:bg-green-700 disabled:opacity-60 disabled:cursor-not-allowed"
            disabled={uploadingStage}
          >
            {uploadingStage ? "Adding..." : "Upload (stage) Images"}
          </button>

          <button
            onClick={(e) => {
              e.preventDefault();
              if (fileInputRef.current) fileInputRef.current.value = "";
              toast.info("Cleared file input");
            }}
            className="cursor-pointer mt-5 font-bebas tracking-wider bg-gray-200 px-3 py-2 rounded hover:bg-gray-300"
          >
            Clear Selection
          </button>

          <button
            onClick={(e) => {
              e.preventDefault();
              clearStaged();
            }}
            className="cursor-pointer mt-5 font-bebas tracking-wider bg-red-500 text-white px-3 py-2 rounded hover:bg-red-600"
          >
            Clear Staged
          </button>
        </div>

        {/* Staged previews */}
        {stagedPreviews.length > 0 && (
          <div className="mt-4">
            <h3 className="font-medium mb-2">
              Staged Images ({stagedFiles.length})
            </h3>
            <div className="flex flex-wrap gap-4">
              {stagedPreviews.map((src, idx) => (
                <div key={src + idx} className="relative w-28 h-28">
                  <img
                    src={src}
                    alt={`staged-${idx}`}
                    className="w-full h-full object-cover rounded border"
                  />
                  <button
                    onClick={() => removeStagedImage(idx)}
                    className="cursor-pointer absolute top-1 right-1 bg-red-600 text-white rounded-full p-1 text-xs hover:bg-red-700"
                    title="Remove staged image"
                  >
                    ✕
                  </button>
                </div>
              ))}
            </div>
          </div>
        )}
      </div>

      {/* Save gallery button */}
      <div className="flex gap-3">
        <button
          onClick={handleSaveGallery}
          disabled={loadingSave}
          className="flex-1 bg-blue-600 cursor-pointer font-bebas tracking-wider text-white py-2 rounded hover:bg-blue-700 disabled:opacity-60 disabled:cursor-not-allowed"
        >
          {loadingSave ? "Submitting..." : "Save Gallery"}
        </button>

        <button
          onClick={() => {
            // Reset everything locally
            setTitle("");
            setDescription("");
            setCategory("");
            setTags("");
            setVisibility("Public");
            setHighlight(false);
            clearStaged();
            setGallery(null);
            toast.info("Form cleared");
          }}
          className="flex-1 bg-gray-200 font-bebas tracking-wider py-2 rounded cursor-pointer hover:bg-gray-300"
        >
          Reset
        </button>
      </div>

      {gallery && gallery.pictures && gallery.pictures.length > 0 && (
        <div className="mt-8">
          <h2 className="text-xl font-bold mb-4">Uploaded Photos (server)</h2>
          <div className="flex flex-wrap gap-4">
            {gallery.pictures.map((pic) => (
              <div key={pic.filename} className="relative w-28 h-28">
                <img
                  src={pic.url}
                  alt={pic.filename}
                  className="w-full h-full object-cover rounded border"
                />
                <button
                  onClick={() => handleDeleteImageFromGallery(pic.filename)}
                  className="absolute top-1 right-1 bg-red-600 text-white rounded-full p-1 text-xs hover:bg-red-700"
                >
                  ✕
                </button>
              </div>
            ))}
          </div>
        </div>
      )}
    </div>
  );
};

export default AddNewPhotos;
