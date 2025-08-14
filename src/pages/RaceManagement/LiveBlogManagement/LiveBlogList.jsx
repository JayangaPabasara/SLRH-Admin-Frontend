import React, { useEffect, useState } from "react";
import api from "../../../util/api.js";
import DeleteBtn from "../../../components/common/DeleteBtn";
import EditBtn from "../../../components/common/EditBtn";
import AddBtn from "../../../components/common/AddBtn";
import MessageModal from "../../../components/common/MessageModal";
import { toast } from "react-toastify";
import { useNavigate } from "react-router-dom";

const LiveBlogList = () => {
  const navigate = useNavigate();

  const [blogs, setBlogs] = useState([]);
  const [loading, setLoading] = useState(true);
  const [userRole, setUserRole] = useState(null);
  const [togglingApproval, setTogglingApproval] = useState(null);

  // Delete modal state
  const [deleteModalOpen, setDeleteModalOpen] = useState(false);
  const [selectedToDelete, setSelectedToDelete] = useState(null);

  useEffect(() => {
    try {
      const adminUser = localStorage.getItem("adminUser");
      if (adminUser) {
        const user = JSON.parse(adminUser);
        setUserRole(user.role);
      } else {
        setUserRole(null);
      }
    } catch {
      setUserRole(null);
    }
  }, []);

  useEffect(() => {
    fetchBlogs();
  }, []);

  const fetchBlogs = async () => {
    try {
      setLoading(true);
      const res = await api.get("/live-coverage/fetch?type=Blog");
      const arr = Array.isArray(res.data?.data) ? res.data.data : [];
      setBlogs(arr);
    } catch (error) {
      console.error("Failed to fetch live blogs:", error);
      toast.error("Failed to fetch live blogs.");
    } finally {
      setLoading(false);
    }
  };

  const getYouTubeVideoId = (urlOrId) => {
    if (!urlOrId) return null;
    const maybeId = urlOrId.trim();
    if (/^[a-zA-Z0-9_-]{11}$/.test(maybeId)) return maybeId;

    try {
      if (maybeId.includes("/embed/")) {
        const parts = maybeId.split("/embed/");
        const tail = parts[1] || "";
        return tail.split(/[?&/]/)[0] || null;
      }

      const u = new URL(maybeId);
      const host = u.hostname.toLowerCase();
      if (host.includes("youtu.be")) {
        return u.pathname.slice(1).split(/[?&/]/)[0] || null;
      }
      if (host.includes("youtube.com") || host.includes("www.youtube.com")) {
        const v = u.searchParams.get("v");
        if (v) return v;
        return u.pathname.split("/").pop().split(/[?&/]/)[0] || null;
      }
    } catch {
      const re =
        /(?:youtube\.com\/(?:.*v=|embed\/)|youtu\.be\/)([A-Za-z0-9_-]{11})/;
      const m = urlOrId.match(re);
      if (m && m[1]) return m[1];
      return null;
    }
    return null;
  };

  const confirmDelete = (blog) => {
    setSelectedToDelete(blog);
    setDeleteModalOpen(true);
  };

  const handleConfirmDelete = async () => {
    if (!selectedToDelete) {
      setDeleteModalOpen(false);
      return;
    }
    const id = selectedToDelete._id;
    try {
      const res = await api.delete(`/live-coverage/delete/${id}`);
      const msg = res.data?.message || "Deleted successfully";
      toast.success(msg);
      setBlogs((prev) => prev.filter((b) => b._id !== id));
    } catch (err) {
      console.error("Delete failed:", err);
      const msg = err?.response?.data?.message || "Failed to delete blog.";
      toast.error(msg);
    } finally {
      setDeleteModalOpen(false);
      setSelectedToDelete(null);
    }
  };

  const handleEdit = (id) => {
    navigate(`/admin/race/edit-new-live-blog/${id}`);
  };

  const toggleAdminApproval = async (blog) => {
    if (userRole !== "Admin") {
      toast.info("Only admins can toggle approval.");
      return;
    }

    try {
      setTogglingApproval(blog._id);
      const newApprovalStatus = !blog.adminApproval;
      const res = await api.put(`/live-coverage/edit/${blog._id}`, {
        adminApproval: newApprovalStatus,
      });
      // update local list
      setBlogs((prev) =>
        prev.map((b) =>
          b._id === blog._id ? { ...b, adminApproval: newApprovalStatus } : b
        )
      );
      toast.success(
        res.data?.message ||
          `Admin approval ${newApprovalStatus ? "enabled ✅" : "disabled"}`
      );
    } catch (error) {
      console.error("Failed to toggle admin approval:", error);
      toast.error("Failed to toggle admin approval.");
    } finally {
      setTogglingApproval(null);
    }
  };

  if (loading)
    return (
      <div className="text-center py-10 text-gray-600">
        Loading live blogs...
      </div>
    );

  if (blogs.length === 0)
    return (
      <div className="p-6 text-center py-10 text-gray-600">
        <div className="mb-6">
          <AddBtn
            onClick={() => navigate("/admin/race/add-new-live-blog")}
            label="Add New Blog"
          />
        </div>
        No live blogs found.
      </div>
    );

  return (
    <div className="p-6">
      {/* Add New Blog button */}
      <div className="mb-6">
        <AddBtn
          onClick={() => navigate("/admin/race/add-new-live-blog")}
          label="Add New Blog"
        />
      </div>

      {/* Blogs grid */}
      <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-6">
        {blogs.map((blog) => {
          const platformNormalized = (blog.platform || "")
            .replace(/\s+/g, "")
            .toLowerCase();
          const ytId = getYouTubeVideoId(blog.urlOrVideoId || blog.url || "");
          const showYouTubeThumb =
            platformNormalized === "youtube" ||
            platformNormalized === "youtube.com" ||
            ytId !== null;

          return (
            <div
              key={blog._id}
              className="relative bg-white rounded-lg shadow-md overflow-hidden hover:shadow-xl transition-shadow"
            >
              {/* Thumbnail */}
              {showYouTubeThumb && ytId ? (
                <img
                  src={`https://img.youtube.com/vi/${ytId}/hqdefault.jpg`}
                  alt={blog.title}
                  className="w-full h-48 object-cover"
                />
              ) : blog.thumbnail ? (
                <img
                  src={blog.thumbnail}
                  alt={blog.title}
                  className="w-full h-48 object-cover"
                />
              ) : (
                <div className="w-full h-48 bg-gray-200 flex items-center justify-center text-gray-400">
                  No Image
                </div>
              )}

              {/* Overlay buttons: Edit and Delete */}
              <div className="absolute top-2 right-2 flex space-x-2 z-20">
                <EditBtn onClick={() => handleEdit(blog._id)} />
                <DeleteBtn onClick={() => confirmDelete(blog)} />
              </div>

              <div className="p-4">
                {/* Title */}
                <h3 className="text-lg font-semibold font-bebas tracking-wider mb-1 truncate">
                  {blog.title}
                </h3>

                {/* Description */}
                <p className="text-sm text-gray-600 mb-2 line-clamp-3">
                  {blog.description || "No description"}
                </p>

                {/* Stream Status */}
                <span
                  className={`inline-block px-2 py-1 text-xs font-medium rounded-full ${
                    blog.streamStatus === "Live"
                      ? "bg-green-100 text-green-800"
                      : blog.streamStatus === "Scheduled"
                      ? "bg-blue-100 text-blue-800"
                      : "bg-gray-200 text-gray-600"
                  }`}
                >
                  {blog.streamStatus || "Unknown"}
                </span>

                {/* Admin Approval Toggle */}
                {userRole === "Admin" && (
                  <button
                    disabled={togglingApproval === blog._id}
                    onClick={() => toggleAdminApproval(blog)}
                    className={`mt-3 w-full font-bebas tracking-wider px-3 py-2 rounded-md font-semibold transition-colors ${
                      blog.adminApproval
                        ? "bg-green-600 text-white"
                        : "bg-gray-300 text-gray-700"
                    } hover:bg-green-700 disabled:opacity-50 disabled:cursor-not-allowed flex items-center justify-center gap-2`}
                  >
                    Admin Approval
                    {blog.adminApproval && <span>✅</span>}
                    {togglingApproval === blog._id && (
                      <svg
                        className="animate-spin h-5 w-5 text-white ml-2"
                        xmlns="http://www.w3.org/2000/svg"
                        fill="none"
                        viewBox="0 0 24 24"
                      >
                        <circle
                          className="opacity-25"
                          cx="12"
                          cy="12"
                          r="10"
                          stroke="currentColor"
                          strokeWidth="4"
                        ></circle>
                        <path
                          className="opacity-75"
                          fill="currentColor"
                          d="M4 12a8 8 0 018-8v8H4z"
                        ></path>
                      </svg>
                    )}
                  </button>
                )}
              </div>
            </div>
          );
        })}
      </div>

      {/* MessageModal for delete confirmation */}
      <MessageModal
        isOpen={deleteModalOpen}
        onClose={() => {
          setDeleteModalOpen(false);
          setSelectedToDelete(null);
        }}
        onConfirm={handleConfirmDelete}
      />
    </div>
  );
};

export default LiveBlogList;
