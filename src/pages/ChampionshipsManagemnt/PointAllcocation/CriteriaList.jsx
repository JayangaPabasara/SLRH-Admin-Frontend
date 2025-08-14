import React, { useEffect, useState } from "react";
import api from "../../../util/api";
import { toast } from "react-toastify";
import MessageModal from "../../../components/common/MessageModal";
import EditBtn from "../../../components/common/EditBtn";
import DeleteBtn from "../../../components/common/DeleteBtn";
import { FiSave, FiX } from "react-icons/fi";

const CriteriaList = () => {
  const [criteria, setCriteria] = useState([]);
  const [loading, setLoading] = useState(true);
  const [editRowId, setEditRowId] = useState(null);
  const [editForm, setEditForm] = useState({
    achievementOrPosition: "",
    point: "",
  });
  const [deleteId, setDeleteId] = useState(null);
  const [showDeleteModal, setShowDeleteModal] = useState(false);

  // Fetch criteria from API
  const fetchCriteria = async () => {
    try {
      setLoading(true);
      const res = await api.get("/standing-point/fetch");
      setCriteria(res.data.data || []);
    } catch (err) {
      console.error(err);
      toast.error(err.response?.data?.message || "Failed to fetch criteria");
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchCriteria();
  }, []);

  // Handle Edit
  const handleEditClick = (row) => {
    setEditRowId(row._id);
    setEditForm({
      achievementOrPosition: row.achievementOrPosition,
      point: row.point,
    });
  };

  const handleEditChange = (e) => {
    const { name, value } = e.target;
    setEditForm((prev) => ({ ...prev, [name]: value }));
  };

  const handleSaveClick = async (id) => {
    if (!editForm.achievementOrPosition.trim() || editForm.point === "") {
      toast.error("Please fill in all fields");
      return;
    }

    try {
      await api.put(`/standing-point/update/${id}`, {
        achievementOrPosition: editForm.achievementOrPosition,
        point: Number(editForm.point),
      });
      toast.success("Criteria updated successfully");
      setEditRowId(null);
      fetchCriteria();
    } catch (err) {
      console.error(err);
      toast.error(err.response?.data?.message || "Failed to update criteria");
    }
  };

  // Handle Delete
  const handleDeleteClick = (row) => {
    setDeleteId(row._id);
    setShowDeleteModal(true);
  };

  const confirmDelete = async () => {
    try {
      await api.delete(`/standing-point/delete/${deleteId}`);
      toast.success("Criteria deleted successfully");
      setShowDeleteModal(false);
      fetchCriteria();
    } catch (err) {
      console.error(err);
      toast.error(err.response?.data?.message || "Failed to delete criteria");
    }
  };

  return (
    <div>
      {loading ? (
        <p>Loading...</p>
      ) : criteria.length === 0 ? (
        <p className="text-center py-4 font-semibold text-gray-500">
          No criterias found
        </p>
      ) : (
        <div className="overflow-x-auto rounded-3xl border mt-5 border-gray-200">
          <table className="min-w-full text-left border border-gray-200">
            <thead>
              <tr className="bg-[#165ffd] text-white font-bebas tracking-wider">
                <th className="py-3 px-4 whitespace-nowrap">
                  Achievement/Position
                </th>
                <th className="py-3 px-4 whitespace-nowrap">Points</th>
                <th className="py-3 px-4 whitespace-nowrap">Actions</th>
              </tr>
            </thead>
            <tbody>
              {criteria.map((row, idx) => (
                <tr
                  key={row._id}
                  className={idx % 2 === 0 ? "bg-white" : "bg-gray-100"}
                >
                  <td className="py-2 px-4 whitespace-nowrap font-montserrat">
                    {editRowId === row._id ? (
                      <input
                        type="text"
                        name="achievementOrPosition"
                        value={editForm.achievementOrPosition}
                        onChange={handleEditChange}
                        className="border border-gray-300 rounded p-1 w-full"
                      />
                    ) : (
                      row.achievementOrPosition
                    )}
                  </td>
                  <td className="py-2 px-4 whitespace-nowrap font-montserrat">
                    {editRowId === row._id ? (
                      <input
                        type="number"
                        name="point"
                        value={editForm.point}
                        onChange={handleEditChange}
                        className="border border-gray-300 rounded p-1 w-full"
                      />
                    ) : (
                      row.point
                    )}
                  </td>
                  <td className="py-2 px-4 whitespace-nowrap">
                    {editRowId === row._id ? (
                      <div className="flex gap-2">
                        <button
                          onClick={() => handleSaveClick(row._id)}
                          className="w-10 h-10  bg-green-500 hover:bg-green-600 p-2 rounded-md text-white"
                          title="Save"
                        >
                          <FiSave className="ml-1" />
                        </button>
                        <button
                          onClick={() => setEditRowId(null)}
                          className="bg-red-400 w-10 h-10  hover:bg-red-500 p-2 rounded-md text-white"
                          title="Cancel"
                        >
                          <FiX className="ml-1" />
                        </button>
                      </div>
                    ) : (
                      <div className="flex gap-2">
                        <EditBtn onClick={() => handleEditClick(row)} />
                        <DeleteBtn onClick={() => handleDeleteClick(row)} />
                      </div>
                    )}
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}

      {/* Delete Confirmation Modal */}
      <MessageModal
        isOpen={showDeleteModal}
        onClose={() => setShowDeleteModal(false)}
        onConfirm={confirmDelete}
      />
    </div>
  );
};

export default CriteriaList;
