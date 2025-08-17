import React, { useEffect, useState, useMemo } from "react";
import { useNavigate } from "react-router-dom";
import api from "../../util/api.js";
import { toast } from "react-toastify";
import SearchBar from "../../components/common/SearchBar";
import Table from "../../components/common/Table";
import MessageModal from "../../components/common/MessageModal";
import AddBtn from "../../components/common/AddBtn";

const PushNotification = () => {
  const navigate = useNavigate();

  const [notifications, setNotifications] = useState([]);
  const [searchTerm, setSearchTerm] = useState("");
  const [loading, setLoading] = useState(false);

  // For MessageModal
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [notificationToDelete, setNotificationToDelete] = useState(null);

  // Fetch notifications on mount
  const fetchNotifications = async () => {
    try {
      setLoading(true);
      const res = await api.get("/notifications/fetch");
      setNotifications(res.data.data || []);
    } catch (err) {
      console.error(err);
      toast.error("Failed to fetch notifications");
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchNotifications();
  }, []);

  // Toggle status handler
  const handleToggleStatus = async (notification) => {
    try {
      const res = await api.put(`/notifications/toggle/${notification._id}`);
      toast.success(res.data.message);
      // Update locally
      setNotifications((prev) =>
        prev.map((n) => (n._id === notification._id ? res.data.data : n))
      );
    } catch (err) {
      console.error(err);
      toast.error(err.response?.data?.message || "Failed to toggle status");
    }
  };

  // Open modal for delete confirmation
  const openDeleteModal = (notification) => {
    setNotificationToDelete(notification);
    setIsModalOpen(true);
  };

  // Confirm delete
  const confirmDelete = async () => {
    if (!notificationToDelete) return;
    try {
      const res = await api.delete(
        `/notifications/delete/${notificationToDelete._id}`
      );
      toast.success(res.data.message);
      setNotifications((prev) =>
        prev.filter((n) => n._id !== notificationToDelete._id)
      );
    } catch (err) {
      console.error(err);
      toast.error(
        err.response?.data?.message || "Failed to delete notification"
      );
    } finally {
      setIsModalOpen(false);
      setNotificationToDelete(null);
    }
  };

  // Cancel delete modal
  const cancelDelete = () => {
    setIsModalOpen(false);
    setNotificationToDelete(null);
  };

  const handlePreview = (notification) => {
    navigate("/admin/notification/preview-notification/", {
      state: { notification },
    });
  };

  const filteredNotifications = useMemo(() => {
    if (!searchTerm.trim()) return notifications;
    return notifications.filter((n) =>
      n.heading.toLowerCase().includes(searchTerm.toLowerCase())
    );
  }, [notifications, searchTerm]);

  const tableHeaders = ["Heading", "Scheduled Time", "Visibility", "Status"];

  const tableData = filteredNotifications.map((n) => ({
    heading: n.heading,
    "scheduled time": n.scheduledPublishTime
      ? new Date(n.scheduledPublishTime).toLocaleString()
      : "-",
    visibility: n.visibility,
    status: (
      <span
        onClick={() => handleToggleStatus(n)}
        className={`inline-block px-2 py-1 text-sm rounded-full font-medium cursor-pointer select-none ${
          n.status === "online"
            ? "bg-green-100 text-green-800"
            : "bg-red-100 text-gray-800"
        }`}
        title="Click to toggle status"
      >
        {n.status === "online" ? "Live" : "Offline"}
      </span>
    ),
    _id: n._id,
    _fullData: n,
  }));

  return (
    <div className="bg-white shadow-md rounded-xl mb-6 p-5">
      <h1 className="text-2xl font-bebas font-bold text-gray-800 mb-6 border-b border-gray-200">
        Push Notifications
      </h1>
      <div className="flex flex-col md:flex-row justify-between items-start md:items-center mb-4 gap-4">
        <AddBtn
          onClick={() => navigate("/admin/notification/add-new-notification")}
          label="Create New Notification"
          className="w-full md:w-auto" 
        >
          Create New Notification
        </AddBtn>

        <SearchBar
          searchTerm={searchTerm}
          onChange={(e) => setSearchTerm(e.target.value)}
          className="w-full md:w-1/3" 
        />
      </div>

      {loading ? (
        <p>Loading notifications...</p>
      ) : filteredNotifications.length === 0 ? (
        <p>No notifications found.</p>
      ) : (
        <Table
          headers={tableHeaders}
          data={tableData}
          onEdit={(row) => handlePreview(row._fullData)}
          onDelete={(row) => {
            const orig = notifications.find((n) => n._id === row._id);
            if (orig) openDeleteModal(orig);
          }}
        />
      )}

      {/* MessageModal for delete */}
      <MessageModal
        isOpen={isModalOpen}
        onClose={cancelDelete}
        onConfirm={confirmDelete}
      />
    </div>
  );
};

export default PushNotification;
