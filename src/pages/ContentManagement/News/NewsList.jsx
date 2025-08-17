import React, { useEffect, useState } from "react";
import api from "../../../util/api.js";
import DeleteBtn from "../../../components/common/DeleteBtn";
import EditBtn from "../../../components/common/EditBtn";
import MessageModal from "../../../components/common/MessageModal";
import { toast } from "react-toastify";
import { useNavigate } from "react-router-dom";
import SearchBar from "../../../components/common/SearchBar.jsx";

const NewsList = () => {
  const [entries, setEntries] = useState([]);
  const [loading, setLoading] = useState(true);
  const [deleteModalOpen, setDeleteModalOpen] = useState(false);
  const [selectedEntry, setSelectedEntry] = useState(null);

  const [searchTerm, setSearchTerm] = useState("");

  const navigate = useNavigate();

  // Fetch all news/blogs and filter news
  const fetchEntries = async () => {
    try {
      setLoading(true);
      const res = await api.get("/news-and-blogs");
      const newsOnly = (res.data.entries || []).filter(
        (e) => e.type === "News"
      );
      setEntries(newsOnly);
    } catch (error) {
      toast.error(error.response?.data?.message || "Failed to fetch entries.");
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchEntries();
  }, []);

  const filteredEntries = entries.filter(
    (entry) =>
      entry.title.toLowerCase().includes(searchTerm.toLowerCase()) ||
      (entry.header &&
        entry.header.toLowerCase().includes(searchTerm.toLowerCase()))
  );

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
    navigate(`/admin/content/edit-news/${entry._id}`);
  };

  if (loading) return <p className="p-4">Loading news...</p>;

  if (entries.length === 0)
    return <p className="p-4 text-center text-gray-500">No news found.</p>;

  return (
    <div className="mx-auto p-5">
      <div className="flex justify-between items-center mb-4">
        <h1 className="text-2xl font-bebas font-bold text-gray-800">
          News List
        </h1>
        <SearchBar
          searchTerm={searchTerm}
          onChange={(e) => setSearchTerm(e.target.value)}
        />
      </div>

      <hr className="border-t border-gray-200 mb-5" />

      {!loading && filteredEntries.length === 0 && (
        <p className="p-4 text-center text-gray-500">No news found.</p>
      )}

      <div className="grid gap-6 sm:grid-cols-1 md:grid-cols-2 lg:grid-cols-3">
        {filteredEntries.map((entry) => (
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

export default NewsList;
