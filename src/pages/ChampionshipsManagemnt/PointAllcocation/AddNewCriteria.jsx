import React, { useState } from "react";
import { useNavigate } from "react-router-dom";
import api from "../../../util/api";
import { toast } from "react-toastify";
import SubmitButton from "../../../components/common/SubmitButton";

const AddNewCriteria = () => {
  const [achievementOrPosition, setAchievementOrPosition] = useState("");
  const [point, setPoint] = useState("");
  const [loading, setLoading] = useState(false);
  const navigate = useNavigate();

  const handleSubmit = async (e) => {
    e.preventDefault();

    if (!achievementOrPosition.trim() || point === "") {
      toast.error("Please fill in all fields.");
      return;
    }

    if (isNaN(point)) {
      toast.error("Point value must be a number.");
      return;
    }

    try {
      setLoading(true);
      const res = await api.post("/standing-point/add", {
        achievementOrPosition,
        point: Number(point),
      });

      toast.success(res.data.message || "Criteria added successfully!");
      navigate("/admin/championship-management");
    } catch (err) {
      console.error(err);
      toast.error(
        err.response?.data?.message || "Failed to add criteria. Try again."
      );
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="max-w-xl mx-auto bg-white p-6 rounded-lg shadow-md">
      <h1 className="text-2xl font-bebas tracking-wider text-center font-bold mb-6">
        Add New Point Allocation Criteria
      </h1>

      <form onSubmit={handleSubmit} className="space-y-4">
        {/* Achievement / Position */}
        <div>
          <label className="block font-medium mb-1">
            Achievement or Position
          </label>
          <input
            type="text"
            value={achievementOrPosition}
            onChange={(e) => setAchievementOrPosition(e.target.value)}
            className="w-full border border-gray-300 rounded-lg p-2"
            placeholder="e.g. 1st Place, Fastest Lap"
          />
        </div>

        {/* Point */}
        <div>
          <label className="block font-medium mb-1">Points</label>
          <input
            type="number"
            value={point}
            onChange={(e) => setPoint(e.target.value)}
            className="w-full border border-gray-300 rounded-lg p-2"
            placeholder="e.g. 25"
          />
        </div>

        {/* Buttons */}
        <div className="flex justify-end gap-3 mt-6">
          <SubmitButton type="submit" disabled={loading}>
            {loading ? "Saving..." : "Save Criteria"}
          </SubmitButton>
        </div>
      </form>
    </div>
  );
};

export default AddNewCriteria;
