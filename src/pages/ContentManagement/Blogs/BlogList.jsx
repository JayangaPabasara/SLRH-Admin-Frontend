import React, { useEffect, useState } from "react";
import api from "../../../util/api.js";
import DeleteBtn from "../../../components/common/DeleteBtn";
import EditBtn from "../../../components/common/EditBtn";
import MessageModal from "../../../components/common/MessageModal";
import { toast } from "react-toastify";
import { useNavigate } from "react-router-dom";

const BlogList = () => {
  const [entries, setEntries] = useState([]);
  const [loading, setLoading] = useState(true);
  const [deleteModalOpen, setDeleteModalOpen] = useState(false);
  const [selectedEntry, setSelectedEntry] = useState(null);

  const navigate = useNavigate();

  // Fetch all entries and filter blogs
  const fetchEntries = async () => {
    try {
      setLoading(true);
      const res = await api.get("/news-and-blogs");
      const blogsOnly = (res.data.entries || []).filter(
        (e) => e.type === "Blog"
      );
      setEntries(blogsOnly);
    } catch (error) {
      toast.error(error.response?.data?.message || "Failed to fetch entries.");
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchEntries();
  }, []);

  // Open delete confirmation modal
  const handleDeleteClick = (entry) => {
    setSelectedEntry(entry);
    setDeleteModalOpen(true);
  };

  // Confirm deletion
  const confirmDelete = async () => {
    if (!selectedEntry) return;
    try {
      await api.delete(`/news-and-blogs/${selectedEntry._id}`);
      toast.success("Entry deleted successfully.");
      setEntries((prev) => prev.filter((e) => e._id !== selectedEntry._id));
    } catch (error) {
      toast.error(error.response?.data?.message || "Failed to delete entry.");
    } finally {
      setDeleteModalOpen(false);
      setSelectedEntry(null);
    }
  };

  const handleEditClick = (entry) => {
    navigate(`/admin/content/edit-blog/${entry._id}`);
  };

  if (loading) return <p className="p-4">Loading blogs...</p>;

  if (entries.length === 0)
    return <p className="p-4 text-center text-gray-500">No blogs found.</p>;

  return (
    <div className="max-w-6xl mx-auto p-6">
      <h1 className="text-2xl font-bebas font-bold text-gray-800 mb-6 border-b border-gray-200">
        Blog List
      </h1>

      <div className="grid gap-6 sm:grid-cols-1 md:grid-cols-2 lg:grid-cols-3">
        {entries.map((entry) => (
          <div
            key={entry._id}
            className="relative rounded-lg shadow-md overflow-hidden border border-gray-300 bg-white"
          >
            {/* Overlay Buttons */}
            <div className="absolute top-2 right-2 flex space-x-2 z-10">
              <EditBtn onClick={() => handleEditClick(entry)} />
              <DeleteBtn onClick={() => handleDeleteClick(entry)} />
            </div>

            {/* Image or fallback */}
            {entry.bannerImage ? (
              <img
                src={entry.bannerImage}
                alt={entry.title}
                className="w-full h-48 object-cover"
              />
            ) : (
              <div className="w-full h-48 bg-gray-200 flex items-center justify-center text-gray-400">
                No Image
              </div>
            )}

            <div className="p-4">
              <h2 className="text-lg font-semibold font-montserrat mb-1">
                {entry.title}
              </h2>
              <p className="text-sm text-gray-600 mb-2 line-clamp-3">
                {entry.header}
              </p>
              <p className="text-xs text-gray-400 mb-1">
                <strong>Type:</strong> {entry.type}
              </p>
              {entry.author && (
                <p className="text-xs text-gray-400">
                  <strong>Author:</strong> {entry.author}
                </p>
              )}
            </div>
          </div>
        ))}
      </div>

      {/* Delete Confirmation Modal */}
      <MessageModal
        isOpen={deleteModalOpen}
        onClose={() => setDeleteModalOpen(false)}
        onConfirm={confirmDelete}
      />
    </div>
  );
};

export default BlogList;
