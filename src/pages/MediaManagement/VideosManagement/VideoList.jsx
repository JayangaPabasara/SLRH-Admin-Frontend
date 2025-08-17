import React, { useEffect, useState } from "react";
import api from "../../../util/api.js";
import { toast } from "react-toastify";
import { useNavigate } from "react-router-dom";
import DeleteBtn from "../../../components/common/DeleteBtn.jsx";
import EditBtn from "../../../components/common/EditBtn.jsx";
import MessageModal from "../../../components/common/MessageModal.jsx";
import AddBtn from "../../../components/common/AddBtn";
import { getCurrentUser } from "../../../util/auth.js";
import FilterModal from "../../../components/common/FilterModal";
import FilterBtn from "../../../components/common/FilterBtn";

const VideoList = () => {
  const [videos, setVideos] = useState([]);
  const [loading, setLoading] = useState(false);

  // Filter modal state
  const [isFilterOpen, setIsFilterOpen] = useState(false);
  const [filters, setFilters] = useState({
    category: "", // Add more fields if needed
  });

  // Store categories from videos for dynamic select options
  const [categories, setCategories] = useState([]);

  // Lightbox
  const [lightboxOpen, setLightboxOpen] = useState(false);
  const [currentVideo, setCurrentVideo] = useState(null);

  // Delete confirmation modal state
  const [isDeleteModalOpen, setIsDeleteModalOpen] = useState(false);
  const [videoToDelete, setVideoToDelete] = useState(null);

  const navigate = useNavigate();

  // Fetch all videos
  const fetchVideos = async () => {
    try {
      setLoading(true);
      const res = await api.get("/video/fetch");

      // Extract categories from videos
      const allCategories = res.data.data
        .flatMap((v) => v.category?.split(",") || [])
        .map((c) => c.trim());
      const uniqueCategories = [...new Set(allCategories)];
      setCategories(uniqueCategories);

      setVideos(res.data.data || []);
    } catch (err) {
      const user = getCurrentUser();
      if (user?.role?.toLowerCase() === "photographer") {
        toast.warning("You Can't Access Videos");
      } else {
        toast.error("Failed to fetch videos");
      }
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchVideos();
  }, []);

  const fetchVideosWithFilters = async () => {
    try {
      setLoading(true);
      const res = await api.get("/video/fetch");
      let filteredVideos = res.data.data || [];

      // Apply category filter
      if (filters.category) {
        filteredVideos = filteredVideos.filter((v) =>
          v.category
            ?.split(",")
            .map((c) => c.trim())
            .includes(filters.category)
        );
      }

      setVideos(filteredVideos);
    } catch (err) {
      toast.error("Failed to fetch videos");
    } finally {
      setLoading(false);
    }
  };

  // Get YouTube thumbnail from embed URL
  const getThumbnail = (embedUrl) => {
    try {
      const url = new URL(embedUrl);
      const videoId = url.pathname.split("/").pop();
      return `https://img.youtube.com/vi/${videoId}/hqdefault.jpg`;
    } catch {
      return "";
    }
  };

  // Open lightbox to watch video
  const openLightbox = (video) => {
    setCurrentVideo(video);
    setLightboxOpen(true);
  };

  const closeLightbox = () => {
    setCurrentVideo(null);
    setLightboxOpen(false);
  };

  // Delete video handlers
  const openDeleteModal = (video) => {
    setVideoToDelete(video);
    setIsDeleteModalOpen(true);
  };

  const closeDeleteModal = () => {
    setIsDeleteModalOpen(false);
    setVideoToDelete(null);
  };

  const confirmDelete = async () => {
    if (!videoToDelete) return;

    try {
      await api.delete(`/video/delete/${videoToDelete._id}`);
      toast.success("Video deleted successfully");
      setVideos((prev) => prev.filter((v) => v._id !== videoToDelete._id));
      closeDeleteModal();
      if (currentVideo?._id === videoToDelete._id) {
        closeLightbox();
      }
    } catch (err) {
      toast.error("Failed to delete video");
    }
  };

  return (
    <>
      <div className="m-5">
        <div className="flex justify-between items-center mb-6">
          <AddBtn
            label="Add New Video"
            onClick={() =>
              navigate("/admin/media-management/video-management/add-new-video")
            }
          />
          <FilterBtn onClick={() => setIsFilterOpen(true)} />
        </div>
      </div>
      <div className="flex justify-between items-center p-6">
        {loading && <p>Loading videos...</p>}

        {!loading && videos.length === 0 && <p>No videos found.</p>}

        <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 gap-6">
          {videos.map((video) => (
            <div
              key={video._id}
              className="relative group cursor-pointer rounded shadow overflow-hidden"
            >
              {/* Thumbnail */}
              <img
                src={getThumbnail(video.youtubeEmbedUrl)}
                alt={video.title}
                className="w-full h-48 object-cover cursor-pointer"
                onClick={() => openLightbox(video)}
                title={video.title}
              />

              {/* Overlay Buttons */}
              <div className="absolute top-2 right-2 flex space-x-2 opacity-0 group-hover:opacity-100 transition">
                <EditBtn
                  onClick={() =>
                    navigate(
                      "/admin/media-management/video-management/edit-video",
                      { state: { videoId: video._id } }
                    )
                  }
                />
                <DeleteBtn onClick={() => openDeleteModal(video)} />
              </div>

              {/* Title overlay */}
              <div className="absolute bottom-0 left-0 w-full bg-white px-4 py-1">
                <h3 className="font-bold text-lg">{video.title}</h3>
                <p className="text-sm text-gray-600">{video.description}</p>
              </div>
            </div>
          ))}
        </div>

        {/* Video Lightbox */}
        {lightboxOpen && currentVideo && (
          <div
            className="fixed inset-0 bg-black/50 bg-opacity-90 flex items-center justify-center z-50"
            onClick={closeLightbox}
            aria-modal="true"
            role="dialog"
            tabIndex={-1}
          >
            <div
              className="relative bg-black rounded max-w-4xl w-full max-h-[80vh]"
              onClick={(e) => e.stopPropagation()}
            >
              <button
                onClick={closeLightbox}
                className="absolute -top-15 -right-1 text-white text-5xl font-bold cursor-pointer"
                label="Close video"
              >
                &times;
              </button>
              <iframe
                title={currentVideo.title}
                src={currentVideo.youtubeEmbedUrl}
                frameBorder="0"
                allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture"
                allowFullScreen
                className="w-full h-[60vh] rounded"
              />
            </div>
          </div>
        )}

        <FilterModal
          isOpen={isFilterOpen}
          onClose={() => setIsFilterOpen(false)}
          filters={filters}
          setFilters={setFilters}
          onApply={() => {
            fetchVideosWithFilters();
            setIsFilterOpen(false);
          }}
          onClear={() => {
            setFilters({ category: "" });
            fetchVideos(); // Fetch all videos again
            setIsFilterOpen(false);
          }}
          filterConfig={[
            {
              key: "category",
              label: "Category",
              type: "select",
              options: categories, // dynamically from videos
            },
          ]}
        />

        {/* Delete Confirmation Modal */}
        <MessageModal
          isOpen={isDeleteModalOpen}
          onClose={closeDeleteModal}
          onConfirm={confirmDelete}
        />
      </div>
    </>
  );
};

export default VideoList;
