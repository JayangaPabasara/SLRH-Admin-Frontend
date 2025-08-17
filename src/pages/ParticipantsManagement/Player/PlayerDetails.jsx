import React, { useState, useEffect, useMemo, useRef } from "react";
import { useParams, useNavigate } from "react-router-dom";
import api from "../../../util/api.js";
import { toast } from "react-toastify";
import { FiEdit, FiTrash2, FiPlus, FiCheck, FiX } from "react-icons/fi";
import SubmitButton from "../../../components/common/SubmitButton.jsx";
import MessageModal from "../../../components/common/MessageModal.jsx";
import { CITIES } from "../../../util/cities.js";

const PlayerDetails = () => {
  const { id } = useParams();
  const navigate = useNavigate();

  // Teams list
  const [teams, setTeams] = useState([]);

  // Date range helpers
  const [issueMin, setIssueMin] = useState("");
  const [issueMax, setIssueMax] = useState("");
  const [dueMin, setDueMin] = useState("");
  const [dueMax, setDueMax] = useState("");

  // loading states
  const [loadingSubmit, setLoadingSubmit] = useState(false);
  const [loadingPhotoOp, setLoadingPhotoOp] = useState(false);
  const [loadingVideoOp, setLoadingVideoOp] = useState(false);

  // delete confirmation modal state
  const [deleteModalOpen, setDeleteModalOpen] = useState(false);
  const [deleteTarget, setDeleteTarget] = useState(null);

  // highlight videos state
  const [highlightVideos, setHighlightVideos] = useState([]);
  const [editingVideoIndex, setEditingVideoIndex] = useState(null);
  const [editingVideoValue, setEditingVideoValue] = useState("");
  const [newVideoValue, setNewVideoValue] = useState("");

  // preview modals
  const [selectedVideo, setSelectedVideo] = useState(null);
  const [selectedImage, setSelectedImage] = useState(null);
  const openVideoPreview = (url) => setSelectedVideo(url);
  const closeVideoPreview = () => setSelectedVideo(null);
  const openPreview = (url) => setSelectedImage(url);
  const closePreview = () => setSelectedImage(null);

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
  });

  // image urls + files
  const [profilePicture, setProfilePicture] = useState(null);
  const [profilePictureFile, setProfilePictureFile] = useState(null);

  const [licenseCardImage, setLicenseCardImage] = useState(null);
  const [licenseCardFile, setLicenseCardFile] = useState(null);

  const [medicalReportImage, setMedicalReportImage] = useState(null);
  const [medicalReportFile, setMedicalReportFile] = useState(null);

  // highlight photos
  const [highlightPhotos, setHighlightPhotos] = useState([]);

  // editing photo index
  const [editingPhotoIndex, setEditingPhotoIndex] = useState(null);

  // city suggestions
  const [suggestedCities, setSuggestedCities] = useState([]);

  // refs to file inputs
  const profileInputRef = useRef(null);
  const licenseInputRef = useRef(null);
  const medicalInputRef = useRef(null);
  const singlePhotoInputRef = useRef(null);

  // helper: format Date -> YYYY-MM-DD
  const formatDate = (d) => new Date(d).toISOString().slice(0, 10);

  // compute 18 years ago for DOB max
  const eighteenYearsAgo = useMemo(() => {
    const d = new Date();
    d.setFullYear(d.getFullYear() - 18);
    return formatDate(d);
  }, []);

  // seven days ago and today for medical issue
  const todayISO = useMemo(() => formatDate(new Date()), []);
  const sevenDaysAgoISO = useMemo(() => {
    const d = new Date();
    d.setDate(d.getDate() - 7);
    return formatDate(d);
  }, []);

  // set issue/due min/max on mount
  useEffect(() => {
    setIssueMin(sevenDaysAgoISO);
    setIssueMax(todayISO);
    setDueMin(todayISO);
  }, [sevenDaysAgoISO, todayISO]);

  // update dueMax when medicalIssueDate changes
  useEffect(() => {
    if (!formData.medicalIssueDate) {
      setDueMax("");
      return;
    }
    const issueDt = new Date(formData.medicalIssueDate);
    const maxDue = new Date(issueDt);
    maxDue.setMonth(issueDt.getMonth() + 3);
    setDueMax(formatDate(maxDue));
    if (
      formData.medicalDueDate &&
      (formData.medicalDueDate < formatDate(new Date()) ||
        formData.medicalDueDate > formatDate(maxDue))
    ) {
      setFormData((f) => ({ ...f, medicalDueDate: "" }));
    }
  }, [formData.medicalIssueDate]);

  // fetch teams
  useEffect(() => {
    const fetchTeams = async () => {
      try {
        const res = await api.get("/team/fetch");
        setTeams(res.data.data || []);
      } catch (error) {
        console.error("Failed to load teams:", error);
        toast.error("Failed to load teams.");
      }
    };
    fetchTeams();
  }, []);

  // fetch player details
  useEffect(() => {
    const fetchPlayer = async () => {
      try {
        const res = await api.get(`/player/fetch/${id}`);
        const p = res.data.data;

        // parse helpers (same as you had)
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

        const extractUrlsFromEntry = (entry) => {
          if (entry == null) return [];

          if (Array.isArray(entry)) {
            return entry.flatMap((e) => extractUrlsFromEntry(e));
          }

          if (typeof entry === "string") {
            try {
              const parsed = JSON.parse(entry);
              if (Array.isArray(parsed))
                return parsed.flatMap((e) => extractUrlsFromEntry(e));
              if (typeof parsed === "string") return [parsed];
            } catch (e) {}

            let cleaned = entry
              .replace(/^[\[\]\s"']+|[\[\]\s"']+$/g, "")
              .replace(/\\+/g, "")
              .trim();

            if (cleaned.includes(",")) {
              return cleaned
                .split(",")
                .map((s) => s.trim())
                .filter(Boolean);
            }

            return cleaned ? [cleaned] : [];
          }

          return [];
        };

        let vids = [];
        if (p.highlightVideos) vids = extractUrlsFromEntry(p.highlightVideos);

        vids = vids
          .map((u) => {
            if (!u) return null;
            let url = String(u)
              .replace(/^["'\s]+|["'\s]+$/g, "")
              .replace(/\\+/g, "")
              .trim();

            const watchMatch = url.match(/[?&]v=([A-Za-z0-9_-]{11})/);
            const shortMatch = url.match(/youtu\.be\/([A-Za-z0-9_-]{11})/);
            const embedMatch = url.match(/\/embed\/([A-Za-z0-9_-]{11})/);

            const vid =
              (embedMatch && embedMatch[1]) ||
              (watchMatch && watchMatch[1]) ||
              (shortMatch && shortMatch[1]);
            if (vid) return `https://www.youtube.com/embed/${vid}`;

            return url;
          })
          .filter(Boolean);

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
          team: p.team
            ? typeof p.team === "object"
              ? p.team._id
              : p.team
            : "",
          sponsors: parseArrayField(p.sponsors),
          raceCategory: p.raceCategory || "",
          bestAchievements: parseArrayField(p.bestAchievements),
          championshipNames: parseArrayField(p.championshipNames),
          numberOfRacesParticipated: p.numberOfRacesParticipated || 0,
          numberOfTrophies: p.numberOfTrophies || 0,
          numberOfFirstPlaces: p.numberOfFirstPlaces || 0,
          totalWinningPrizeAmount: p.totalWinningPrizeAmount || 0,
        });

        // set images
        setProfilePicture(p.profilePicture || null);
        setLicenseCardImage(p.licenseCardImage || null);
        setMedicalReportImage(p.medicalReportImage || null);

        // photos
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

  const handleChange = (e) => {
    const { name, value } = e.target;

    // validations while typing
    if (name === "name" || name === "nationality") {
      if (/[^a-zA-Z\s]/.test(value)) return;
    }

    if (name === "contactNumber") {
      if (/[^0-9]/.test(value)) return;
    }

    if (name === "licenseSerialNumber") {
      if (/[^a-zA-Z0-9]/.test(value)) return;
    }

    // city suggestion handling
    if (name === "city") {
      const entered = value.toLowerCase();
      if (entered.length >= 2) {
        const filtered = CITIES.filter((c) =>
          c.name.toLowerCase().includes(entered)
        );
        setSuggestedCities(filtered);
      } else {
        setSuggestedCities([]);
      }
      setFormData((prev) => ({ ...prev, city: value }));
      return;
    }

    setFormData((prev) => ({ ...prev, [name]: value }));
  };

  const handleCitySelect = (cityObj) => {
    setFormData((prev) => ({
      ...prev,
      city: cityObj.name,
      postalCode: cityObj.postalCode,
    }));
    setSuggestedCities([]);
  };

  const triggerFileInput = (type) => {
    if (type === "profilePicture") profileInputRef.current?.click();
    else if (type === "licenseCardImage") licenseInputRef.current?.click();
    else if (type === "medicalReportImage") medicalInputRef.current?.click();
    else if (type === "highlightSinglePhoto")
      singlePhotoInputRef.current?.click();
  };

  const handleFileChange = (e) => {
    const { name, files } = e.target;
    if (!files || files.length === 0) return;
    const file = files[0];

    if (name === "profilePicture") {
      setProfilePictureFile(file);
      setProfilePicture(URL.createObjectURL(file));
    } else if (name === "licenseCardImage") {
      setLicenseCardFile(file);
      setLicenseCardImage(URL.createObjectURL(file));
    } else if (name === "medicalReportImage") {
      setMedicalReportFile(file);
      setMedicalReportImage(URL.createObjectURL(file));
    }
  };

  const onSinglePhotoSelected = async (e) => {
    const files = e.target.files;
    if (!files || files.length === 0) return;
    const file = files[0];

    try {
      setLoadingPhotoOp(true);

      // Add new photo
      if (editingPhotoIndex === null) {
        const fd = new FormData();
        fd.append("photo", file);
        const res = await api.post(`/player/highlight/photo/${id}`, fd, {
          headers: { "Content-Type": "multipart/form-data" },
        });
        if (res.data?.data) {
          setHighlightPhotos(res.data.data);
          toast.success("Photo added.");
        } else {
          toast.success("Photo added.");
          setHighlightPhotos((prev) => [...prev, URL.createObjectURL(file)]);
        }
      }
      // Edit existing photo
      else {
        const idx = editingPhotoIndex;
        const fd = new FormData();
        fd.append("photo", file);
        const res = await api.put(`/player/highlight/photo/${id}/${idx}`, fd, {
          headers: { "Content-Type": "multipart/form-data" },
        });
        if (res.data?.data) {
          setHighlightPhotos(res.data.data);
          toast.success("Photo updated.");
        } else {
          setHighlightPhotos((prev) => {
            const copy = [...prev];
            copy[idx] = URL.createObjectURL(file);
            return copy;
          });
          toast.success("Photo updated (preview).");
        }
      }
    } catch (err) {
      console.error("Photo op error:", err?.response || err);
      toast.error(
        err?.response?.data?.message || "Failed to perform photo operation."
      );
    } finally {
      setLoadingPhotoOp(false);
      setEditingPhotoIndex(null);
      e.target.value = "";
    }
  };

  // start edit flow for photo
  const startEditPhoto = (index) => {
    setEditingPhotoIndex(index);
    // trigger file selector
    triggerFileInput("highlightSinglePhoto");
  };

  // start add photo flow
  const startAddPhoto = () => {
    setEditingPhotoIndex(null);
    triggerFileInput("highlightSinglePhoto");
  };

  const addVideo = async () => {
    if (!newVideoValue || newVideoValue.trim() === "") {
      toast.error("Please enter a video URL.");
      return;
    }
    try {
      setLoadingVideoOp(true);
      const res = await api.post(`/player/highlight/video/${id}`, {
        url: newVideoValue.trim(),
      });
      if (res.data?.data) setHighlightVideos(res.data.data);
      else setHighlightVideos((prev) => [...prev, newVideoValue.trim()]);
      setNewVideoValue("");
      toast.success("Video added.");
    } catch (err) {
      console.error("Add video error:", err?.response || err);
      toast.error(err?.response?.data?.message || "Failed to add video.");
    } finally {
      setLoadingVideoOp(false);
    }
  };

  const startEditVideo = (index) => {
    setEditingVideoIndex(index);
    setEditingVideoValue(highlightVideos[index] || "");
  };

  const cancelEditVideo = () => {
    setEditingVideoIndex(null);
    setEditingVideoValue("");
  };

  const saveEditVideo = async () => {
    if (editingVideoValue.trim() === "") {
      toast.error("Please enter a YouTube URL.");
      return;
    }
    try {
      setLoadingVideoOp(true);
      const res = await api.put(
        `/player/highlight/video/${id}/${editingVideoIndex}`,
        { url: editingVideoValue.trim() }
      );
      if (res.data?.data) setHighlightVideos(res.data.data);
      else {
        setHighlightVideos((prev) => {
          const copy = [...prev];
          copy[editingVideoIndex] = editingVideoValue.trim();
          return copy;
        });
      }
      toast.success("Video updated.");
      cancelEditVideo();
    } catch (err) {
      console.error("Edit video error:", err?.response || err);
      toast.error(err?.response?.data?.message || "Failed to update video.");
    } finally {
      setLoadingVideoOp(false);
    }
  };

  const openDeleteModal = (type, index) => {
    setDeleteTarget({ type, index });
    setDeleteModalOpen(true);
  };

  const closeDeleteModal = () => {
    setDeleteModalOpen(false);
    setDeleteTarget(null);
  };

  const performDelete = async () => {
    if (!deleteTarget) return;
    const { type, index } = deleteTarget;

    try {
      if (type === "photo") {
        setLoadingPhotoOp(true);
        const res = await api.delete(`/player/highlight/photo/${id}/${index}`);
        if (res.data?.data) {
          setHighlightPhotos(res.data.data);
        } else {
          setHighlightPhotos((prev) => prev.filter((_, i) => i !== index));
        }
        toast.success("Photo deleted.");
      } else if (type === "video") {
        setLoadingVideoOp(true);
        const res = await api.delete(`/player/highlight/video/${id}/${index}`);
        if (res.data?.data) setHighlightVideos(res.data.data);
        else setHighlightVideos((prev) => prev.filter((_, i) => i !== index));
        toast.success("Video deleted.");
      }
    } catch (err) {
      console.error("Delete error:", err?.response || err);
      if (type === "photo")
        toast.error(err?.response?.data?.message || "Failed to delete photo.");
      else
        toast.error(err?.response?.data?.message || "Failed to delete video.");
    } finally {
      setLoadingPhotoOp(false);
      setLoadingVideoOp(false);
      closeDeleteModal();
    }
  };

  const handleSubmit = async (e) => {
    e.preventDefault();

    const requiredFields = [
      "name",
      "dateOfBirth",
      "nationality",
      "city",
      "postalCode",
      "contactNumber",
      "licenseSerialNumber",
      "medicalIssueDate",
      "medicalDueDate",
      "team",
      "raceCategory",
    ];
    for (const f of requiredFields) {
      if (!formData[f] && formData[f] !== 0) {
        toast.error(`Please fill ${f}.`);
        return;
      }
    }

    // DOB check (>= 18 years)
    if (formData.dateOfBirth > eighteenYearsAgo) {
      toast.error("Player must be at least 18 years old.");
      return;
    }

    // Medical issue date constraints
    if (
      formData.medicalIssueDate < issueMin ||
      formData.medicalIssueDate > issueMax
    ) {
      toast.error("Medical issue date must be within the last 7 days.");
      return;
    }

    // medical due date in allowed range
    if (!formData.medicalDueDate) {
      toast.error("Medical due date is required.");
      return;
    }

    try {
      setLoadingSubmit(true);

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
          if (selectedTeam) data.append("teamName", selectedTeam.teamName);
        } else {
          data.append(key, val);
        }
      });

      // image files (profile/license/medical)
      if (profilePictureFile) data.append("profilePicture", profilePictureFile);
      if (licenseCardFile) data.append("licenseCardImage", licenseCardFile);
      if (medicalReportFile)
        data.append("medicalReportImage", medicalReportFile);

      await api.put(`/player/update/${id}`, data, {
        headers: {
          "Content-Type": "multipart/form-data",
        },
      });

      toast.success("Player updated successfully!");
      navigate("/admin/participants-management");
    } catch (error) {
      console.error("Failed to update player:", error?.response || error);
      const message =
        error?.response?.data?.message || "Failed to update player.";
      if (error?.response?.status === 400 && error?.response?.data?.errors) {
        const errs = error.response.data.errors;
        const firstKey = Object.keys(errs)[0];
        toast.error(errs[firstKey] || message);
      } else toast.error(message);
    } finally {
      setLoadingSubmit(false);
    }
  };

  return (
    <>
      {/* Delete confirmation modal */}
      <MessageModal
        isOpen={deleteModalOpen}
        onClose={closeDeleteModal}
        onConfirm={performDelete}
      />

      {/* Full image preview */}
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
        <h1 className="text-3xl font-bebas mb-6 text-center">Player Details</h1>

        <form
          onSubmit={handleSubmit}
          encType="multipart/form-data"
          className="space-y-6"
        >
          {/* Profile Picture */}
          <div>
            <label className="block mb-1 font-roboto font-medium">
              Profile Picture<span className="text-red-500 ml-1">*</span>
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
              onChange={(e) => {
                const ev = {
                  target: { name: "profilePicture", files: e.target.files },
                };
                handleFileChange(ev);
              }}
              ref={profileInputRef}
              className="hidden"
            />
          </div>

          {/* Name */}
          <div>
            <label className="block mb-1 font-roboto font-medium">
              Name<span className="text-red-500 ml-1">*</span>
            </label>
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
              Date of Birth<span className="text-red-500 ml-1">*</span>
            </label>
            <input
              name="dateOfBirth"
              type="date"
              value={formData.dateOfBirth}
              onChange={handleChange}
              className="w-full border rounded px-3 py-2"
              max={eighteenYearsAgo}
              required
            />
            <p className="text-sm text-gray-500">
              Player must be at least 18 years old.
            </p>
          </div>

          {/* Nationality */}
          <div>
            <label className="block mb-1 font-roboto font-medium">
              Nationality<span className="text-red-500 ml-1">*</span>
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

          {/* Address */}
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

          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
            {/* City */}
            <div className="relative">
              <label className="block mb-1 font-roboto font-medium">
                City<span className="text-red-500 ml-1">*</span>
              </label>
              <input
                name="city"
                type="text"
                value={formData.city}
                onChange={handleChange}
                className="w-full border rounded px-3 py-2"
                required
              />
              {suggestedCities.length > 0 && (
                <ul className="absolute z-10 w-full bg-white shadow-md max-h-48 overflow-y-auto rounded mt-1">
                  {suggestedCities.map((c) => (
                    <li
                      key={c.name}
                      onClick={() => handleCitySelect(c)}
                      className="p-2 hover:bg-gray-100 cursor-pointer"
                    >
                      {c.name} ({c.postalCode})
                    </li>
                  ))}
                </ul>
              )}
            </div>

            {/* Postal Code */}
            <div>
              <label className="block mb-1 font-roboto font-medium">
                Postal Code<span className="text-red-500 ml-1">*</span>
              </label>
              <input
                name="postalCode"
                type="text"
                value={formData.postalCode}
                onChange={handleChange}
                className="w-full border rounded px-3 py-2"
                required
              />
            </div>

            {/* Contact Number */}
            <div>
              <label className="block mb-1 font-roboto font-medium">
                Contact Number<span className="text-red-500 ml-1">*</span>
              </label>
              <input
                name="contactNumber"
                type="text"
                value={formData.contactNumber}
                onChange={handleChange}
                className="w-full border rounded px-3 py-2"
                required
              />
            </div>
          </div>

          {/* License Serial Number */}
          <div>
            <label className="block mb-1 font-roboto font-medium">
              License Serial Number<span className="text-red-500 ml-1">*</span>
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
              License Card Image<span className="text-red-500 ml-1">*</span>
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
              onChange={(e) => {
                const ev = {
                  target: { name: "licenseCardImage", files: e.target.files },
                };
                handleFileChange(ev);
              }}
              ref={licenseInputRef}
              className="hidden"
            />
          </div>

          {/* Medical Issue & Due */}
          <div>
            <label className="block mb-1 font-roboto font-medium">
              Medical Issue Date<span className="text-red-500 ml-1">*</span>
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

          <div>
            <label className="block mb-1 font-roboto font-medium">
              Medical Due Date<span className="text-red-500 ml-1">*</span>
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
              Medical Report Image<span className="text-red-500 ml-1">*</span>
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
              onChange={(e) => {
                const ev = {
                  target: { name: "medicalReportImage", files: e.target.files },
                };
                handleFileChange(ev);
              }}
              ref={medicalInputRef}
              className="hidden"
            />
          </div>

          {/* Team */}
          <div>
            <label className="block mb-1 font-roboto font-medium">
              Team<span className="text-red-500 ml-1">*</span>
            </label>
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

          {/* Sponsors, Race Category, Achievements, Championship */}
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

          <div>
            <label className="block mb-1 font-roboto font-medium">
              Race Category<span className="text-red-500 ml-1">*</span>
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
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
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

            <div className="flex items-center gap-3 mb-3">
              <button
                type="button"
                onClick={startAddPhoto}
                disabled={loadingPhotoOp}
                className="flex font-bebas cursor-pointer tracking-widest items-center gap-2 px-3 py-1 bg-green-600 hover:bg-green-700 text-white rounded"
                title="Add Photo"
              >
                <FiPlus /> Add New Photo
              </button>
            </div>

            <div className="flex flex-wrap gap-3 mb-2">
              {highlightPhotos && highlightPhotos.length > 0 ? (
                highlightPhotos.map((photo, idx) => (
                  <div key={idx} className="relative inline-block">
                    <img
                      src={photo}
                      alt={`Highlight ${idx + 1}`}
                      className="w-24 h-24 object-cover rounded border cursor-pointer"
                      onClick={() => openPreview(photo)}
                    />
                    <div className="absolute top-1 right-1 flex space-x-1">
                      <button
                        type="button"
                        onClick={() => startEditPhoto(idx)}
                        disabled={loadingPhotoOp}
                        title="Edit photo"
                        className="bg-white/90 text-gray-700 p-1 rounded shadow"
                      >
                        <FiEdit />
                      </button>
                      <button
                        type="button"
                        onClick={() => openDeleteModal("photo", idx)}
                        disabled={loadingPhotoOp}
                        title="Delete photo"
                        className="bg-white/90 text-red-600 p-1 rounded shadow"
                      >
                        <FiTrash2 />
                      </button>
                    </div>
                  </div>
                ))
              ) : (
                <p className="text-gray-500">No highlight photos uploaded</p>
              )}
            </div>

            {/* Hidden single photo input  */}
            <input
              type="file"
              accept="image/*"
              ref={singlePhotoInputRef}
              onChange={(e) => {
                const ev = { target: { files: e.target.files } };
                onSinglePhotoSelected(ev);
              }}
              className="hidden"
            />
          </div>

          {/* Highlight Videos */}
          <div>
            <label className="block mb-1 font-roboto font-medium">
              Highlight Videos
            </label>

            <div className="flex flex-col sm:flex-row gap-2 items-stretch mb-3">
              <input
                type="text"
                placeholder="YouTube URL (watch, short, or embed)"
                value={newVideoValue}
                onChange={(e) => setNewVideoValue(e.target.value)}
                className="flex-1 border rounded px-3 py-2"
              />
              <button
                type="button"
                onClick={addVideo}
                disabled={loadingVideoOp}
                className="px-3 font-bebas tracking-widest py-2 bg-green-600 hover:bg-green-700 text-white rounded mt-2 sm:mt-0 sm:w-auto cursor-pointer"
              >
                {loadingVideoOp ? "Saving..." : "Add The Video"}
              </button>
            </div>

            <div className="flex flex-wrap gap-3 mb-2">
              {highlightVideos && highlightVideos.length > 0 ? (
                highlightVideos.map((url, idx) => {
                  const idMatch = url.match(
                    /(?:\/embed\/|v=|youtu\.be\/)([A-Za-z0-9_-]{11})/
                  );
                  const vidId = idMatch ? idMatch[1] : null;
                  const thumb = vidId
                    ? `https://img.youtube.com/vi/${vidId}/mqdefault.jpg`
                    : null;

                  return (
                    <div key={idx} className="relative inline-block">
                      {editingVideoIndex === idx ? (
                        <div className="w-48 p-2 bg-white border rounded">
                          <input
                            value={editingVideoValue}
                            onChange={(e) =>
                              setEditingVideoValue(e.target.value)
                            }
                            className="w-full border rounded px-2 py-1 mb-2"
                            placeholder="YouTube embed/watch URL"
                          />
                          <div className="flex gap-2">
                            <button
                              type="button"
                              onClick={saveEditVideo}
                              disabled={loadingVideoOp}
                              className="flex-1 cursor-pointer px-2 py-1 bg-blue-600 text-white rounded flex items-center justify-center gap-2"
                              aria-label="Save video"
                            >
                              <FiCheck />
                            </button>

                            <button
                              type="button"
                              onClick={cancelEditVideo}
                              className="flex-1 cursor-pointer px-2 py-1 bg-red-500 text-white rounded flex items-center justify-center gap-2"
                              aria-label="Cancel edit"
                            >
                              <FiX />
                            </button>
                          </div>
                        </div>
                      ) : thumb ? (
                        <>
                          <img
                            src={thumb}
                            className="w-24 h-24 object-cover rounded border cursor-pointer"
                            onClick={() => openVideoPreview(url)}
                          />
                          <div className="absolute top-1 right-1 flex space-x-1">
                            <button
                              type="button"
                              onClick={() => startEditVideo(idx)}
                              disabled={loadingVideoOp}
                              title="Edit video"
                              className="bg-white/90 text-gray-700 p-1 rounded shadow"
                            >
                              <FiEdit />
                            </button>
                            <button
                              type="button"
                              onClick={() => openDeleteModal("video", idx)}
                              disabled={loadingVideoOp}
                              title="Delete video"
                              className="bg-white/90 text-red-600 p-1 rounded shadow"
                            >
                              <FiTrash2 />
                            </button>
                          </div>
                        </>
                      ) : (
                        <div className="w-24 h-24 bg-gray-200 flex items-center justify-center text-xs text-gray-600 rounded border">
                          Invalid URL
                          <div className="mt-1 flex gap-1">
                            <button
                              type="button"
                              onClick={() => startEditVideo(idx)}
                              className="text-xs text-blue-600 underline"
                            >
                              Edit
                            </button>
                            <button
                              type="button"
                              onClick={() => openDeleteModal("video", idx)}
                              className="text-xs text-red-600 underline"
                            >
                              Delete
                            </button>
                          </div>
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

          {/* Submit button */}
          <div>
            <SubmitButton type="submit" disabled={loadingSubmit}>
              {loadingSubmit ? "Submitting..." : "Update Player"}
            </SubmitButton>
          </div>
        </form>
      </div>
    </>
  );
};

export default PlayerDetails;
