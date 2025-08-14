import React, { useEffect, useState } from "react";
import api from "../../../util/api.js";
import { toast } from "react-toastify";
import { useNavigate } from "react-router-dom";
import SubmitButton from "../../../components/common/SubmitButton.jsx";

const AddNewPlayer = () => {
  const navigate = useNavigate();
  const [teams, setTeams] = useState([]);
  const [formData, setFormData] = useState({
    profilePicture: null,
    name: "",
    dateOfBirth: "",
    nationality: "",
    addressLineOne: "",
    addressLineTwo: "",
    city: "",
    postalCode: "",
    contactNumber: "",
    licenseSerialNumber: "",
    licenseCardImage: null,
    medicalIssueDate: "",
    medicalDueDate: "",
    medicalReportImage: null,
    team: "",
    sponsors: "",
    raceCategory: "",
    bestAchievements: "",
    championshipNames: "",
    numberOfRacesParticipated: 0,
    numberOfTrophies: 0,
    numberOfFirstPlaces: 0,
    totalWinningPrizeAmount: 0,
    highlightPhotos: [],
    highlightVideos: [],
  });

  // Fetch teams on mount
  useEffect(() => {
    const fetchTeams = async () => {
      try {
        const response = await api.get("/team/fetch");
        setTeams(response.data.data || []);
      } catch (error) {
        console.error("Failed to fetch teams:", error);
        toast.error("Failed to load teams. Please try again later.");
      }
    };
    fetchTeams();
  }, []);

  const handleChange = (e) => {
    const { name, value, files, multiple } = e.target;

    if (name === "highlightVideos") {
      setFormData((prev) => ({
        ...prev,
        [name]: value
          .split(",")
          .map((url) => url.trim())
          .filter(Boolean),
      }));
      return;
    }

    if (files) {
      if (multiple) {
        setFormData((prev) => {
          const existing = prev[name] || [];
          const incoming = Array.from(files);
          const uniqueFiles = incoming.filter(
            (file) =>
              !existing.some(
                (f) => f.name === file.name && f.size === file.size
              )
          );
          return { ...prev, [name]: [...existing, ...uniqueFiles] };
        });
      } else {
        setFormData((prev) => ({ ...prev, [name]: files[0] }));
      }
      return;
    }

    setFormData((prev) => ({ ...prev, [name]: value }));
  };

  const handleSubmit = async (e) => {
    e.preventDefault();

    try {
      const payload = new FormData();

      const sponsorsArr = formData.sponsors
        ? formData.sponsors
            .split(",")
            .map((s) => s.trim())
            .filter(Boolean)
        : [];
      const bestAchievementsArr = formData.bestAchievements
        ? formData.bestAchievements
            .split(",")
            .map((s) => s.trim())
            .filter(Boolean)
        : [];
      const championshipNamesArr = formData.championshipNames
        ? formData.championshipNames
            .split(",")
            .map((s) => s.trim())
            .filter(Boolean)
        : [];

      if (formData.profilePicture)
        payload.append("profilePicture", formData.profilePicture);

      payload.append("name", formData.name);
      payload.append("dateOfBirth", formData.dateOfBirth);
      payload.append("nationality", formData.nationality);
      payload.append("addressLineOne", formData.addressLineOne);
      payload.append("addressLineTwo", formData.addressLineTwo);
      payload.append("city", formData.city);
      payload.append("postalCode", formData.postalCode);
      payload.append("contactNumber", formData.contactNumber);
      payload.append("licenseSerialNumber", formData.licenseSerialNumber);
      if (formData.licenseCardImage)
        payload.append("licenseCardImage", formData.licenseCardImage);
      payload.append("medicalIssueDate", formData.medicalIssueDate);
      payload.append("medicalDueDate", formData.medicalDueDate);
      if (formData.medicalReportImage)
        payload.append("medicalReportImage", formData.medicalReportImage);
      if (formData.team) payload.append("team", formData.team);

      payload.append("sponsors", JSON.stringify(sponsorsArr));
      payload.append("raceCategory", formData.raceCategory);
      payload.append("bestAchievements", JSON.stringify(bestAchievementsArr));
      payload.append("championshipNames", JSON.stringify(championshipNamesArr));

      payload.append(
        "numberOfRacesParticipated",
        formData.numberOfRacesParticipated
      );
      payload.append("numberOfTrophies", formData.numberOfTrophies);
      payload.append("numberOfFirstPlaces", formData.numberOfFirstPlaces);
      payload.append(
        "totalWinningPrizeAmount",
        formData.totalWinningPrizeAmount
      );

      if (formData.highlightPhotos.length > 0) {
        formData.highlightPhotos.forEach((file) =>
          payload.append("highlightPhotos", file)
        );
      }
      payload.append(
        "highlightVideos",
        JSON.stringify(formData.highlightVideos)
      );

      const response = await api.post("/player/add", payload, {
        headers: { "Content-Type": "multipart/form-data" },
      });

      toast.success(response.data.message);
      navigate("/admin/participants-management");
    } catch (error) {
      console.error("Error adding player:", error);
      toast.error(
        error.response?.data?.message ||
          "Failed to add player. Please try again."
      );
    }
  };

  return (
    <div className="max-w-3xl mx-auto p-6 bg-white rounded-lg shadow-md">
      <h2 className="text-3xl font-semibold font-bebas tracking-wider mb-6 text-center">
        Add New Player
      </h2>
      <form onSubmit={handleSubmit} className="space-y-6">
        {/* Each input wrapped with label for accessibility */}
        <div>
          <label className="block mb-1 font-medium">Profile Picture</label>
          <input
            name="profilePicture"
            type="file"
            onChange={handleChange}
            className="w-full border rounded px-3 py-2"
          />
        </div>

        <div>
          <label className="block mb-1 font-medium">Name</label>
          <input
            name="name"
            placeholder="Name"
            onChange={handleChange}
            className="w-full border rounded px-3 py-2"
            required
          />
        </div>

        <div>
          <label className="block mb-1 font-medium">Date of Birth</label>
          <input
            name="dateOfBirth"
            type="date"
            onChange={handleChange}
            className="w-full border rounded px-3 py-2"
            required
          />
        </div>

        <div>
          <label className="block mb-1 font-medium">Nationality</label>
          <input
            name="nationality"
            placeholder="Nationality"
            onChange={handleChange}
            className="w-full border rounded px-3 py-2"
            required
          />
        </div>

        {/* Address */}
        <div>
          <label className="block mb-1 font-medium">Address Line One</label>
          <input
            name="addressLineOne"
            placeholder="Address Line One"
            onChange={handleChange}
            className="w-full border rounded px-3 py-2"
          />
        </div>
        <div>
          <label className="block mb-1 font-medium">Address Line Two</label>
          <input
            name="addressLineTwo"
            placeholder="Address Line Two"
            onChange={handleChange}
            className="w-full border rounded px-3 py-2"
          />
        </div>

        <div className="grid grid-cols-3 gap-4">
          <div>
            <label className="block mb-1 font-medium">City</label>
            <input
              name="city"
              placeholder="City"
              onChange={handleChange}
              className="w-full border rounded px-3 py-2"
            />
          </div>
          <div>
            <label className="block mb-1 font-medium">Postal Code</label>
            <input
              name="postalCode"
              placeholder="Postal Code"
              onChange={handleChange}
              className="w-full border rounded px-3 py-2"
            />
          </div>
          <div>
            <label className="block mb-1 font-medium">Contact Number</label>
            <input
              name="contactNumber"
              placeholder="Contact Number"
              onChange={handleChange}
              className="w-full border rounded px-3 py-2"
            />
          </div>
        </div>

        {/* License Details */}
        <div>
          <label className="block mb-1 font-medium">
            License Serial Number
          </label>
          <input
            name="licenseSerialNumber"
            placeholder="License Serial Number"
            onChange={handleChange}
            className="w-full border rounded px-3 py-2"
            required
          />
        </div>
        <div>
          <label className="block mb-1 font-medium">License Card Image</label>
          <input
            name="licenseCardImage"
            type="file"
            onChange={handleChange}
            className="w-full border rounded px-3 py-2"
          />
        </div>

        {/* Medical Details */}
        <div className="grid grid-cols-2 gap-4">
          <div>
            <label className="block mb-1 font-medium">Medical Issue Date</label>
            <input
              name="medicalIssueDate"
              type="date"
              onChange={handleChange}
              className="w-full border rounded px-3 py-2"
            />
          </div>
          <div>
            <label className="block mb-1 font-medium">Medical Due Date</label>
            <input
              name="medicalDueDate"
              type="date"
              onChange={handleChange}
              className="w-full border rounded px-3 py-2"
            />
          </div>
        </div>
        <div>
          <label className="block mb-1 font-medium">Medical Report Image</label>
          <input
            name="medicalReportImage"
            type="file"
            onChange={handleChange}
            className="w-full border rounded px-3 py-2"
          />
        </div>

        {/* Official Details */}
        {/* Team Select Dropdown */}
        <div>
          <label className="block mb-1 font-medium">Team</label>
          <select
            name="team"
            value={formData.team}
            onChange={handleChange}
            className="w-full border rounded px-3 py-2"
            required
          >
            <option value="">Select a Team</option>
            {teams.length === 0 && <option disabled>Loading teams...</option>}
            {teams.map((team) => (
              <option key={team._id} value={team._id}>
                {team.teamName}
              </option>
            ))}
          </select>
        </div>
        <div>
          <label className="block mb-1 font-medium">
            Sponsors (comma separated)
          </label>
          <input
            name="sponsors"
            placeholder="Sponsors"
            onChange={handleChange}
            className="w-full border rounded px-3 py-2"
          />
        </div>
        <div>
          <label className="block mb-1 font-medium">Race Category</label>
          <input
            name="raceCategory"
            placeholder="Race Category"
            onChange={handleChange}
            className="w-full border rounded px-3 py-2"
            required
          />
        </div>

        {/* Achievements */}
        <div>
          <label className="block mb-1 font-medium">
            Best Achievements (comma separated)
          </label>
          <input
            name="bestAchievements"
            placeholder="Best Achievements"
            onChange={handleChange}
            className="w-full border rounded px-3 py-2"
          />
        </div>
        <div>
          <label className="block mb-1 font-medium">
            Championship Names (comma separated)
          </label>
          <input
            name="championshipNames"
            placeholder="Championship Name (Race Category : eg :- car, trail...)"
            onChange={handleChange}
            className="w-full border rounded px-3 py-2"
          />
        </div>

        {/* Statistics */}
        <div className="grid grid-cols-4 gap-4">
          <div>
            <label className="block mb-1 font-medium">Races Participated</label>
            <input
              name="numberOfRacesParticipated"
              type="number"
              placeholder="Races Participated"
              onChange={handleChange}
              className="w-full border rounded px-3 py-2"
              min={0}
            />
          </div>
          <div>
            <label className="block mb-1 font-medium">Trophies</label>
            <input
              name="numberOfTrophies"
              type="number"
              placeholder="Trophies"
              onChange={handleChange}
              className="w-full border rounded px-3 py-2"
              min={0}
            />
          </div>
          <div>
            <label className="block mb-1 font-medium">1st Places</label>
            <input
              name="numberOfFirstPlaces"
              type="number"
              placeholder="1st Places"
              onChange={handleChange}
              className="w-full border rounded px-3 py-2"
              min={0}
            />
          </div>
          <div>
            <label className="block mb-1 font-medium">Total Prize</label>
            <input
              name="totalWinningPrizeAmount"
              type="number"
              placeholder="Total Prize"
              onChange={handleChange}
              className="w-full border rounded px-3 py-2"
              min={0}
            />
          </div>
        </div>

        {/* Highlights */}
        <div>
          <label className="block mb-1 font-medium">Highlight Photos</label>
          <input
            name="highlightPhotos"
            type="file"
            multiple
            onChange={handleChange}
            className="w-full border rounded px-3 py-2"
          />
        </div>
        <div>
          <label className="block mb-1 font-medium">
            Highlight Videos (YouTube URLs - comma separated)
          </label>
          <input
            name="highlightVideos"
            placeholder="https://youtube.com/embed/..."
            onChange={handleChange}
            className="w-full border rounded px-3 py-2"
          />
        </div>

        <SubmitButton type="submit">Submit</SubmitButton>
      </form>
    </div>
  );
};

export default AddNewPlayer;
