import React, { useState, useEffect } from "react";
import { useNavigate, Link } from "react-router-dom";
import api from "../../../util/api";
import { toast } from "react-toastify";
import SubmitButton from "../../../components/common/SubmitButton";

const AddNewTeam = () => {
  const navigate = useNavigate();
  const [loading, setLoading] = useState(false);

  // available players for driver/rider dropdown
  const [players, setPlayers] = useState([]);
  const [selectedDriver, setSelectedDriver] = useState("");

  // available race categories
  const [raceCategoriesFromDb, setRaceCategoriesFromDb] = useState([]);

  const [formData, setFormData] = useState({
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
  });

  const [memberInput, setMemberInput] = useState("");

  // files / previews
  const [bannerFile, setBannerFile] = useState(null);
  const [logoFile, setLogoFile] = useState(null);
  const [bannerPreview, setBannerPreview] = useState(null);
  const [logoPreview, setLogoPreview] = useState(null);

  useEffect(() => {
    const fetchData = async () => {
      try {
        const res = await api.get("/player/fetch");
        const playersArr = res.data.data || [];
        setPlayers(playersArr);

        // Split comma separated race categories
        const setRC = new Set();
        playersArr.forEach((p) => {
          if (!p.raceCategory) return;

          p.raceCategory
            .split(",")
            .map((c) => c.trim())
            .filter(Boolean)
            .forEach((c) => setRC.add(c));
        });
        setRaceCategoriesFromDb(Array.from(setRC));
      } catch (err) {
        toast.error("Failed to fetch players");
      }
    };
    fetchData();
  }, []);

  const allowAlnumOnly = (value) => value.replace(/[^a-zA-Z0-9\s]/g, "");

  const allowOtherMember = (value) => value.replace(/[^a-zA-Z0-9()\s]/g, "");

  const handleChange = (e) => {
    const { name, value, type } = e.target;

    if (name === "teamName") {
      setFormData((p) => ({ ...p, [name]: allowAlnumOnly(value) }));
      return;
    }

    if (type === "number") {
      setFormData((p) => ({ ...p, [name]: Number(value) }));
    } else {
      setFormData((p) => ({ ...p, [name]: value }));
    }
  };

  const addDriver = () => {
    if (selectedDriver && !formData.driversRiders.includes(selectedDriver)) {
      setFormData((p) => ({
        ...p,
        driversRiders: [...p.driversRiders, selectedDriver],
      }));
    }
    setSelectedDriver("");
  };

  const addOtherMember = () => {
    const trimmed = memberInput.trim();
    if (
      trimmed &&
      !formData.otherMembers.some(
        (m) => m.toLowerCase() === trimmed.toLowerCase()
      )
    ) {
      setFormData((p) => ({
        ...p,
        otherMembers: [...p.otherMembers, trimmed],
      }));
    }
    setMemberInput("");
  };

  const removeDriver = (i) =>
    setFormData((p) => ({
      ...p,
      driversRiders: p.driversRiders.filter((_, idx) => idx !== i),
    }));

  const removeMember = (i) =>
    setFormData((p) => ({
      ...p,
      otherMembers: p.otherMembers.filter((_, idx) => idx !== i),
    }));

  // files
  const handleBannerFile = (e) => {
    const file = e.target.files?.[0];
    if (file) {
      setBannerFile(file);
      setBannerPreview(URL.createObjectURL(file));
    }
  };
  const handleLogoFile = (e) => {
    const file = e.target.files?.[0];
    if (file) {
      setLogoFile(file);
      setLogoPreview(URL.createObjectURL(file));
    }
  };

  useEffect(() => {
    return () => {
      if (bannerPreview) URL.revokeObjectURL(bannerPreview);
      if (logoPreview) URL.revokeObjectURL(logoPreview);
    };
  }, [bannerPreview, logoPreview]);

  const handleSubmit = async (e) => {
    e.preventDefault();
    setLoading(true);

    if (!formData.teamName.trim()) {
      toast.error("Team name is required");
      setLoading(false);
      return;
    }
    if (!formData.raceCategories.length) {
      toast.error("Select at least one race category");
      setLoading(false);
      return;
    }

    try {
      const fd = new FormData();
      fd.append("teamName", formData.teamName);
      if (bannerFile) fd.append("bannerPoster", bannerFile);
      if (logoFile) fd.append("teamLogo", logoFile);

      fd.append("raceCategories", formData.raceCategories.join(","));
      fd.append(
        "sponsors",
        JSON.stringify(
          formData.sponsors
            .split(",")
            .map((s) => s.trim())
            .filter(Boolean)
        )
      );
      fd.append(
        "bestAchievements",
        JSON.stringify(
          formData.bestAchievements
            .split(",")
            .map((s) => s.trim())
            .filter(Boolean)
        )
      );
      fd.append("driversRiders", formData.driversRiders.join(","));
      fd.append("otherMembers", formData.otherMembers.join(","));
      fd.append(
        "numberOfRaceParticipated",
        String(formData.numberOfRaceParticipated || 0)
      );
      fd.append("numberOfTrofie", String(formData.numberOfTrofie || 0));
      fd.append(
        "numberOfFirstPlaces",
        String(formData.numberOfFirstPlaces || 0)
      );
      fd.append(
        "totalWinningPrizeAmount",
        String(formData.totalWinningPrizeAmount || 0)
      );

      await api.post("/team/add", fd);
      toast.success("Team added successfully");
      navigate("/admin/participants-management");
    } catch (err) {
      toast.error(err?.response?.data?.message || "Failed to add team.");
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="p-6 max-w-4xl mx-auto bg-white shadow-md rounded-lg">
      <h2 className="text-3xl font-bebas mb-6 text-center">Add New Team</h2>

      <form onSubmit={handleSubmit} className="space-y-5">
        {/* Banner Poster */}
        <div>
          <label className="block font-roboto font-medium mb-1">
            Banner Poster *
          </label>
          <input type="file" accept="image/*" onChange={handleBannerFile} />
          {bannerPreview && (
            <img
              src={bannerPreview}
              className="mt-2 w-full max-h-48 object-cover rounded"
              alt="banner"
            />
          )}
        </div>

        {/* Team Logo */}
        <div>
          <label className="block font-roboto font-medium mb-1">
            Team Logo *
          </label>
          <input type="file" accept="image/*" onChange={handleLogoFile} />
          {logoPreview && (
            <img
              src={logoPreview}
              className="mt-2 h-24 object-contain rounded"
              alt="logo"
            />
          )}
        </div>

        {/* Team Name */}
        <div>
          <label className="block font-roboto font-medium">
            Team Name<span className="text-red-500 ml-1">*</span>
          </label>
          <input
            type="text"
            value={formData.teamName}
            onChange={(e) =>
              setFormData((p) => ({
                ...p,
                teamName: allowAlnumOnly(e.target.value),
              }))
            }
            required
            className="w-full border p-2 rounded"
          />
        </div>

        {/* Race Category */}
        <div>
          <label className="block font-roboto font-medium">
            Race Categories<span className="text-red-500 ml-1">*</span>
          </label>
          <select
            multiple
            value={formData.raceCategories}
            onChange={(e) => {
              const options = Array.from(e.target.selectedOptions);
              const values = options.map((o) => o.value);
              setFormData((p) => ({ ...p, raceCategories: values }));
            }}
            className="w-full border p-2 rounded"
            required
          >
            {raceCategoriesFromDb.map((rc) => (
              <option key={rc} value={rc}>
                {rc}
              </option>
            ))}
          </select>
          <p className="text-xs text-gray-500 mt-1">
            (Hold CTRL / CMD to select multiple)
          </p>
        </div>

        {/* Sponsors */}
        <div>
          <label className="block font-roboto font-medium">
            Sponsors (comma separated)
          </label>
          <input
            type="text"
            name="sponsors"
            value={formData.sponsors}
            onChange={handleChange}
            placeholder="eg: RedBull, Ferrari, Top Gear"
            className="w-full border p-2 rounded"
          />
        </div>

        {/* Best Achievements */}
        <div>
          <label className="block font-roboto font-medium">
            Best Achievements (comma separated)
          </label>
          <input
            type="text"
            name="bestAchievements"
            value={formData.bestAchievements}
            onChange={handleChange}
            placeholder="eg: 1st place, National Championship 2023"
            className="w-full border p-2 rounded"
          />
        </div>

        {/* Drivers */}
        <div>
          <label className="block font-roboto font-medium mb-1">
            Drivers / Riders
          </label>

          <div className="flex gap-2 mb-2">
            <select
              value={selectedDriver}
              onChange={(e) => setSelectedDriver(e.target.value)}
              className="flex-1 border p-2 rounded"
            >
              <option value="">-- Select Player --</option>
              {players.map((p) => (
                <option key={p._id} value={p.name}>
                  {p.name}
                </option>
              ))}
            </select>
            <button
              type="button"
              onClick={addDriver}
              className="px-4 font-bebas tracking-widest py-2 bg-green-600 hover:bg-green-700 text-white rounded"
            >
              Assign
            </button>
          </div>

          <div className="text-sm mb-2">
            <Link to="/admin/add-player" className="text-blue-600 underline">
              + Add New Driver
            </Link>
          </div>

          <div className="flex flex-wrap gap-2">
            {formData.driversRiders.map((d, i) => (
              <span
                key={i}
                className="flex items-center gap-2 bg-gray-100 px-3 py-1 rounded-full text-sm"
              >
                <span>{d}</span>
                <button
                  onClick={() => removeDriver(i)}
                  className="w-6 h-6 flex items-center justify-center rounded-full bg-red-500 text-white text-xs"
                  type="button"
                >
                  ×
                </button>
              </span>
            ))}
          </div>
        </div>

        {/* Other Members */}
        <div>
          <label className="block font-roboto font-medium mb-1">
            Other Members
          </label>
          <div className="flex gap-2">
            <input
              type="text"
              placeholder="e.g. John Doe (Mechanic)"
              value={memberInput}
              onChange={(e) => setMemberInput(allowOtherMember(e.target.value))}
              onKeyDown={(e) => {
                if (e.key === "Enter") {
                  e.preventDefault();
                  addOtherMember();
                }
              }}
              className="flex-1 border p-2 rounded"
            />
            <button
              type="button"
              onClick={addOtherMember}
              className="px-6.5 font-bebas tracking-widest py-2 bg-green-600 hover:bg-green-700 text-white rounded"
            >
              Add
            </button>
          </div>
          <div className="flex flex-wrap gap-2 mt-2">
            {formData.otherMembers.map((m, i) => (
              <span
                key={i}
                className="flex items-center gap-2 bg-gray-100 px-3 py-1 rounded-full text-sm"
              >
                <span>{m}</span>
                <button
                  onClick={() => removeMember(i)}
                  className="w-6 h-6 flex items-center justify-center rounded-full bg-red-500 text-white text-xs"
                  type="button"
                >
                  ×
                </button>
              </span>
            ))}
          </div>
        </div>

        {/* Stats */}
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
          <div>
            <label className="block font-roboto font-medium">
              Races Participated
            </label>
            <input
              type="number"
              value={formData.numberOfRaceParticipated}
              onChange={(e) =>
                setFormData((p) => ({
                  ...p,
                  numberOfRaceParticipated: Number(e.target.value),
                }))
              }
              className="w-full border p-2 rounded"
            />
          </div>
          <div>
            <label className="block font-roboto font-medium">Trophies</label>
            <input
              type="number"
              value={formData.numberOfTrofie}
              onChange={(e) =>
                setFormData((p) => ({
                  ...p,
                  numberOfTrofie: Number(e.target.value),
                }))
              }
              className="w-full border p-2 rounded"
            />
          </div>
          <div>
            <label className="block font-roboto font-medium">
              First Places
            </label>
            <input
              type="number"
              value={formData.numberOfFirstPlaces}
              onChange={(e) =>
                setFormData((p) => ({
                  ...p,
                  numberOfFirstPlaces: Number(e.target.value),
                }))
              }
              className="w-full border p-2 rounded"
            />
          </div>
          <div>
            <label className="block font-roboto font-medium">Total Prize</label>
            <input
              type="number"
              value={formData.totalWinningPrizeAmount}
              onChange={(e) =>
                setFormData((p) => ({
                  ...p,
                  totalWinningPrizeAmount: Number(e.target.value),
                }))
              }
              className="w-full border p-2 rounded"
            />
          </div>
        </div>

        <SubmitButton
          type="submit"
          disabled={loading}
          className="block mt-4 w-full bg-blue-600 text-white py-2 rounded hover:bg-blue-700 disabled:opacity-60"
        >
          {loading ? "Submitting..." : "Add Team"}
        </SubmitButton>
      </form>
    </div>
  );
};

export default AddNewTeam;
