import React, { useEffect, useState } from "react";
import api from "../../../util/api.js";
import { toast } from "react-toastify";
import { Link } from "react-router-dom";
import { IoIosAdd } from "react-icons/io";
import DeleteBtn from "../../../components/common/DeleteBtn.jsx";
import EditBtn from "../../../components/common/EditBtn.jsx";
import MessageModal from "../../../components/common/MessageModal.jsx";
import AddBtn from "../../../components/common/AddBtn";
import { useNavigate } from "react-router-dom";

const GalleryList = () => {
  const [galleries, setGalleries] = useState([]);
  const [loading, setLoading] = useState(false);

  const navigate = useNavigate();

  // Modal state for delete confirmation
  const [isDeleteModalOpen, setIsDeleteModalOpen] = useState(false);
  const [deleteType, setDeleteType] = useState(null);
  const [galleryToDelete, setGalleryToDelete] = useState(null);
  const [imageToDelete, setImageToDelete] = useState(null);

  // Lightbox state
  const [lightboxOpen, setLightboxOpen] = useState(false);
  const [currentGallery, setCurrentGallery] = useState(null);
  const [currentIndex, setCurrentIndex] = useState(0);

  // Fetch all galleries
  const fetchGalleries = async () => {
    try {
      setLoading(true);
      const res = await api.get("/photo");
      setGalleries(res.data);
    } catch (err) {
      toast.error("Failed to fetch galleries");
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchGalleries();
  }, []);

  // Open Lightbox
  const openLightbox = (gallery, index) => {
    setCurrentGallery(gallery);
    setCurrentIndex(index);
    setLightboxOpen(true);
  };

  // Navigate lightbox
  const prevImage = () => {
    if (!currentGallery) return;
    setCurrentIndex((prev) =>
      prev === 0 ? currentGallery.pictures.length - 1 : prev - 1
    );
  };

  const nextImage = () => {
    if (!currentGallery) return;
    setCurrentIndex((prev) =>
      prev === currentGallery.pictures.length - 1 ? 0 : prev + 1
    );
  };

  // Add single image to gallery
  const handleAddImage = async (e) => {
    const file = e.target.files[0];
    if (!file || !currentGallery?._id) return;
    try {
      const formData = new FormData();
      formData.append("image", file);
      await api.post(`/photo/one-photo/${currentGallery._id}/image`, formData, {
        headers: { "Content-Type": "multipart/form-data" },
      });
      toast.success("Image added successfully");

      // Refresh gallery data
      const refreshed = await api.get("/photo");
      setGalleries(refreshed.data);
      const updatedGallery = refreshed.data.find(
        (g) => g._id === currentGallery._id
      );
      setCurrentGallery(updatedGallery);
      setCurrentIndex(updatedGallery.pictures.length - 1);
    } catch {
      toast.error("Failed to add image");
    }
  };

  // Delete entire gallery
  const handleDeleteGallery = async (galleryId) => {
    try {
      await api.delete(`/photo/${galleryId}`);
      toast.success("Gallery deleted");
      setGalleries((prev) => prev.filter((g) => g._id !== galleryId));
      if (lightboxOpen) setLightboxOpen(false);
    } catch {
      toast.error("Failed to delete gallery");
    }
  };

  // Delete individual image
  const handleDeleteImage = async (filename) => {
    if (!currentGallery?._id) return;
    try {
      await api.delete(`/photo/${currentGallery._id}/image/${filename}`);
      toast.success("Image deleted");

      const updatedPictures = currentGallery.pictures.filter(
        (img) => img.filename !== filename
      );

      if (updatedPictures.length === 0) {
        setLightboxOpen(false);
      }

      const newIndex = Math.min(currentIndex, updatedPictures.length - 1);

      const updated = { ...currentGallery, pictures: updatedPictures };
      setCurrentGallery(updated);
      setCurrentIndex(newIndex);

      setGalleries((prev) =>
        prev.map((g) => (g._id === updated._id ? updated : g))
      );
    } catch {
      toast.error("Failed to delete image");
    }
  };

  // Open modal for gallery deletion
  const confirmDeleteGallery = (galleryId) => {
    setDeleteType("gallery");
    setGalleryToDelete(galleryId);
    setIsDeleteModalOpen(true);
  };

  // Open modal for image deletion
  const confirmDeleteImage = (filename) => {
    setDeleteType("image");
    setImageToDelete(filename);
    setIsDeleteModalOpen(true);
  };

  // Handle modal confirmation
  const handleConfirmDelete = () => {
    if (deleteType === "gallery" && galleryToDelete) {
      handleDeleteGallery(galleryToDelete);
    } else if (deleteType === "image" && imageToDelete) {
      handleDeleteImage(imageToDelete);
    }
    setIsDeleteModalOpen(false);
    setGalleryToDelete(null);
    setImageToDelete(null);
    setDeleteType(null);
  };

  // Replace image
  const handleReplaceImage = async (e, filename) => {
    const file = e.target.files[0];
    if (!file || !currentGallery?._id) return;
    try {
      const formData = new FormData();
      formData.append("image", file);
      await api.put(
        `/photo/replace/${currentGallery._id}/${filename}`,
        formData,
        { headers: { "Content-Type": "multipart/form-data" } }
      );
      toast.success("Image replaced");

      const refreshed = await api.get("/photo");
      setGalleries(refreshed.data);
      const updatedGallery = refreshed.data.find(
        (g) => g._id === currentGallery._id
      );
      setCurrentGallery(updatedGallery);
    } catch {
      toast.error("Failed to replace image");
    }
  };

  return (
    <div className="p-6">
      <div className="flex justify-between items-center mb-6">
        <AddBtn
          label="Add New Gallery"
          onClick={() =>
            navigate("/admin/media-management/photos-management/add-new-photos")
          }
        />
      </div>

      {loading && <p>Loading...</p>}

      <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 gap-6">
        {galleries.map((gallery) => (
          <div
            key={gallery._id}
            className="bg-white shadow rounded overflow-hidden"
          >
            {gallery.pictures.length > 0 && (
              <img
                src={gallery.pictures[0].url}
                alt={gallery.title}
                className="w-full h-48 object-cover cursor-pointer"
                onClick={() => openLightbox(gallery, 0)}
              />
            )}
            <div className="p-4">
              <h3 className="font-bold text-lg">{gallery.title}</h3>
              <p className="text-sm text-gray-600">
                {gallery.description || "No description"}
              </p>
              <button
                onClick={() => confirmDeleteGallery(gallery._id)}
                className="mt-3 font-bebas tracking-wider bg-red-500 hover:bg-red-600 text-white px-3 py-1 rounded-[8px] cursor-pointer"
              >
                Delete Gallery
              </button>
            </div>
          </div>
        ))}
      </div>

      {/* Lightbox */}
      {lightboxOpen && currentGallery && currentGallery.pictures.length > 0 && (
        <div className="fixed inset-0 bg-black/90 bg-opacity-90 flex items-center justify-center z-50">
          <button
            onClick={() => setLightboxOpen(false)}
            className="absolute top-4 right-4 text-white text-3xl cursor-pointer"
          >
            ✕
          </button>
          <button
            onClick={prevImage}
            className="absolute left-4 text-white text-4xl cursor-pointer z-10"
          >
            ❮
          </button>
          <div className="relative">
            <img
              src={currentGallery.pictures[currentIndex].url}
              alt=""
              className="max-h-[80vh] max-w-[90vw] object-contain"
            />
            {/* Overlay edit/delete/add buttons */}
            <div className="absolute bottom-4 left-1/2 -translate-x-1/2 flex gap-4">
              <EditBtn
                onClick={() => {
                  document.getElementById("replace-file-input").click();
                }}
              />
              <input
                type="file"
                accept="image/*"
                id="replace-file-input"
                className="hidden"
                onChange={(e) =>
                  handleReplaceImage(
                    e,
                    currentGallery.pictures[currentIndex].filename
                  )
                }
              />
              <DeleteBtn
                onClick={() =>
                  confirmDeleteImage(
                    currentGallery.pictures[currentIndex].filename
                  )
                }
              />
              <label className="bg-gradient-to-r from-pink-500 to-pink-600 hover:from-pink-600 hover:to-pink-700 text-black px-3 py-3 rounded cursor-pointer">
                <IoIosAdd className="" />
                <input
                  type="file"
                  accept="image/*"
                  className="hidden"
                  onChange={handleAddImage}
                />
              </label>
            </div>
          </div>
          <button
            onClick={nextImage}
            className="absolute right-4 text-white text-4xl cursor-pointer"
          >
            ❯
          </button>
        </div>
      )}

      {/* Confirmation Modal for both gallery and image deletion */}
      <MessageModal
        isOpen={isDeleteModalOpen}
        onClose={() => setIsDeleteModalOpen(false)}
        onConfirm={handleConfirmDelete}
      />
    </div>
  );
};

export default GalleryList;
