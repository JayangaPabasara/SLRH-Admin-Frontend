import React, { useEffect, useState } from "react";
import { toast } from "react-toastify";
import { useNavigate } from "react-router-dom";
import api from "../../../util/api.js";
import SubmitButton from "../../../components/common/SubmitButton.jsx";

const AddNewRace = () => {
  const navigate = useNavigate();

  const lettersNumbersRegex = /^[a-zA-Z0-9\s]+$/;

  // Define required fields array
  const requiredFields = [
    "name",
    "category",
    "season",
    "description",
    "trackName",
    "location",
    "lapDistance",
    "lapCount",
    "date",
    "startTime",
    "duration",
    "raceDirectorName",
  ];

  const [formData, setFormData] = useState({
    name: "",
    category: "",
    season: "",
    description: "",
    trackName: "",
    location: "",
    lapDistance: "",
    lapCount: "",
    date: "",
    startTime: "",
    duration: "",
    raceDirectorName: "",
    medicalTeam: [],
    participants: [],
    weatherCondition: "",
    temperature: "",
    trackStatus: "",
    prizes: {
      firstPlace: "",
      secondPlace: "",
      thirdPlace: "",
      otherPrizes: "",
    },
    isChampionship: false,
    banner: "",

    liveCoverage: {
      liveRaceLink: "",
      streamStatus: "Offline",
      scheduledDateTime: "",
      platform: "",
      privacy: "Public",
      chatEmbed: false,
    },
  });

  // file state for banner
  const [bannerFile, setBannerFile] = useState(null);
  const [bannerPreview, setBannerPreview] = useState("");

  // current input rows
  const [medicalMember, setMedicalMember] = useState({ name: "", role: "" });
  const [participantRow, setParticipantRow] = useState({
    playerId: "",
    playerName: "",
    startingPosition: "",
    team: "",
    teamName: "",
  });

  // lists from DB
  const [teams, setTeams] = useState([]);
  const [players, setPlayers] = useState([]);
  const [loadingData, setLoadingData] = useState(true);
  const [submitting, setSubmitting] = useState(false);

  useEffect(() => {
    let mounted = true;
    const fetchLists = async () => {
      try {
        setLoadingData(true);
        const [tRes, pRes] = await Promise.all([
          api.get("/team/fetch"),
          api.get("/player/fetch"),
        ]);
        if (!mounted) return;
        setTeams(
          Array.isArray(tRes.data?.data) ? tRes.data.data : tRes.data || []
        );
        setPlayers(
          Array.isArray(pRes.data?.data) ? pRes.data.data : pRes.data || []
        );
      } catch (err) {
        console.error("Failed to load teams/players", err);
        toast.error("Failed to load teams or players. Check server.");
      } finally {
        if (mounted) setLoadingData(false);
      }
    };
    fetchLists();
    return () => {
      mounted = false;
      if (bannerPreview) URL.revokeObjectURL(bannerPreview);
    };
  }, []);

  const isFutureDate = (dateStr) => {
    const today = new Date();
    today.setHours(0, 0, 0, 0);
    const inputDate = new Date(dateStr);
    return inputDate >= today;
  };

  // generic form change handler
  const handleChange = (e) => {
    const { name, value, type, checked } = e.target;
    if (name.startsWith("prizes.")) {
      const prizeField = name.split(".")[1];
      setFormData((prev) => ({
        ...prev,
        prizes: { ...prev.prizes, [prizeField]: value },
      }));
      return;
    }
    setFormData((prev) => ({
      ...prev,
      [name]: type === "checkbox" ? checked : value,
    }));
  };

  // Live coverage change handler
  const handleLiveChange = (e) => {
    const { name, value, type, checked } = e.target;
    setFormData((prev) => ({
      ...prev,
      liveCoverage: {
        ...prev.liveCoverage,
        [name]: type === "checkbox" ? checked : value,
      },
    }));
  };

  // banner file change
  const handleBannerFileChange = (e) => {
    const file = e.target.files?.[0] || null;
    setBannerFile(file);
    if (file) {
      const url = URL.createObjectURL(file);
      setBannerPreview(url);
    } else {
      if (bannerPreview) URL.revokeObjectURL(bannerPreview);
      setBannerPreview("");
    }
    setFormData((prev) => ({ ...prev, banner: "" }));
  };

  // medical row handlers
  const handleMedicalChange = (e) => {
    const { name, value } = e.target;
    setMedicalMember((prev) => ({ ...prev, [name]: value }));
  };

  const addMedicalMember = () => {
    if (!medicalMember.name.trim() || !medicalMember.role.trim()) {
      toast.error("Please fill medical member name and role.");
      return;
    }
    setFormData((prev) => ({
      ...prev,
      medicalTeam: [...prev.medicalTeam, { ...medicalMember }],
    }));
    setMedicalMember({ name: "", role: "" });
  };

  const removeMedicalMember = (index) => {
    setFormData((prev) => {
      const arr = [...prev.medicalTeam];
      arr.splice(index, 1);
      return { ...prev, medicalTeam: arr };
    });
  };

  // participant handlers
  const handleParticipantChange = (e) => {
    const { name, value } = e.target;

    if (name === "playerId") {
      const selected = players.find((p) => String(p._id) === String(value));
      setParticipantRow((prev) => ({
        ...prev,
        playerId: value,
        playerName: selected ? selected.name : "",
      }));
    } else if (name === "team") {
      const selectedTeam = teams.find((t) => String(t._id) === String(value));
      setParticipantRow((prev) => ({
        ...prev,
        team: value,
        teamName: selectedTeam ? selectedTeam.teamName : "",
      }));
    } else {
      setParticipantRow((prev) => ({ ...prev, [name]: value }));
    }
  };

  const addParticipant = () => {
    if (!participantRow.playerId || !participantRow.playerName) {
      toast.error("Please select a player for the participant.");
      return;
    }
    if (!participantRow.startingPosition) {
      toast.error("Please provide starting position.");
      return;
    }

    const exists = formData.participants.some(
      (p) => String(p.playerId) === String(participantRow.playerId)
    );
    if (exists) {
      toast.error("This player is already added as a participant.");
      return;
    }

    const pItem = {
      playerId: participantRow.playerId,
      playerName: participantRow.playerName
        ? participantRow.playerName.trim()
        : "",
      startingPosition: Number(participantRow.startingPosition),
      team: participantRow.team ? participantRow.team : undefined,
      teamName: participantRow.teamName
        ? participantRow.teamName.trim()
        : undefined,
    };

    setFormData((prev) => ({
      ...prev,
      participants: [...prev.participants, pItem],
    }));

    // reset row (keep lists)
    setParticipantRow({
      playerId: "",
      playerName: "",
      startingPosition: "",
      team: "",
      teamName: "",
    });
  };

  const removeParticipant = (index) => {
    setFormData((prev) => {
      const arr = [...prev.participants];
      arr.splice(index, 1);
      return { ...prev, participants: arr };
    });
  };

  // submit as multipart/form-data
  const handleSubmit = async (e) => {
    e.preventDefault();

    // Basic validation - check required fields
    for (const field of requiredFields) {
      if (!formData[field] || !formData[field].toString().trim()) {
        toast.error(`Field "${field}" is required.`);
        return;
      }
    }

    // Check required prizes
    const requiredPrizes = ["firstPlace", "secondPlace", "thirdPlace"];
    for (const prize of requiredPrizes) {
      if (
        !formData.prizes[prize] ||
        !formData.prizes[prize].toString().trim()
      ) {
        toast.error(
          `${prize
            .replace(/([A-Z])/g, " $1")
            .replace(/^./, (str) => str.toUpperCase())} prize is required.`
        );
        return;
      }
    }

    // Check if at least one participant is added
    if (formData.participants.length === 0) {
      toast.error("At least one participant is required.");
      return;
    }

    if (
      formData.liveCoverage?.streamStatus === "Schedule" &&
      !formData.liveCoverage?.scheduledDateTime
    ) {
      toast.error("Please provide scheduled date & time for the stream.");
      return;
    }

    // Letters & numbers validation
    const lettersNumberFields = ["location", "duration", "raceDirectorName"];
    for (const field of lettersNumberFields) {
      if (formData[field] && !lettersNumbersRegex.test(formData[field])) {
        toast.error(`Field "${field}" can only contain letters and numbers.`);
        return;
      }
    }

    // Prizes validation
    for (const [key, value] of Object.entries(formData.prizes)) {
      if (value && !lettersNumbersRegex.test(value)) {
        toast.error(`Prize "${key}" can only contain letters and numbers.`);
        return;
      }
    }

    // Date validation
    if (!isFutureDate(formData.date)) {
      toast.error("Date cannot be in the past.");
      return;
    }

    // Participants validation
    const positions = new Set();
    for (const p of formData.participants) {
      if (!p.team) {
        toast.error(`Participant "${p.playerName}" must have a team selected.`);
        return;
      }
      if (positions.has(p.startingPosition)) {
        toast.error(
          `Starting position "${p.startingPosition}" is already taken.`
        );
        return;
      }
      positions.add(p.startingPosition);
    }

    setSubmitting(true);
    try {
      const fd = new FormData();

      // Append primitive/string fields
      const fields = [
        "name",
        "category",
        "season",
        "description",
        "trackName",
        "location",
        "date",
        "startTime",
        "duration",
        "raceDirectorName",
        "weatherCondition",
        "trackStatus",
      ];
      fields.forEach((k) => {
        if (formData[k] !== undefined && formData[k] !== null)
          fd.append(k, formData[k]);
      });

      // numbers
      fd.append("lapDistance", String(Number(formData.lapDistance || 0)));
      fd.append("lapCount", String(Number(formData.lapCount || 0)));
      fd.append(
        "temperature",
        formData.temperature !== "" && formData.temperature !== null
          ? String(Number(formData.temperature))
          : ""
      );

      // boolean
      fd.append("isChampionship", formData.isChampionship ? "true" : "false");

      fd.append("medicalTeam", JSON.stringify(formData.medicalTeam || []));
      fd.append("participants", JSON.stringify(formData.participants || []));
      fd.append("prizes", JSON.stringify(formData.prizes || {}));

      if (bannerFile) {
        fd.append("banner", bannerFile);
      } else if (formData.banner) {
        fd.append("banner", formData.banner);
      }

      fd.append("liveCoverage", JSON.stringify(formData.liveCoverage || {}));

      const res = await api.post("/race/add", fd, {
        headers: {},
      });

      toast.success(res.data?.message || "Race added");
      navigate("/admin/race-management");
    } catch (err) {
      console.error("Add race failed:", err);
      const msg = err?.response?.data?.message || "Error adding race";
      toast.error(msg);
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div className="max-w-3xl mx-auto p-6 bg-white rounded-lg shadow-md">
      <h2 className="text-3xl font-bebas mb-6 text-center">Add New Race</h2>

      <form onSubmit={handleSubmit} className="space-y-6">
        {/* Basic Info */}
        <div>
          <label className="block mb-1 font-medium">
            Race Name <span className="text-red-500">*</span>
          </label>
          <input
            name="name"
            value={formData.name}
            onChange={handleChange}
            className="w-full border rounded px-3 py-2"
            required
          />
        </div>

        <div>
          <label className="block mb-1 font-medium">
            Race Category <span className="text-red-500">*</span>
          </label>
          <input
            name="category"
            value={formData.category}
            onChange={handleChange}
            className="w-full border rounded px-3 py-2"
            required
          />
        </div>

        <div>
          <label className="block mb-1 font-medium">
            Season <span className="text-red-500">*</span>
          </label>
          <input
            name="season"
            value={formData.season}
            onChange={handleChange}
            className="w-full border rounded px-3 py-2"
            required
          />
        </div>

        <div>
          <label className="block mb-1 font-medium">
            Description <span className="text-red-500">*</span>
          </label>
          <textarea
            name="description"
            value={formData.description}
            onChange={handleChange}
            className="w-full border rounded px-3 py-2"
          />
        </div>

        {/* Venue */}
        <div>
          <label className="block mb-1 font-medium">
            Track Name <span className="text-red-500">*</span>
          </label>
          <input
            name="trackName"
            value={formData.trackName}
            onChange={handleChange}
            className="w-full border rounded px-3 py-2"
            required
          />
        </div>

        <div>
          <label className="block mb-1 font-medium">
            Location <span className="text-red-500">*</span>
          </label>
          <input
            name="location"
            value={formData.location}
            onChange={handleChange}
            className="w-full border rounded px-3 py-2"
            required
          />
        </div>

        <div className="grid grid-cols-2 gap-4">
          <div>
            <label className="block mb-1 font-medium">
              Lap Distance (km) <span className="text-red-500">*</span>
            </label>
            <input
              type="number"
              name="lapDistance"
              value={formData.lapDistance}
              onChange={handleChange}
              className="w-full border rounded px-3 py-2"
              required
              min="0"
              step="0.01"
            />
          </div>
          <div>
            <label className="block mb-1 font-medium">
              Lap Count <span className="text-red-500">*</span>
            </label>
            <input
              type="number"
              name="lapCount"
              value={formData.lapCount}
              onChange={handleChange}
              className="w-full border rounded px-3 py-2"
              required
              min="0"
            />
          </div>
        </div>

        {/* Timing */}
        <div className="grid grid-cols-3 gap-4">
          <div>
            <label className="block mb-1 font-medium">
              Date <span className="text-red-500">*</span>
            </label>
            <input
              type="date"
              name="date"
              value={formData.date}
              onChange={handleChange}
              className="w-full border rounded px-3 py-2"
              required
            />
          </div>
          <div>
            <label className="block mb-1 font-medium">
              Start Time <span className="text-red-500">*</span>
            </label>
            <input
              type="time"
              name="startTime"
              value={formData.startTime}
              onChange={handleChange}
              className="w-full border rounded px-3 py-2"
              required
            />
          </div>
          <div>
            <label className="block mb-1 font-medium">
              Duration <span className="text-red-500">*</span>
            </label>
            <input
              name="duration"
              value={formData.duration}
              onChange={handleChange}
              className="w-full border rounded px-3 py-2"
              placeholder="e.g. 2h 15m"
              required
            />
          </div>
        </div>

        {/* Officials */}
        <div>
          <label className="block mb-1 font-medium">
            Race Director Name <span className="text-red-500">*</span>
          </label>
          <input
            name="raceDirectorName"
            value={formData.raceDirectorName}
            onChange={handleChange}
            className="w-full border rounded px-3 py-2"
            required
          />
        </div>

        {/* Medical Team */}
        <div>
          <label className="block mb-1 font-medium">Medical Team</label>

          {/* Responsive form */}
          <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 gap-2 mb-2">
            <input
              name="name"
              value={medicalMember.name}
              onChange={handleMedicalChange}
              placeholder="Name"
              className="w-full border rounded px-3 py-2"
            />
            <input
              name="role"
              value={medicalMember.role}
              onChange={handleMedicalChange}
              placeholder="Role"
              className="w-full border rounded px-3 py-2"
            />
            <button
              type="button"
              onClick={addMedicalMember}
              className="w-full px-4 py-2 font-bebas tracking-wider bg-blue-600 text-white rounded hover:bg-blue-700 transition"
            >
              Add
            </button>
          </div>

          <ul className="list-disc border p-2 rounded-lg border-amber-400">
            {formData.medicalTeam.length === 0 && (
              <li className="text-sm text-gray-500">
                No medical members added
              </li>
            )}
            {formData.medicalTeam.map((m, idx) => (
              <li
                key={idx}
                className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-2 py-1"
              >
                <span>
                  {m.name} - {m.role}
                </span>
                <button
                  type="button"
                  onClick={() => removeMedicalMember(idx)}
                  className="text-sm px-3 py-1 font-bebas tracking-wider bg-red-500 text-white rounded hover:bg-red-600 transition"
                >
                  Remove
                </button>
              </li>
            ))}
          </ul>
        </div>

        {/* Participants */}
        <div>
          <label className="block mb-1 font-medium">
            Participants <span className="text-red-500">*</span>
          </label>
          <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 gap-2 mb-2">
            <select
              name="playerId"
              value={participantRow.playerId}
              onChange={handleParticipantChange}
              className="w-full border rounded px-3 py-2"
            >
              <option value="">Select Player</option>
              {players.map((p) => (
                <option key={p._id} value={p._id}>
                  {p.name}
                </option>
              ))}
            </select>

            <input
              type="number"
              name="startingPosition"
              value={participantRow.startingPosition}
              onChange={handleParticipantChange}
              placeholder="Start Position"
              className="w-full border rounded px-3 py-2"
              min="1"
            />

            <select
              name="team"
              value={participantRow.team}
              onChange={handleParticipantChange}
              className="w-full border rounded px-3 py-2"
            >
              <option value="">Select Team</option>
              {teams.map((t) => (
                <option key={t._id} value={t._id}>
                  {t.teamName}
                </option>
              ))}
            </select>
          </div>

          <button
            type="button"
            onClick={addParticipant}
            className="w-full sm:w-auto px-4 py-2 font-bebas tracking-wider bg-blue-600 text-white rounded mb-2 hover:bg-blue-700 transition"
            disabled={loadingData}
          >
            Add
          </button>

          <ul className="list-disc border p-2 rounded-lg border-amber-400">
            {formData.participants.length === 0 && (
              <li className="text-sm text-gray-500">No participants added</li>
            )}
            {formData.participants.map((p, idx) => (
              <li
                key={idx}
                className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-2 py-1"
              >
                <div>
                  <strong>{p.playerName}</strong> — Pos: {p.startingPosition}{" "}
                  {p.teamName ? `— Team: ${p.teamName}` : ""}
                </div>

                <button
                  type="button"
                  onClick={() => removeParticipant(idx)}
                  className="text-sm px-3 py-1 font-bebas tracking-wider bg-red-500 text-white rounded hover:bg-red-600 transition"
                >
                  Remove
                </button>
              </li>
            ))}
          </ul>
        </div>

        {/* Weather */}
        <div>
          <label className="block mb-1 font-medium">Weather Condition</label>
          <input
            name="weatherCondition"
            value={formData.weatherCondition}
            onChange={handleChange}
            className="w-full border rounded px-3 py-2"
          />
        </div>

        <div>
          <label className="block mb-1 font-medium">Temperature (°C)</label>
          <input
            type="number"
            name="temperature"
            value={formData.temperature}
            onChange={handleChange}
            className="w-full border rounded px-3 py-2"
          />
        </div>

        <div>
          <label className="block mb-1 font-medium">
            Track Status <span className="text-red-500">*</span>
          </label>
          <select
            name="trackStatus"
            value={formData.trackStatus}
            onChange={handleChange}
            className="w-full border rounded px-3 py-2"
            required
          >
            <option value="">Select Track Status</option>
            <option value="Dry">Dry</option>
            <option value="Wet">Wet</option>
            <option value="Slippery">Slippery</option>
          </select>
        </div>

        {/* Prizes */}
        <div className="grid grid-cols-2 gap-4">
          <div>
            <label className="block mb-1 font-medium">
              First Place Prize <span className="text-red-500">*</span>
            </label>
            <input
              name="prizes.firstPlace"
              value={formData.prizes.firstPlace}
              onChange={handleChange}
              className="w-full border rounded px-3 py-2"
              required
            />
          </div>
          <div>
            <label className="block mb-1 font-medium">
              Second Place Prize <span className="text-red-500">*</span>
            </label>
            <input
              name="prizes.secondPlace"
              value={formData.prizes.secondPlace}
              onChange={handleChange}
              className="w-full border rounded px-3 py-2"
              required
            />
          </div>
          <div>
            <label className="block mb-1 font-medium">
              Third Place Prize <span className="text-red-500">*</span>
            </label>
            <input
              name="prizes.thirdPlace"
              value={formData.prizes.thirdPlace}
              onChange={handleChange}
              className="w-full border rounded px-3 py-2"
              required
            />
          </div>
          <div>
            <label className="block mb-1 font-medium">Other Prizes</label>
            <input
              name="prizes.otherPrizes"
              value={formData.prizes.otherPrizes}
              onChange={handleChange}
              className="w-full border rounded px-3 py-2"
            />
          </div>
        </div>

        {/* Championship */}
        <div className="flex items-center gap-2">
          <input
            type="checkbox"
            name="isChampionship"
            checked={formData.isChampionship}
            onChange={handleChange}
          />
          <label className="font-medium">Championship Race</label>
        </div>

        {/* Banner file input & preview */}
        <div>
          <label className="block mb-1 font-medium">
            Banner Image (upload)
          </label>
          <input
            type="file"
            accept="image/*"
            onChange={handleBannerFileChange}
            className="w-full"
          />
          <div className="mt-2 flex items-center gap-3">
            {bannerPreview ? (
              <img
                src={bannerPreview}
                alt="banner preview"
                className="w-48 h-28 object-cover rounded border"
              />
            ) : formData.banner ? (
              <img
                src={formData.banner}
                alt="banner url"
                className="w-48 h-28 object-cover rounded border"
              />
            ) : (
              <div className="text-sm text-gray-500">No banner selected</div>
            )}
          </div>
        </div>

        {/* Live Coverage Section */}
        <div className="p-4 border rounded-md bg-gray-50">
          <h3 className="text-lg font-semibold mb-3">Live Coverage</h3>

          <div>
            <label className="block mb-1 font-medium">Live Race Link</label>
            <input
              name="liveRaceLink"
              value={formData.liveCoverage.liveRaceLink}
              onChange={handleLiveChange}
              placeholder="https://youtube.com/watch?v=..."
              className="w-full border rounded px-3 py-2"
            />
            <div className="text-xs text-gray-500 mt-1">
              Provide the watch URL (we'll store it and your frontend can embed
              it as needed).
            </div>
          </div>

          <div className="grid grid-cols-2 gap-4 mt-3">
            <div>
              <label className="block mb-1 font-medium">Stream Status</label>
              <select
                name="streamStatus"
                value={formData.liveCoverage.streamStatus}
                onChange={handleLiveChange}
                className="w-full border rounded px-3 py-2"
              >
                <option value="Schedule">Schedule</option>
                <option value="Live">Live</option>
                <option value="Offline">Offline</option>
              </select>
            </div>

            <div>
              <label className="block mb-1 font-medium">Platform</label>
              <input
                name="platform"
                value={formData.liveCoverage.platform}
                onChange={handleLiveChange}
                className="w-full border rounded px-3 py-2"
                placeholder="YouTube, Twitch, Facebook..."
              />
            </div>
          </div>

          {formData.liveCoverage.streamStatus === "Schedule" && (
            <div className="mt-3">
              <label className="block mb-1 font-medium">
                Scheduled Date & Time
              </label>
              <input
                type="datetime-local"
                name="scheduledDateTime"
                value={formData.liveCoverage.scheduledDateTime}
                onChange={handleLiveChange}
                className="w-full border rounded px-3 py-2"
              />
              <div className="text-xs text-gray-500 mt-1">
                Local date & time for the scheduled stream.
              </div>
            </div>
          )}

          <div className="grid grid-cols-2 gap-4 mt-3 items-center">
            <div>
              <label className="block mb-1 font-medium">Privacy</label>
              <select
                name="privacy"
                value={formData.liveCoverage.privacy}
                onChange={handleLiveChange}
                className="w-full border rounded px-3 py-2"
              >
                <option value="Public">Public</option>
                <option value="LoggedIn">LoggedIn</option>
                <option value="VIP">VIP</option>
              </select>
            </div>

            <div className="flex items-center gap-2">
              <input
                type="checkbox"
                name="chatEmbed"
                checked={formData.liveCoverage.chatEmbed}
                onChange={handleLiveChange}
              />
              <label className="font-medium">Chat embed</label>
            </div>
          </div>
        </div>

        <SubmitButton type="submit" disabled={submitting}>
          {submitting ? "Submitting..." : "Add Race"}
        </SubmitButton>
      </form>
    </div>
  );
};

export default AddNewRace;
