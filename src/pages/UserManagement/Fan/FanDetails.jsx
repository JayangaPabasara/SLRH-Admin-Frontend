import React, { useEffect, useState } from "react";
import { useParams, useNavigate } from "react-router-dom";
import api from "../../../util/api.js";

const FanDetails = () => {
  const { id } = useParams();
  const navigate = useNavigate();
  const [fan, setFan] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  useEffect(() => {
    const fetchFanDetails = async () => {
      try {
        const { data } = await api.get(`/user/fan/profile/${id}`);
        setFan(data.fan);
      } catch (err) {
        setError(err.response?.data?.message || err.message);
      } finally {
        setLoading(false);
      }
    };

    fetchFanDetails();
  }, [id, navigate]);

  if (loading)
    return <p className="p-6 text-gray-600 text-lg">Loading fan details...</p>;
  if (error) return <p className="p-6 text-red-500 font-medium">{error}</p>;
  if (!fan)
    return <p className="p-6 text-gray-500 italic">No fan data found.</p>;

  return (
    <div className="max-w-3xl mx-auto p-6">
      <div className="bg-white rounded-xl shadow-md p-6">
        <h2 className="font-bebas tracking-wider text-center text-2xl font-bold text-gray-800 mb-6 border-b pb-3">
          Fan Details
        </h2>

        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          <DetailItem label="Full Name" value={fan.fullName} />
          <DetailItem label="Email" value={fan.email} />
          <DetailItem label="Phone Number" value={fan.phoneNumber} />
          <DetailItem label="Address Line 1" value={fan.addressLineOne} />
          <DetailItem label="Address Line 2" value={fan.addressLineTwo} />
          <DetailItem label="City" value={fan.city} />
          <DetailItem label="Zip Code" value={fan.zipCode} />
          <DetailItem label="Status" value={fan.status} />
        </div>

        <div className="mt-6">
          <DetailList
            label="Comments"
            items={fan.comments}
            emptyText="No comments"
          />
        </div>

        <div className="mt-6">
          <DetailList
            label="Restricted Behaviors"
            items={fan.restrictedBehaviors}
            emptyText="No restricted behaviors"
          />
        </div>

        <div className="mt-8">
          <button
            onClick={() => navigate(-1)}
            className="w-full bg-gray-100 font-bebas tracking-wider hover:bg-gray-200 text-gray-800 px-4 py-2 rounded-lg shadow-sm"
          >
            Back
          </button>
        </div>
      </div>
    </div>
  );
};

// Reusable detail item component
const DetailItem = ({ label, value }) => (
  <div className="flex flex-col">
    <span className="text-sm text-gray-500">{label}</span>
    <span className="text-base font-medium text-gray-800">{value || "-"}</span>
  </div>
);

// Reusable list section
const DetailList = ({ label, items, emptyText }) => (
  <div>
    <h3 className="text-lg font-semibold text-gray-700 mb-2">{label}</h3>
    <ul className="list-disc list-inside text-gray-800 space-y-1">
      {items?.length > 0 ? (
        items.map((item, idx) => <li key={idx}>{item}</li>)
      ) : (
        <li className="text-gray-500 italic">{emptyText}</li>
      )}
    </ul>
  </div>
);

export default FanDetails;
