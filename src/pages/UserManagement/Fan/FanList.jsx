import React, { useEffect, useState } from "react";
import { useNavigate } from "react-router-dom";
import MessageModal from "../../../components/common/MessageModal";
import Table from "../../../components/common/Table";
import api from "../../../util/api.js";
import { toast } from "react-toastify";
import SearchBar from "../../../components/common/SearchBar";

const FanList = () => {
  const [fans, setFans] = useState([]);
  const [loading, setLoading] = useState(true);
  const [deleteModalOpen, setDeleteModalOpen] = useState(false);
  const [selectedFan, setSelectedFan] = useState(null);
  const navigate = useNavigate();

  const [searchTerm, setSearchTerm] = useState("");

  const headers = ["Name", "Email", "Status", "Email Notifications"];

  // Fetch fans
  const fetchFans = async () => {
    try {
      setLoading(true);
      const res = await api.get("/user/fetch-all/profile");
      const mappedFans = res.data.users.map((fan) => ({
        name: fan.fullName,
        email: fan.email,
        status: fan.status,
        "email notifications": fan.subscribedEmail ? "On" : "Off",
        _id: fan._id,
      }));
      setFans(mappedFans);
    } catch (err) {
      console.error(err);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchFans();
  }, []);

  const filteredFans = fans.filter(
    (fan) =>
      fan.name.toLowerCase().includes(searchTerm.toLowerCase()) ||
      fan.email.toLowerCase().includes(searchTerm.toLowerCase())
  );

  // Handle view
  const handleView = (row) => {
    navigate(`/admin/fan-detail/${row._id}`);
  };

  // Handle delete click
  const handleDeleteClick = (row) => {
    setSelectedFan(row);
    setDeleteModalOpen(true);
  };

  // Confirm delete
  const confirmDelete = async () => {
    try {
      await api.delete(`/user/profile/delete/${selectedFan._id}`);
      toast.success("Fan Profile Delete Successfull.");
      setFans((prev) => prev.filter((f) => f._id !== selectedFan._id));
    } catch (err) {
      console.error(err);
    } finally {
      setDeleteModalOpen(false);
    }
  };

  if (loading) return <p className="p-4">Loading fans...</p>;

  return (
    <div className="p-6">
      <div className="mb-4 flex justify-between items-center">
        <h1 className="text-2xl font-bebas font-bold text-gray-800">
          Fan List
        </h1>
        <SearchBar
          searchTerm={searchTerm}
          onChange={(e) => setSearchTerm(e.target.value)}
        />
      </div>

      <hr className="border-t border-gray-200 mb-5" />

      <Table
        headers={headers}
        data={filteredFans}
        onEdit={handleView}
        onDelete={handleDeleteClick}
      />

      <MessageModal
        isOpen={deleteModalOpen}
        onClose={() => setDeleteModalOpen(false)}
        onConfirm={confirmDelete}
      />
    </div>
  );
};

export default FanList;
