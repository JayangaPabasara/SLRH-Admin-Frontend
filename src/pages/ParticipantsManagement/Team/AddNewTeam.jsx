import React, { useState, useEffect } from "react";
import { useNavigate } from "react-router-dom";
import api from "../../../util/api";
import { toast } from "react-toastify";

const AddNewTeam = () => {
  const navigate = useNavigate();
  const [loading, setLoading] = useState(false);

  // form fields
  const [formData, setFormData] = useState({
    bannerPoster: "",
    teamLogo: "",
    teamName: "",
    raceCategories: [],
    bestAchievements: [],
    sponsors: [],
    driversRiders: [],
    otherMembers: [],
    numberOfRaceParticipated: 0,
    numberOfTrofie: 0,
    numberOfFirstPlaces: 0,
    totalWinningPrizeAmount: 0,
    teamHighlightPhotos: [],
    teamHighlightVideos: [],
  });

  // individual inputs for drivers & other members
  const [driverInput, setDriverInput] = useState("");
  const [memberInput, setMemberInput] = useState("");

  // files for upload
  const [bannerFile, setBannerFile] = useState(null);
  const [logoFile, setLogoFile] = useState(null);

  // previews
  const [bannerPreview, setBannerPreview] = useState(null);
  const [logoPreview, setLogoPreview] = useState(null);

  // handle normal text inputs (strings & numbers)
  const handleChange = (e) => {
    const { name, value, type } = e.target;
    if (type === "number") {
      setFormData((p) => ({ ...p, [name]: value === "" ? "" : Number(value) }));
    } else {
      setFormData((p) => ({ ...p, [name]: value }));
    }
  };

  // handle inputs that map to arrays via comma-separated text
  const handleArrayChange = (name, rawValue) => {
    const arr = rawValue
      .split(",")
      .map((s) => s.trim())
      .filter(Boolean);
    setFormData((p) => ({ ...p, [name]: arr }));
  };

  // Add driver (from single input) to driversRiders array
  const addDriver = () => {
    const trimmed = driverInput.trim();
    if (!trimmed) return;
    setFormData((p) => {
      if (p.driversRiders.includes(trimmed)) return p;
      return { ...p, driversRiders: [...p.driversRiders, trimmed] };
    });
    setDriverInput("");
  };

  // Remove driver by index
  const removeDriver = (index) => {
    setFormData((p) => ({
      ...p,
      driversRiders: p.driversRiders.filter((_, i) => i !== index),
    }));
  };

  // Add other member
  const addMember = () => {
    const trimmed = memberInput.trim();
    if (!trimmed) return;
    setFormData((p) => {
      if (p.otherMembers.includes(trimmed)) return p;
      return { ...p, otherMembers: [...p.otherMembers, trimmed] };
    });
    setMemberInput("");
  };

  // Remove other member
  const removeMember = (index) => {
    setFormData((p) => ({
      ...p,
      otherMembers: p.otherMembers.filter((_, i) => i !== index),
    }));
  };

  // handle Enter key for driver/member inputs
  const handleDriverKeyDown = (e) => {
    if (e.key === "Enter") {
      e.preventDefault();
      addDriver();
    }
  };
  const handleMemberKeyDown = (e) => {
    if (e.key === "Enter") {
      e.preventDefault();
      addMember();
    }
  };

  // file change handlers
  const handleBannerFile = (e) => {
    const file = e.target.files?.[0] || null;
    setBannerFile(file);
    if (file) {
      setBannerPreview(URL.createObjectURL(file));
      setFormData((p) => ({ ...p, bannerPoster: "" }));
    } else {
      setBannerPreview(null);
      setFormData((p) => ({ ...p, bannerPoster: "" }));
    }
  };

  const handleLogoFile = (e) => {
    const file = e.target.files?.[0] || null;
    setLogoFile(file);
    if (file) {
      setLogoPreview(URL.createObjectURL(file));
      setFormData((p) => ({ ...p, teamLogo: "" }));
    } else {
      setLogoPreview(null);
      setFormData((p) => ({ ...p, teamLogo: "" }));
    }
  };

  // cleanup object URLs
  useEffect(() => {
    return () => {
      if (bannerPreview) URL.revokeObjectURL(bannerPreview);
      if (logoPreview) URL.revokeObjectURL(logoPreview);
    };
  }, [bannerPreview, logoPreview]);

  // submit as multipart/form-data
  const handleSubmit = async (e) => {
    e.preventDefault();
    setLoading(true);

    try {
      if (!formData.teamName || !formData.teamName.toString().trim()) {
        toast.error("Team name is required.");
        setLoading(false);
        return;
      }
      if (!formData.raceCategories || !formData.raceCategories.length) {
        toast.error("At least one race category is required.");
        setLoading(false);
        return;
      }

      const payload = new FormData();

      if (bannerFile) {
        payload.append("bannerPoster", bannerFile);
      } else if (formData.bannerPoster) {
        payload.append("bannerPoster", formData.bannerPoster);
      }

      if (logoFile) {
        payload.append("teamLogo", logoFile);
      } else if (formData.teamLogo) {
        payload.append("teamLogo", formData.teamLogo);
      }

      // Append simple fields
      payload.append("teamName", formData.teamName.toString().trim());

      // Append arrays as comma-separated strings
      const appendArrayField = (key, arr) => {
        if (!arr) return;
        if (Array.isArray(arr)) payload.append(key, arr.join(","));
        else if (typeof arr === "string") payload.append(key, arr);
      };

      appendArrayField("raceCategories", formData.raceCategories);
      appendArrayField("bestAchievements", formData.bestAchievements);
      appendArrayField("sponsors", formData.sponsors);
      appendArrayField("driversRiders", formData.driversRiders);
      appendArrayField("otherMembers", formData.otherMembers);
      appendArrayField("teamHighlightPhotos", formData.teamHighlightPhotos);
      appendArrayField("teamHighlightVideos", formData.teamHighlightVideos);

      // numeric fields - send as string; backend converts to Number
      payload.append(
        "numberOfRaceParticipated",
        String(formData.numberOfRaceParticipated || 0)
      );
      payload.append("numberOfTrofie", String(formData.numberOfTrofie || 0));
      payload.append(
        "numberOfFirstPlaces",
        String(formData.numberOfFirstPlaces || 0)
      );
      payload.append(
        "totalWinningPrizeAmount",
        String(formData.totalWinningPrizeAmount || 0)
      );

      // send request
      const res = await api.post("/team/add", payload);

      toast.success(res.data?.message || "Team added successfully!");
      navigate("/admin/participants-management");
    } catch (err) {
      console.error("Add team error:", err);
      const msg =
        err?.response?.data?.message ||
        err?.response?.data?.error ||
        err.message ||
        "Failed to add team";
      toast.error(msg);
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="p-6 max-w-4xl mx-auto bg-white shadow-md rounded-lg">
      <h2 className="text-2xl font-bold mb-6">Add New Team</h2>

      <form onSubmit={handleSubmit} className="space-y-4">
        {/* Banner file */}
        <div>
          <label className="block font-medium mb-1">
            Banner Poster (file upload)
          </label>
          <input type="file" accept="image/*" onChange={handleBannerFile} />
          {bannerPreview ? (
            <img
              src={bannerPreview}
              alt="banner preview"
              className="mt-2 w-full max-h-48 object-cover rounded"
            />
          ) : (
            <div className="mt-2">
              <label className="block font-medium">Or paste Banner URL</label>
              <input
                type="text"
                name="bannerPoster"
                value={formData.bannerPoster}
                onChange={handleChange}
                className="w-full border p-2 rounded"
              />
            </div>
          )}
        </div>

        {/* Logo file */}
        <div>
          <label className="block font-medium mb-1">
            Team Logo (file upload)
          </label>
          <input type="file" accept="image/*" onChange={handleLogoFile} />
          {logoPreview ? (
            <img
              src={logoPreview}
              alt="logo preview"
              className="mt-2 h-24 object-contain rounded"
            />
          ) : (
            <div className="mt-2">
              <label className="block font-medium">Or paste Logo URL</label>
              <input
                type="text"
                name="teamLogo"
                value={formData.teamLogo}
                onChange={handleChange}
                className="w-full border p-2 rounded"
              />
            </div>
          )}
        </div>

        {/* Team Name */}
        <div>
          <label className="block font-medium">Team Name *</label>
          <input
            type="text"
            name="teamName"
            value={formData.teamName}
            onChange={handleChange}
            required
            className="w-full border p-2 rounded"
          />
        </div>

        {/* Race Categories */}
        <div>
          <label className="block font-medium">
            Race Categories (comma separated) *
          </label>
          <input
            type="text"
            value={formData.raceCategories.join(", ")}
            onChange={(e) =>
              handleArrayChange("raceCategories", e.target.value)
            }
            required
            className="w-full border p-2 rounded"
          />
        </div>

        {/* Sponsors */}
        <div>
          <label className="block font-medium">
            Sponsors (comma separated) *
          </label>
          <input
            type="text"
            value={formData.sponsors.join(", ")}
            onChange={(e) => handleArrayChange("sponsors", e.target.value)}
            required
            className="w-full border p-2 rounded"
          />
        </div>

        {/* Best achievements (optional) */}
        <div>
          <label className="block font-medium">
            Best Achievements (comma separated)
          </label>
          <input
            type="text"
            value={formData.bestAchievements.join(", ")}
            onChange={(e) =>
              handleArrayChange("bestAchievements", e.target.value)
            }
            className="w-full border p-2 rounded"
          />
        </div>

        {/* Drivers/Riders - add one by one */}
        <div>
          <label className="block font-medium mb-2">Drivers / Riders</label>

          <div className="flex gap-2 items-center">
            <input
              type="text"
              placeholder="Enter driver/rider name"
              value={driverInput}
              onChange={(e) => setDriverInput(e.target.value)}
              onKeyDown={handleDriverKeyDown}
              className="flex-1 border p-2 rounded"
            />
            <button
              type="button"
              onClick={addDriver}
              className="bg-green-600 hover:bg-green-700 text-white px-3 py-2 rounded"
            >
              Add
            </button>
          </div>

          <div className="mt-2 flex flex-wrap gap-2">
            {formData.driversRiders.map((d, i) => (
              <span
                key={i}
                className="flex items-center gap-2 bg-gray-100 px-3 py-1 rounded-full text-sm"
              >
                <span>{d}</span>
                <button
                  type="button"
                  onClick={() => removeDriver(i)}
                  className="w-6 h-6 flex items-center justify-center rounded-full bg-red-500 text-white text-xs"
                  aria-label={`Remove ${d}`}
                >
                  ×
                </button>
              </span>
            ))}
          </div>
        </div>

        {/* Other Members - add one by one */}
        <div>
          <label className="block font-medium mb-2">Other Members</label>

          <div className="flex gap-2 items-center">
            <input
              type="text"
              placeholder="Enter member name"
              value={memberInput}
              onChange={(e) => setMemberInput(e.target.value)}
              onKeyDown={handleMemberKeyDown}
              className="flex-1 border p-2 rounded"
            />
            <button
              type="button"
              onClick={addMember}
              className="bg-green-600 hover:bg-green-700 text-white px-3 py-2 rounded"
            >
              Add
            </button>
          </div>

          <div className="mt-2 flex flex-wrap gap-2">
            {formData.otherMembers.map((m, i) => (
              <span
                key={i}
                className="flex items-center gap-2 bg-gray-100 px-3 py-1 rounded-full text-sm"
              >
                <span>{m}</span>
                <button
                  type="button"
                  onClick={() => removeMember(i)}
                  className="w-6 h-6 flex items-center justify-center rounded-full bg-red-500 text-white text-xs"
                  aria-label={`Remove ${m}`}
                >
                  ×
                </button>
              </span>
            ))}
          </div>
        </div>

        {/* Numbers */}
        <div className="grid grid-cols-2 gap-4">
          <div>
            <label className="block font-medium">
              Number of Races Participated
            </label>
            <input
              type="number"
              name="numberOfRaceParticipated"
              value={formData.numberOfRaceParticipated}
              onChange={handleChange}
              className="w-full border p-2 rounded"
            />
          </div>
          <div>
            <label className="block font-medium">Number of Trophies</label>
            <input
              type="number"
              name="numberOfTrofie"
              value={formData.numberOfTrofie}
              onChange={handleChange}
              className="w-full border p-2 rounded"
            />
          </div>
          <div>
            <label className="block font-medium">Number of First Places</label>
            <input
              type="number"
              name="numberOfFirstPlaces"
              value={formData.numberOfFirstPlaces}
              onChange={handleChange}
              className="w-full border p-2 rounded"
            />
          </div>
          <div>
            <label className="block font-medium">
              Total Winning Prize Amount
            </label>
            <input
              type="number"
              name="totalWinningPrizeAmount"
              value={formData.totalWinningPrizeAmount}
              onChange={handleChange}
              className="w-full border p-2 rounded"
            />
          </div>
        </div>

        {/* Highlight Photos & Videos (comma-separated URLs) */}
        {/* <div>
          <label className="block font-medium">Team Highlight Photos (comma separated URLs)</label>
          <input
            type="text"
            value={formData.teamHighlightPhotos.join(", ")}
            onChange={(e) => handleArrayChange("teamHighlightPhotos", e.target.value)}
            className="w-full border p-2 rounded"
          />
        </div>

        <div>
          <label className="block font-medium">Team Highlight Videos (comma separated URLs)</label>
          <input
            type="text"
            value={formData.teamHighlightVideos.join(", ")}
            onChange={(e) => handleArrayChange("teamHighlightVideos", e.target.value)}
            className="w-full border p-2 rounded"
          />
        </div> */}

        <div className="pt-4">
          <button
            type="submit"
            disabled={loading}
            className="bg-blue-600 hover:bg-blue-700 text-white px-4 py-2 rounded disabled:opacity-50"
          >
            {loading ? "Saving..." : "Add Team"}
          </button>
        </div>
      </form>
    </div>
  );
};

export default AddNewTeam;
