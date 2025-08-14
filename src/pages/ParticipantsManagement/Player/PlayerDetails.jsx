import React, { useState, useEffect } from "react";
import { useParams, useNavigate } from "react-router-dom";
import api from "../../../util/api.js";
import { toast } from "react-toastify";
import { FiEdit } from "react-icons/fi";
import SubmitButton from "../../../components/common/SubmitButton.jsx";

const PlayerDetails = () => {
  const { id } = useParams();
  const navigate = useNavigate();
  const [teams, setTeams] = useState([]);

  // track strings for min/max
  const [issueMin, setIssueMin] = useState("");
  const [issueMax, setIssueMax] = useState("");
  const [dueMin, setDueMin] = useState("");
  const [dueMax, setDueMax] = useState("");

  const [highlightVideos, setHighlightVideos] = useState([]);
  const [selectedVideo, setSelectedVideo] = useState(null);

  const openVideoPreview = (url) => setSelectedVideo(url);
  const closeVideoPreview = () => setSelectedVideo(null);

  const [selectedImage, setSelectedImage] = useState(null);
  const openPreview = (url) => setSelectedImage(url);
  const closePreview = () => setSelectedImage(null);

  // helper to format Date → "YYYY-MM-DD"
  const formatDate = (d) => d.toISOString().slice(0, 10);

  // Form data state
  const [formData, setFormData] = useState({
    name: "",
    dateOfBirth: "",
    nationality: "",
    addressLineOne: "",
    addressLineTwo: "",
    city: "",
    postalCode: "",
    contactNumber: "",
    licenseSerialNumber: "",
    medicalIssueDate: "",
    medicalDueDate: "",
    team: "",
    sponsors: "",
    raceCategory: "",
    bestAchievements: "",
    championshipNames: "",
    numberOfRacesParticipated: 0,
    numberOfTrophies: 0,
    numberOfFirstPlaces: 0,
    totalWinningPrizeAmount: 0,
    highlightVideos: [],
  });

  // Images state — store URLs for previews
  const [profilePicture, setProfilePicture] = useState(null);
  const [profilePictureFile, setProfilePictureFile] = useState(null);

  const [licenseCardImage, setLicenseCardImage] = useState(null);
  const [licenseCardFile, setLicenseCardFile] = useState(null);

  const [medicalReportImage, setMedicalReportImage] = useState(null);
  const [medicalReportFile, setMedicalReportFile] = useState(null);

  const [highlightPhotos, setHighlightPhotos] = useState([]);
  const [highlightPhotoFiles, setHighlightPhotoFiles] = useState([]);

  useEffect(() => {
    const today = new Date();
    const weekAgo = new Date();
    weekAgo.setDate(today.getDate() - 7);

    setIssueMin(formatDate(weekAgo));
    setIssueMax(formatDate(today));
    setDueMin(formatDate(today));

    if (formData.medicalIssueDate) {
      const issueDt = new Date(formData.medicalIssueDate);
      const maxDue = new Date(issueDt);
      maxDue.setMonth(issueDt.getMonth() + 3);
      setDueMax(formatDate(maxDue));
    }
  }, []);

  useEffect(() => {
    if (!formData.medicalIssueDate) return;
    const issueDt = new Date(formData.medicalIssueDate);
    const maxDue = new Date(issueDt);
    maxDue.setMonth(issueDt.getMonth() + 3);
    setDueMax(formatDate(maxDue));

    const today = new Date();
    setDueMin(formatDate(today));
    if (
      formData.medicalDueDate &&
      (formData.medicalDueDate < formatDate(today) ||
        formData.medicalDueDate > formatDate(maxDue))
    ) {
      setFormData((f) => ({ ...f, medicalDueDate: "" }));
    }
  }, [formData.medicalIssueDate]);

  useEffect(() => {
    const fetchTeams = async () => {
      try {
        const res = await api.get("/team/fetch");
        console.log(res);
        setTeams(res.data.data || []);
      } catch (error) {
        console.error("Failed to fetch teams:", error);
        toast.error("Failed to load teams.");
      }
    };
    fetchTeams();
  }, []);

  // Fetch player data
  useEffect(() => {
    const fetchPlayer = async () => {
      try {
        const res = await api.get(`/player/fetch/${id}`);
        const p = res.data.data;

        console.log("▶️ raw player payload:", p);

        function parseArrayField(field) {
          if (!field) return "";
          if (Array.isArray(field)) {
            return field.join(", ");
          }
          try {
            const parsed = JSON.parse(field);
            if (Array.isArray(parsed)) {
              return parsed.join(", ");
            }
            return field;
          } catch {
            return field;
          }
        }

        let vids = [];
        if (p.highlightVideos) {
          if (Array.isArray(p.highlightVideos)) {
            p.highlightVideos.forEach((entry) => {
              const raw = entry.replace(/^"|"$/g, "");
              raw.split(",").forEach((u) => {
                const url = u.trim();
                if (url) vids.push(url);
              });
            });
          } else {
            try {
              const parsed = JSON.parse(p.highlightVideos);
              if (Array.isArray(parsed)) vids = parsed;
            } catch {
              p.highlightVideos
                .replace(/^"|"$/g, "")
                .split(",")
                .map((u) => u.trim())
                .forEach((url) => url && vids.push(url));
            }
          }
        }
        setHighlightVideos(vids);

        setFormData({
          name: p.name || "",
          dateOfBirth: p.dateOfBirth ? p.dateOfBirth.slice(0, 10) : "",
          nationality: p.nationality || "",
          addressLineOne: p.addressLineOne || "",
          addressLineTwo: p.addressLineTwo || "",
          city: p.city || "",
          postalCode: p.postalCode || "",
          contactNumber: p.contactNumber || "",
          licenseSerialNumber: p.licenseSerialNumber || "",
          medicalIssueDate: p.medicalIssueDate
            ? p.medicalIssueDate.slice(0, 10)
            : "",
          medicalDueDate: p.medicalDueDate ? p.medicalDueDate.slice(0, 10) : "",
          team: p.team || "",
          sponsors: parseArrayField(p.sponsors),
          raceCategory: p.raceCategory || "",
          bestAchievements: parseArrayField(p.bestAchievements),
          championshipNames: parseArrayField(p.championshipNames),
          numberOfRacesParticipated: p.numberOfRacesParticipated || 0,
          numberOfTrophies: p.numberOfTrophies || 0,
          numberOfFirstPlaces: p.numberOfFirstPlaces || 0,
          totalWinningPrizeAmount: p.totalWinningPrizeAmount || 0,
        });

        // Set image URLs if available
        setProfilePicture(p.profilePicture || null);
        setLicenseCardImage(p.licenseCardImage || null);
        setMedicalReportImage(p.medicalReportImage || null);

        // For highlight photos
        let photos = [];
        if (p.highlightPhotos) {
          if (Array.isArray(p.highlightPhotos)) photos = p.highlightPhotos;
          else {
            try {
              const parsed = JSON.parse(p.highlightPhotos);
              if (Array.isArray(parsed)) photos = parsed;
            } catch {}
          }
        }
        setHighlightPhotos(photos);
      } catch (error) {
        console.error("Failed to fetch player:", error);
        toast.error("Failed to fetch player details.");
      }
    };

    fetchPlayer();
  }, [id]);

  // Handle input change
  const handleChange = (e) => {
    const { name, value } = e.target;
    setFormData((prev) => ({ ...prev, [name]: value }));
  };

  // Handle file input change with preview and edit button logic
  const handleFileChange = (e) => {
    const { name, files } = e.target;

    if (name === "profilePicture") {
      if (files.length > 0) {
        setProfilePictureFile(files[0]);
        setProfilePicture(URL.createObjectURL(files[0]));
      }
    } else if (name === "licenseCardImage") {
      if (files.length > 0) {
        setLicenseCardFile(files[0]);
        setLicenseCardImage(URL.createObjectURL(files[0]));
      }
    } else if (name === "medicalReportImage") {
      if (files.length > 0) {
        setMedicalReportFile(files[0]);
        setMedicalReportImage(URL.createObjectURL(files[0]));
      }
    } else if (name === "highlightPhotos") {
      const newFiles = Array.from(files);
      setHighlightPhotoFiles((prev) => [...prev, ...newFiles]);
      setHighlightPhotos((prev) => [
        ...prev,
        ...newFiles.map((f) => URL.createObjectURL(f)),
      ]);
      e.target.value = "";
    }
  };

  const profileInputRef = React.useRef(null);
  const licenseInputRef = React.useRef(null);
  const medicalInputRef = React.useRef(null);
  const highlightInputRef = React.useRef(null);

  const triggerFileInput = (type) => {
    if (type === "profilePicture") profileInputRef.current?.click();
    else if (type === "licenseCardImage") licenseInputRef.current?.click();
    else if (type === "medicalReportImage") medicalInputRef.current?.click();
    else if (type === "highlightPhotos") highlightInputRef.current?.click();
  };

  const handleSubmit = async (e) => {
    e.preventDefault();

    try {
      const data = new FormData();

      Object.entries(formData).forEach(([key, val]) => {
        if (
          key === "sponsors" ||
          key === "bestAchievements" ||
          key === "championshipNames"
        ) {
          const arr = val
            .split(",")
            .map((s) => s.trim())
            .filter(Boolean);
          arr.forEach((item) => data.append(key, item));
        } else if (key === "team") {
          data.append("team", val);
          const selectedTeam = teams.find((t) => t._id === val);
          if (selectedTeam) {
            data.append("teamName", selectedTeam.teamName);
          }
        } else {
          data.append(key, val);
        }
      });

      if (profilePictureFile) data.append("profilePicture", profilePictureFile);
      if (licenseCardFile) data.append("licenseCardImage", licenseCardFile);
      if (medicalReportFile)
        data.append("medicalReportImage", medicalReportFile);

      highlightPhotoFiles.forEach((file) =>
        data.append("highlightPhotos", file)
      );

      await api.put(`/player/update/${id}`, data, {
        headers: {
          "Content-Type": "multipart/form-data",
        },
      });

      toast.success("Player updated successfully!");
      navigate("/admin/participants-management");
    } catch (error) {
      console.error("Failed to update player:", error);
      toast.error("Failed to update player.");
    }
  };

  return (
    <>
      {/* Full‐screen preview modal */}
      {selectedImage && (
        <div
          className="fixed inset-0 bg-black/70 flex items-center justify-center z-50"
          onClick={closePreview}
        >
          <div className="relative">
            <img
              src={selectedImage}
              alt="Full Preview"
              className="max-w-[90vw] max-h-[90vh] rounded shadow-lg"
            />
            <button
              onClick={closePreview}
              className="absolute top-2 right-2 text-white text-2xl bg-black/50 rounded-full py-1 px-3 cursor-pointer"
            >
              &times;
            </button>
          </div>
        </div>
      )}

      {/* Video preview modal */}
      {selectedVideo && (
        <div
          className="fixed inset-0 bg-black/80 flex items-center justify-center z-50"
          onClick={closeVideoPreview}
        >
          <div className="relative w-[90vw] max-w-[800px] h-[50vh] md:h-[70vh]">
            <iframe
              src={selectedVideo}
              title="Highlight Video"
              allowFullScreen
              className="w-full h-full rounded shadow-lg"
            />
            <button
              onClick={closeVideoPreview}
              className="absolute top-2 right-2 text-white text-3xl bg-black/50 rounded-full p-1"
            >
              &times;
            </button>
          </div>
        </div>
      )}

      <div className="max-w-3xl mx-auto p-6 bg-white rounded shadow mt-6">
        {/* Title with font-bebas */}
        <h1 className="text-3xl font-bebas mb-6 text-center">Player Details</h1>

        <form
          onSubmit={handleSubmit}
          encType="multipart/form-data"
          className="space-y-6"
        >
          {/* Profile Picture */}
          <div>
            <label className="block mb-1 font-roboto font-medium">
              Profile Picture
            </label>
            <div className="relative inline-block mx-auto">
              {profilePicture ? (
                <>
                  <img
                    src={profilePicture}
                    alt="Profile"
                    className="w-32 h-32 object-cover rounded border cursor-pointer"
                    onClick={() => openPreview(profilePicture)}
                  />
                  <button
                    type="button"
                    onClick={() => triggerFileInput("profilePicture")}
                    className="absolute top-1 right-1 bg-gradient-to-r from-pink-400 to-pink-600 text-white hover:opacity-90 rounded-full p-1 shadow"
                    title="Edit Profile Picture"
                  >
                    <FiEdit />
                  </button>
                </>
              ) : (
                <p className="text-gray-500">No profile picture uploaded</p>
              )}
            </div>
            <input
              name="profilePicture"
              type="file"
              accept="image/*"
              onChange={handleFileChange}
              ref={profileInputRef}
              className="hidden"
            />
          </div>

          {/* Name */}
          <div>
            <label className="block mb-1 font-roboto font-medium">Name</label>
            <input
              name="name"
              type="text"
              value={formData.name}
              onChange={handleChange}
              className="w-full border rounded px-3 py-2"
              required
            />
          </div>

          {/* Date of Birth */}
          <div>
            <label className="block mb-1 font-roboto font-medium">
              Date of Birth
            </label>
            <input
              name="dateOfBirth"
              type="date"
              value={formData.dateOfBirth}
              onChange={handleChange}
              className="w-full border rounded px-3 py-2"
              required
            />
          </div>

          {/* Nationality */}
          <div>
            <label className="block mb-1 font-roboto font-medium">
              Nationality
            </label>
            <input
              name="nationality"
              type="text"
              value={formData.nationality}
              onChange={handleChange}
              className="w-full border rounded px-3 py-2"
              required
            />
          </div>

          {/* Address Line One */}
          <div>
            <label className="block mb-1 font-roboto font-medium">
              Address Line One
            </label>
            <input
              name="addressLineOne"
              type="text"
              value={formData.addressLineOne}
              onChange={handleChange}
              className="w-full border rounded px-3 py-2"
            />
          </div>

          {/* Address Line Two */}
          <div>
            <label className="block mb-1 font-roboto font-medium">
              Address Line Two
            </label>
            <input
              name="addressLineTwo"
              type="text"
              value={formData.addressLineTwo}
              onChange={handleChange}
              className="w-full border rounded px-3 py-2"
            />
          </div>

          {/* City */}
          <div>
            <label className="block mb-1 font-roboto font-medium">City</label>
            <input
              name="city"
              type="text"
              value={formData.city}
              onChange={handleChange}
              className="w-full border rounded px-3 py-2"
            />
          </div>

          {/* Postal Code */}
          <div>
            <label className="block mb-1 font-roboto font-medium">
              Postal Code
            </label>
            <input
              name="postalCode"
              type="text"
              value={formData.postalCode}
              onChange={handleChange}
              className="w-full border rounded px-3 py-2"
            />
          </div>

          {/* Contact Number */}
          <div>
            <label className="block mb-1 font-roboto font-medium">
              Contact Number
            </label>
            <input
              name="contactNumber"
              type="text"
              value={formData.contactNumber}
              onChange={handleChange}
              className="w-full border rounded px-3 py-2"
            />
          </div>

          {/* License Serial Number */}
          <div>
            <label className="block mb-1 font-roboto font-medium">
              License Serial Number
            </label>
            <input
              name="licenseSerialNumber"
              type="text"
              value={formData.licenseSerialNumber}
              onChange={handleChange}
              className="w-full border rounded px-3 py-2"
              required
            />
          </div>

          {/* License Card Image */}
          <div>
            <label className="block mb-1 font-roboto font-medium">
              License Card Image
            </label>
            <div className="relative inline-block">
              {licenseCardImage ? (
                <>
                  <img
                    src={licenseCardImage}
                    alt="License Card"
                    className="w-32 h-32 object-cover rounded border cursor-pointer"
                    onClick={() => openPreview(licenseCardImage)}
                  />
                  <button
                    type="button"
                    onClick={() => triggerFileInput("licenseCardImage")}
                    className="absolute top-1 right-1 bg-gradient-to-r from-pink-400 to-pink-600 text-white hover:opacity-90 rounded-full p-1 shadow"
                    title="Edit License Card Image"
                  >
                    <FiEdit />
                  </button>
                </>
              ) : (
                <p className="text-gray-500">No license card image uploaded</p>
              )}
            </div>
            <input
              name="licenseCardImage"
              type="file"
              accept="image/*"
              onChange={handleFileChange}
              ref={licenseInputRef}
              className="hidden"
            />
          </div>

          {/* Medical Issue Date */}
          <div>
            <label className="block mb-1 font-roboto font-medium">
              Medical Issue Date
            </label>
            <input
              name="medicalIssueDate"
              type="date"
              value={formData.medicalIssueDate}
              onChange={handleChange}
              className="w-full border rounded px-3 py-2"
              min={issueMin}
              max={issueMax}
              required
            />
            <p className="text-sm text-gray-500">Must be within last 7 days.</p>
          </div>

          {/* Medical Due Date */}
          <div>
            <label className="block mb-1 font-roboto font-medium">
              Medical Due Date
            </label>
            <input
              name="medicalDueDate"
              type="date"
              value={formData.medicalDueDate}
              onChange={handleChange}
              className="w-full border rounded px-3 py-2"
              min={dueMin}
              max={dueMax}
              required
            />
            <p className="text-sm text-gray-500">
              Must be today or later, and within 3 months of issue date.
            </p>
          </div>

          {/* Medical Report Image */}
          <div>
            <label className="block mb-1 font-roboto font-medium">
              Medical Report Image
            </label>
            <div className="relative inline-block">
              {medicalReportImage ? (
                <>
                  <img
                    src={medicalReportImage}
                    alt="Medical Report"
                    className="w-32 h-32 object-cover rounded border cursor-pointer"
                    onClick={() => openPreview(medicalReportImage)}
                  />
                  <button
                    type="button"
                    onClick={() => triggerFileInput("medicalReportImage")}
                    className="absolute top-1 right-1 bg-gradient-to-r from-pink-400 to-pink-600 text-white hover:opacity-90 rounded-full p-1 shadow"
                    title="Edit Medical Report Image"
                  >
                    <FiEdit />
                  </button>
                </>
              ) : (
                <p className="text-gray-500">
                  No medical report image uploaded
                </p>
              )}
            </div>
            <input
              name="medicalReportImage"
              type="file"
              accept="image/*"
              onChange={handleFileChange}
              ref={medicalInputRef}
              className="hidden"
            />
          </div>

          {/* Team */}
          <div>
            <label className="block mb-1 font-roboto font-medium">Team</label>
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

          {/* Sponsors */}
          <div>
            <label className="block mb-1 font-roboto font-medium">
              Sponsors (comma separated)
            </label>
            <input
              name="sponsors"
              type="text"
              value={formData.sponsors}
              onChange={handleChange}
              className="w-full border rounded px-3 py-2"
            />
          </div>

          {/* Race Category */}
          <div>
            <label className="block mb-1 font-roboto font-medium">
              Race Category
            </label>
            <input
              name="raceCategory"
              type="text"
              value={formData.raceCategory}
              onChange={handleChange}
              className="w-full border rounded px-3 py-2"
              required
            />
          </div>

          {/* Best Achievements */}
          <div>
            <label className="block mb-1 font-roboto font-medium">
              Best Achievements (comma separated)
            </label>
            <input
              name="bestAchievements"
              type="text"
              value={formData.bestAchievements}
              onChange={handleChange}
              className="w-full border rounded px-3 py-2"
            />
          </div>

          {/* Championship Names */}
          <div>
            <label className="block mb-1 font-roboto font-medium">
              Championship Names (comma separated)
            </label>
            <input
              name="championshipNames"
              type="text"
              value={formData.championshipNames}
              onChange={handleChange}
              className="w-full border rounded px-3 py-2"
            />
          </div>

          {/* Statistics */}
          <div className="grid grid-cols-4 gap-4">
            <div>
              <label className="block mb-1 font-roboto font-medium">
                Races Participated
              </label>
              <input
                name="numberOfRacesParticipated"
                type="number"
                value={formData.numberOfRacesParticipated}
                onChange={handleChange}
                className="w-full border rounded px-3 py-2"
                min={0}
              />
            </div>
            <div>
              <label className="block mb-1 font-roboto font-medium">
                Trophies
              </label>
              <input
                name="numberOfTrophies"
                type="number"
                value={formData.numberOfTrophies}
                onChange={handleChange}
                className="w-full border rounded px-3 py-2"
                min={0}
              />
            </div>
            <div>
              <label className="block mb-1 font-roboto font-medium">
                1st Places
              </label>
              <input
                name="numberOfFirstPlaces"
                type="number"
                value={formData.numberOfFirstPlaces}
                onChange={handleChange}
                className="w-full border rounded px-3 py-2"
                min={0}
              />
            </div>
            <div>
              <label className="block mb-1 font-roboto font-medium">
                Total Prize
              </label>
              <input
                name="totalWinningPrizeAmount"
                type="number"
                value={formData.totalWinningPrizeAmount}
                onChange={handleChange}
                className="w-full border rounded px-3 py-2"
                min={0}
              />
            </div>
          </div>

          {/* Highlight Photos */}
          <div>
            <label className="block mb-1 font-roboto font-medium">
              Highlight Photos
            </label>
            <div className="flex flex-wrap gap-3 mb-2">
              {highlightPhotos.length > 0 ? (
                highlightPhotos.map((photo, idx) => (
                  <div key={idx} className="relative inline-block">
                    <img
                      src={photo}
                      alt={`Highlight ${idx + 1}`}
                      className="w-24 h-24 object-cover rounded border cursor-pointer"
                      onClick={() => openPreview(photo)}
                    />
                    <button
                      type="button"
                      onClick={() => triggerFileInput("highlightPhotos")}
                      className="absolute top-1 right-1 bg-gradient-to-r from-pink-400 to-pink-600 text-white hover:opacity-90 rounded-full p-1 shadow"
                      title="Edit Highlight Photos"
                    >
                      <FiEdit />
                    </button>
                  </div>
                ))
              ) : (
                <p className="text-gray-500">No highlight photos uploaded</p>
              )}
            </div>
            <input
              name="highlightPhotos"
              type="file"
              accept="image/*"
              multiple
              onChange={handleFileChange}
              ref={highlightInputRef}
              className="hidden"
            />
          </div>

          {/* Highlight Videos */}
          <div>
            <label className="block mb-1 font-roboto font-medium">
              Highlight Videos
            </label>

            <div className="flex flex-wrap gap-3 mb-2">
              {highlightVideos.length > 0 ? (
                highlightVideos.map((url) => {
                  const idMatch = url.match(
                    /(?:\/embed\/|v=)([A-Za-z0-9_-]{11})/
                  );
                  const vidId = idMatch ? idMatch[1] : null;
                  const thumb = vidId
                    ? `https://img.youtube.com/vi/${vidId}/mqdefault.jpg`
                    : null;

                  return (
                    <div className="relative inline-block">
                      {thumb ? (
                        <>
                          <img
                            src={thumb}
                            className="w-24 h-24 object-cover rounded border cursor-pointer"
                            onClick={() => openVideoPreview(url)}
                          />

                          <button
                            type="button"
                            onClick={() => triggerFileInput("highlightVideos")}
                            className="absolute top-1 right-1 bg-gradient-to-r from-pink-400 to-pink-600 text-white hover:opacity-90 rounded-full p-1 shadow"
                            title="Edit Highlight Videos"
                          >
                            <FiEdit />
                          </button>
                        </>
                      ) : (
                        <div className="w-24 h-24 bg-gray-200 flex items-center justify-center text-xs text-gray-600">
                          No highlight videos available Or Invalid URL
                        </div>
                      )}
                    </div>
                  );
                })
              ) : (
                <p className="text-gray-500">No highlight videos available</p>
              )}
            </div>
          </div>

          <SubmitButton type="submit">Update Player</SubmitButton>
        </form>
      </div>
    </>
  );
};

export default PlayerDetails;
