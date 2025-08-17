import React, { useEffect, useState } from "react";
import api from "../../../util/api.js";
import MessageModal from "../../../components/common/MessageModal";
import DeleteBtn from "../../../components/common/DeleteBtn";
import { toast } from "react-toastify";
import { useNavigate } from "react-router-dom";
import AddBtn from "../../../components/common/AddBtn";
import SearchBar from "../../../components/common/SearchBar";

const MemberList = () => {
  const [members, setMembers] = useState([]);
  const [loading, setLoading] = useState(true);
  const [deleteModalOpen, setDeleteModalOpen] = useState(false);
  const [selectedMember, setSelectedMember] = useState(null);

  const [searchTerm, setSearchTerm] = useState("");

  const navigate = useNavigate();

  const headers = ["name", "email", "status", "role"];

  // Fetch all members
  const fetchAllMembers = async () => {
    try {
      setLoading(true);
      const res = await api.get("/user/admin/fetch-all");
      const mapped = res.data.members.map((m) => ({
        name: m.fullName,
        email: m.email,
        status: m.isActive ? "Active" : "Inactive",
        role: m.role,
        _id: m._id,
        isActive: m.isActive,
      }));
      setMembers(mapped);
    } catch (err) {
      toast.error(err.response?.data?.message || "Failed to fetch members");
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchAllMembers();
  }, []);

  const filteredMembers = members.filter(
    (member) =>
      member.name.toLowerCase().includes(searchTerm.toLowerCase()) ||
      member.email.toLowerCase().includes(searchTerm.toLowerCase())
  );

  // Toggle status on span click
  const toggleStatus = async (member) => {
    try {
      const updatedStatus = !member.isActive;
      await api.patch(`/user/admin/toggle-status/${member._id}`, {
        isActive: updatedStatus, // <-- send boolean, not text
      });

      toast.success(
        `Member status changed to ${updatedStatus ? "Active" : "Inactive"}`
      );

      setMembers((prev) =>
        prev.map((m) =>
          m._id === member._id
            ? {
                ...m,
                isActive: updatedStatus,
                status: updatedStatus ? "Active" : "Inactive",
              }
            : m
        )
      );
    } catch (err) {
      toast.error(err.response?.data?.message || "Failed to update status");
    }
  };

  // Handle delete button click
  const handleDeleteClick = (member) => {
    setSelectedMember(member);
    setDeleteModalOpen(true);
  };

  // Confirm delete member
  const deleteAMember = async () => {
    try {
      await api.delete(`/user/admin/delte-member/${selectedMember._id}`);
      toast.success("Member deleted successfully");
      setMembers((prev) => prev.filter((m) => m._id !== selectedMember._id));
    } catch (err) {
      toast.error(err.response?.data?.message || "Failed to delete member");
    } finally {
      setDeleteModalOpen(false);
      setSelectedMember(null);
    }
  };

  // Render status as colored span with toggle on click
  const renderStatusSpan = (member) => {
    const status = member.status;
    return (
      <span
        onClick={() => toggleStatus(member)}
        className={`inline-block px-2 py-1 text-sm rounded-full font-medium cursor-pointer select-none ${
          status === "Active"
            ? "bg-green-100 text-green-800"
            : "bg-gray-100 text-gray-800"
        }`}
        title="Click to toggle status"
      >
        {status}
      </span>
    );
  };

  if (loading) return <p className="p-4">Loading members...</p>;

  return (
    <div className="p-6">
      <h1 className="text-2xl font-bebas font-bold text-gray-800 mb-6 border-b border-gray-200">
        Admin Members
      </h1>

      <div className="flex justify-between items-center mb-4">
        <AddBtn
          label="Add New Member"
          onClick={() => navigate("/admin/add-member")}
        />
        <SearchBar
          searchTerm={searchTerm}
          onChange={(e) => setSearchTerm(e.target.value)}
        />
      </div>
      {!loading && filteredMembers.length === 0 && (
        <p className="p-4 text-center text-gray-500">No members found.</p>
      )}

      <div className="overflow-x-auto rounded-3xl border border-gray-200 mt-5">
        <table className="min-w-full text-left border border-gray-200">
          <thead>
            <tr className="bg-[#165ffd] text-white font-bebas tracking-wider">
              {headers.map((header) => (
                <th
                  key={header}
                  className="py-3 px-4 whitespace-nowrap capitalize"
                >
                  {header}
                </th>
              ))}
              <th className="py-3 px-4 whitespace-nowrap">Actions</th>
            </tr>
          </thead>
          <tbody>
            {filteredMembers.map((member, idx) => (
              <tr
                key={member._id}
                className={idx % 2 === 0 ? "bg-white" : "bg-gray-100"}
              >
                <td className="py-2 px-4 whitespace-nowrap font-montserrat">
                  {member.name}
                </td>
                <td className="py-2 px-4 whitespace-nowrap font-montserrat">
                  {member.email}
                </td>
                <td className="py-2 px-4 whitespace-nowrap font-montserrat">
                  {renderStatusSpan(member)}
                </td>
                <td className="py-2 px-4 whitespace-nowrap font-montserrat">
                  {member.role}
                </td>
                <td className="py-2 px-4 whitespace-nowrap">
                  <DeleteBtn onClick={() => handleDeleteClick(member)} />
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>

      <MessageModal
        isOpen={deleteModalOpen}
        onClose={() => setDeleteModalOpen(false)}
        onConfirm={deleteAMember}
      />
    </div>
  );
};

export default MemberList;
