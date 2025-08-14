import React, { useEffect, useState } from "react";
import { useParams, useNavigate } from "react-router-dom";
import api from "../../../util/api.js";
import { toast } from "react-toastify";

const RaceEdit = () => {
  const { id } = useParams();
  const navigate = useNavigate();

  const [race, setRace] = useState(null);
  const [loading, setLoading] = useState(true);
  const [editable, setEditable] = useState(false);
  const [saving, setSaving] = useState(false);

  // lists to populate selects
  const [teams, setTeams] = useState([]);
  const [players, setPlayers] = useState([]);
  const [loadingLists, setLoadingLists] = useState(true);

  // local rows for adding
  const [medicalRow, setMedicalRow] = useState({ name: "", role: "" });
  const [participantRow, setParticipantRow] = useState({
    playerId: "",
    playerName: "",
    startingPosition: "",
    team: "",
    teamName: "",
  });

  // banner file + preview
  const [bannerFile, setBannerFile] = useState(null);
  const [bannerPreview, setBannerPreview] = useState("");

  const normalizeRaceData = (data) => {
    if (!data) return data;

    const out = { ...data };

    if (out.prizes && typeof out.prizes === "string") {
      try {
        out.prizes = JSON.parse(out.prizes);
      } catch (err) {
        out.prizes = {};
      }
    } else if (!out.prizes) {
      out.prizes = {};
    }

    if (out.medicalTeam && typeof out.medicalTeam === "string") {
      try {
        out.medicalTeam = JSON.parse(out.medicalTeam);
      } catch {
        out.medicalTeam = [];
      }
    } else if (!Array.isArray(out.medicalTeam)) {
      out.medicalTeam = out.medicalTeam || [];
    }

    if (out.participants && typeof out.participants === "string") {
      try {
        out.participants = JSON.parse(out.participants);
      } catch {
        out.participants = [];
      }
    } else if (!Array.isArray(out.participants)) {
      out.participants = out.participants || [];
    }

    // normalize date for input (YYYY-MM-DD)
    if (out.date) {
      try {
        out.date = new Date(out.date).toISOString().split("T")[0];
      } catch {}
    } else {
      out.date = "";
    }

    // liveCoverage normalization
    if (out.liveCoverage && typeof out.liveCoverage === "string") {
      try {
        out.liveCoverage = JSON.parse(out.liveCoverage);
      } catch {
        out.liveCoverage = {};
      }
    }
    if (!out.liveCoverage) out.liveCoverage = {};

    // scheduledDateTime: convert Date -> yyyy-MM-ddTHH:mm for datetime-local input
    if (out.liveCoverage.scheduledDateTime) {
      try {
        const dt = new Date(out.liveCoverage.scheduledDateTime);
        const iso = dt.toISOString();
        out.liveCoverage.scheduledDateTime = iso.slice(0, 16);
      } catch {}
    } else {
      out.liveCoverage.scheduledDateTime = "";
    }

    out.liveCoverage.liveRaceLink = out.liveCoverage.liveRaceLink || "";
    out.liveCoverage.streamStatus = out.liveCoverage.streamStatus || "Offline";
    out.liveCoverage.platform = out.liveCoverage.platform || "";
    out.liveCoverage.privacy = out.liveCoverage.privacy || "Public";
    out.liveCoverage.chatEmbed = !!out.liveCoverage.chatEmbed;

    return out;
  };

  useEffect(() => {
    fetchRace();
    fetchLists();
    return () => {
      if (bannerPreview) URL.revokeObjectURL(bannerPreview);
    };
  }, [id]);

  const fetchRace = async () => {
    try {
      setLoading(true);
      const res = await api.get(`/race/fetch/${id}`);
      const data = res.data?.data || res.data;
      if (!data) {
        toast.error("Race not found.");
        navigate("/admin/race-management");
        return;
      }
      const normalized = normalizeRaceData(data);
      setRace(normalized);
    } catch (err) {
      console.error("fetchRace err", err);
      toast.error("Failed to load race.");
      navigate("/admin/race-management");
    } finally {
      setLoading(false);
    }
  };

  const fetchLists = async () => {
    try {
      setLoadingLists(true);
      const [tRes, pRes] = await Promise.all([
        api.get("/team/fetch"),
        api.get("/player/fetch"),
      ]);
      setTeams(
        Array.isArray(tRes.data?.data) ? tRes.data.data : tRes.data || []
      );
      setPlayers(
        Array.isArray(pRes.data?.data) ? pRes.data.data : pRes.data || []
      );
    } catch (err) {
      console.error("fetch lists", err);
      toast.error("Failed to load players or teams.");
    } finally {
      setLoadingLists(false);
    }
  };

  // generic input change for race fields
  const handleChange = (e) => {
    const { name, value, type, checked } = e.target;
    if (name.startsWith("prizes.")) {
      const k = name.split(".")[1];
      setRace((prev) => ({
        ...prev,
        prizes: { ...(prev.prizes || {}), [k]: value },
      }));
      return;
    }
    setRace((prev) => ({
      ...prev,
      [name]: type === "checkbox" ? checked : value,
    }));
  };

  // Live coverage change handler
  const handleLiveChange = (e) => {
    const { name, value, type, checked } = e.target;
    setRace((prev) => ({
      ...prev,
      liveCoverage: {
        ...(prev.liveCoverage || {}),
        [name]: type === "checkbox" ? checked : value,
      },
    }));
  };

  // Banner file change
  const handleBannerChange = (e) => {
    const file = e.target.files?.[0] || null;
    setBannerFile(file);
    if (bannerPreview) URL.revokeObjectURL(bannerPreview);
    if (file) {
      setBannerPreview(URL.createObjectURL(file));
    } else {
      setBannerPreview("");
    }
  };

  // Medical row
  const handleMedicalRowChange = (e) => {
    const { name, value } = e.target;
    setMedicalRow((prev) => ({ ...prev, [name]: value }));
  };
  const addMedicalMember = () => {
    if (!medicalRow.name.trim() || !medicalRow.role.trim()) {
      toast.error("Please enter medical member name & role.");
      return;
    }
    setRace((prev) => ({
      ...prev,
      medicalTeam: [...(prev.medicalTeam || []), { ...medicalRow }],
    }));
    setMedicalRow({ name: "", role: "" });
  };
  const removeMedicalMember = (index) => {
    setRace((prev) => {
      const arr = [...(prev.medicalTeam || [])];
      arr.splice(index, 1);
      return { ...prev, medicalTeam: arr };
    });
  };

  // Participant row
  const handleParticipantRowChange = (e) => {
    const { name, value } = e.target;
    if (name === "playerId") {
      const sel = players.find((p) => String(p._id) === String(value));
      setParticipantRow((prev) => ({
        ...prev,
        playerId: value,
        playerName: sel ? sel.name : "",
      }));
    } else if (name === "team") {
      const sel = teams.find((t) => String(t._id) === String(value));
      setParticipantRow((prev) => ({
        ...prev,
        team: value,
        teamName: sel ? sel.teamName : "",
      }));
    } else {
      setParticipantRow((prev) => ({ ...prev, [name]: value }));
    }
  };
  const addParticipant = () => {
    if (!participantRow.playerId || !participantRow.playerName) {
      toast.error("Select a player first.");
      return;
    }
    if (!participantRow.startingPosition) {
      toast.error("Provide starting position.");
      return;
    }
    // check duplicate player or start pos
    const existing = (race.participants || []).some(
      (p) => String(p.playerId) === String(participantRow.playerId)
    );
    if (existing) {
      toast.error("Player already added.");
      return;
    }
    const posTaken = (race.participants || []).some(
      (p) =>
        Number(p.startingPosition) === Number(participantRow.startingPosition)
    );
    if (posTaken) {
      toast.error("Starting position already used.");
      return;
    }

    setRace((prev) => ({
      ...prev,
      participants: [
        ...(prev.participants || []),
        {
          playerId: participantRow.playerId,
          playerName: participantRow.playerName
            ? participantRow.playerName.trim()
            : "",
          startingPosition: Number(participantRow.startingPosition),
          team: participantRow.team ? participantRow.team : undefined,
          teamName: participantRow.teamName
            ? participantRow.teamName.trim()
            : undefined,
        },
      ],
    }));
    setParticipantRow({
      playerId: "",
      playerName: "",
      startingPosition: "",
      team: "",
      teamName: "",
    });
  };
  const removeParticipant = (playerId) => {
    setRace((prev) => ({
      ...prev,
      participants: (prev.participants || []).filter(
        (p) => String(p.playerId) !== String(playerId)
      ),
    }));
  };

  // toggle edit mode
  const toggleEdit = () => {
    setEditable((s) => !s);
  };

  const getEmbedSrc = (link) => {
    if (!link) return null;
    try {
      const u = new URL(link);
      const host = u.hostname.toLowerCase();
      if (host.includes("youtube.com")) {
        const vid = u.searchParams.get("v");
        if (vid) return `https://www.youtube.com/embed/${vid}`;
      }
      if (host === "youtu.be") {
        const vid = u.pathname.slice(1);
        if (vid) return `https://www.youtube.com/embed/${vid}`;
      }
      if (host.includes("twitch.tv")) {
        const parts = u.pathname.split("/").filter(Boolean);
        if (parts.length >= 1) {
          const channel = parts[0];
          return `https://player.twitch.tv/?channel=${channel}&parent=${window.location.hostname}`;
        }
      }
      if (link.includes("/embed/")) return link;
      return link;
    } catch {
      return link;
    }
  };

  const handleSave = async () => {
    if (!race) return;
    // basic validation
    if (!race.name || !race.trackName) {
      toast.error("Race name and track name are required.");
      return;
    }

    if (
      race.liveCoverage?.streamStatus === "Schedule" &&
      !race.liveCoverage?.scheduledDateTime
    ) {
      toast.error("Please provide a scheduled date & time for the stream.");
      return;
    }

    setSaving(true);
    try {
      const fd = new FormData();

      // append simple fields
      const simpleFields = [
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
      simpleFields.forEach((k) => {
        if (race[k] !== undefined && race[k] !== null) fd.append(k, race[k]);
      });

      // numbers
      fd.append("lapDistance", String(Number(race.lapDistance || 0)));
      fd.append("lapCount", String(Number(race.lapCount || 0)));
      fd.append(
        "temperature",
        race.temperature !== "" && race.temperature !== null
          ? String(Number(race.temperature))
          : ""
      );

      // boolean
      fd.append("isChampionship", race.isChampionship ? "true" : "false");

      // nested objects as JSON strings
      fd.append("prizes", JSON.stringify(race.prizes || {}));
      fd.append("medicalTeam", JSON.stringify(race.medicalTeam || []));
      fd.append("participants", JSON.stringify(race.participants || []));

      // banner: file preferred
      if (bannerFile) {
        fd.append("banner", bannerFile);
      } else {
        fd.append("banner", race.banner || "");
      }

      const liveCopy = { ...(race.liveCoverage || {}) };
      if (liveCopy.scheduledDateTime) {
        try {
          const dt = new Date(liveCopy.scheduledDateTime);
          liveCopy.scheduledDateTime = dt.toISOString();
        } catch {}
      } else {
        liveCopy.scheduledDateTime = liveCopy.scheduledDateTime || null;
      }
      fd.append("liveCoverage", JSON.stringify(liveCopy || {}));

      const res = await api.put(`/race/update/${id}`, fd, {
        headers: {},
      });

      toast.success(res.data?.message || "Race updated successfully!");
      navigate("/admin/race-management");
    } catch (err) {
      console.error("save err", err);
      const msg = err?.response?.data?.message || "Failed to update race";
      toast.error(msg);
    } finally {
      setSaving(false);
    }
  };

  if (loading) {
    return <div className="p-6 text-center">Loading race...</div>;
  }

  if (!race) {
    return <div className="p-6 text-center text-gray-500">Race not found</div>;
  }

  const formatDate = (d) => {
    if (!d) return "";
    try {
      return new Date(d).toLocaleDateString();
    } catch {
      return d;
    }
  };

  const embedSrc = getEmbedSrc(race.liveCoverage?.liveRaceLink);

  return (
    <div className="max-w-5xl mx-auto p-6 space-y-6">
      {/* Banner hero */}
      <div className="relative rounded-lg overflow-hidden shadow-md">
        <div
          className="h-56 md:h-96 bg-gray-200 bg-center bg-cover"
          style={{
            backgroundImage: `url(${bannerPreview || race.banner || ""})`,
            backgroundSize: "cover",
            backgroundPosition: "center",
          }}
        />
        <div className="absolute inset-0 bg-black/25 flex items-end">
          <div className="p-6 text-white">
            <h1 className="text-3xl font-bold font-bebas tracking-wider">
              {race.name}
            </h1>
            <p className="mt-1 font-bebas tracking-wider">
              {race.trackName} • {race.location}
            </p>
            <p className="mt-1 text-sm font-bebas tracking-wider">
              {formatDate(race.date)} • {race.startTime}
            </p>
          </div>
        </div>
      </div>

      {/* Form / Details */}
      <div className="bg-white rounded-lg shadow-sm p-6 space-y-6">
        {/* Basic grid */}
        <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
          <div>
            <label className="block mb-1 font-medium">Race Name :</label>
            <input
              name="name"
              value={race.name || ""}
              onChange={handleChange}
              disabled={!editable}
              className="w-full border rounded px-3 py-2"
            />
          </div>
          <div>
            <label className="block mb-1 font-medium">Category :</label>
            <input
              name="category"
              value={race.category || ""}
              onChange={handleChange}
              disabled={!editable}
              className="w-full border rounded px-3 py-2"
            />
          </div>
          <div>
            <label className="block mb-1 font-medium">Season :</label>
            <input
              name="season"
              value={race.season || ""}
              onChange={handleChange}
              disabled={!editable}
              className="w-full border rounded px-3 py-2"
            />
          </div>
        </div>

        <div>
          <label className="block mb-1 font-medium">Description :</label>
          <textarea
            name="description"
            value={race.description || ""}
            onChange={handleChange}
            disabled={!editable}
            className="w-full border rounded px-3 py-2"
          />
        </div>

        {/* Venue & timing */}
        <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
          <div>
            <label className="block mb-1 font-medium">Track Name :</label>
            <input
              name="trackName"
              value={race.trackName || ""}
              onChange={handleChange}
              disabled={!editable}
              className="w-full border rounded px-3 py-2"
            />
          </div>
          <div>
            <label className="block mb-1 font-medium">Location :</label>
            <input
              name="location"
              value={race.location || ""}
              onChange={handleChange}
              disabled={!editable}
              className="w-full border rounded px-3 py-2"
            />
          </div>
          <div>
            <label className="block mb-1 font-medium">Lap Distance :</label>
            <input
              type="number"
              name="lapDistance"
              value={race.lapDistance ?? ""}
              onChange={handleChange}
              disabled={!editable}
              className="w-full border rounded px-3 py-2"
            />
          </div>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
          <div>
            <label className="block mb-1 font-medium">Lap Count :</label>
            <input
              type="number"
              name="lapCount"
              value={race.lapCount ?? ""}
              onChange={handleChange}
              disabled={!editable}
              className="w-full border rounded px-3 py-2"
            />
          </div>
          <div>
            <label className="block mb-1 font-medium">Date :</label>
            <input
              type="date"
              name="date"
              value={race.date || ""}
              onChange={handleChange}
              disabled={!editable}
              className="w-full border rounded px-3 py-2"
            />
          </div>
          <div>
            <label className="block mb-1 font-medium">Start Time :</label>
            <input
              type="time"
              name="startTime"
              value={race.startTime || ""}
              onChange={handleChange}
              disabled={!editable}
              className="w-full border rounded px-3 py-2"
            />
          </div>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          <div>
            <label className="block mb-1 font-medium">Duration :</label>
            <input
              name="duration"
              value={race.duration || ""}
              onChange={handleChange}
              disabled={!editable}
              className="w-full border rounded px-3 py-2"
            />
          </div>
          <div>
            <label className="block mb-1 font-medium">Race Director :</label>
            <input
              name="raceDirectorName"
              value={race.raceDirectorName || ""}
              onChange={handleChange}
              disabled={!editable}
              className="w-full border rounded px-3 py-2"
            />
          </div>
        </div>

        {/* Medical Team */}
        <div className="p-3 border border-amber-400 rounded-lg">
          <h3 className="font-semibold mb-2">Medical Team :</h3>

          {editable && (
            <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 gap-3 mb-3 items-center">
              {/* Name input */}
              <input
                name="name"
                placeholder="Name"
                value={medicalRow.name}
                onChange={handleMedicalRowChange}
                className="border rounded px-2 py-2 w-full"
              />

              {/* Role input */}
              <input
                name="role"
                placeholder="Role"
                value={medicalRow.role}
                onChange={handleMedicalRowChange}
                className="border rounded px-2 py-2 w-full"
              />

              {/* Add button */}
              <button
                type="button"
                onClick={addMedicalMember}
                className="w-full px-3 py-2 font-bebas tracking-wider bg-blue-600 text-white rounded hover:bg-blue-700 transition"
              >
                Add
              </button>
            </div>
          )}

          {/* Medical Team List */}
          <ul className="space-y-2">
            {(race.medicalTeam || []).length === 0 && (
              <div className="text-sm text-gray-500">No medical members</div>
            )}

            {(race.medicalTeam || []).map((m, idx) => (
              <li
                key={idx}
                className="flex flex-col sm:flex-row sm:items-center sm:justify-between border rounded px-3 py-2 gap-2"
              >
                <div>
                  <div className="font-medium">{m.name}</div>
                  <div className="text-sm text-gray-600">{m.role}</div>
                </div>
                {editable && (
                  <button
                    type="button"
                    onClick={() => removeMedicalMember(idx)}
                    className="text-sm px-3 font-bebas tracking-wider py-1 bg-red-500 text-white rounded hover:bg-red-600 transition"
                  >
                    Remove
                  </button>
                )}
              </li>
            ))}
          </ul>
        </div>

        {/* Participants */}
        <div className="p-3 border border-amber-400 rounded-lg">
          <div className="mb-2">
            <h3 className="font-semibold mb-2">Participants :</h3>

            {editable && (
              <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-4 gap-3 items-center">
                {/* Player select */}
                <select
                  name="playerId"
                  value={participantRow.playerId}
                  onChange={handleParticipantRowChange}
                  className="border rounded px-2 py-2 w-full"
                >
                  <option value="">Select player</option>
                  {players.map((p) => (
                    <option key={p._id} value={p._id}>
                      {p.name}
                    </option>
                  ))}
                </select>

                {/* Starting Position */}
                <input
                  type="number"
                  name="startingPosition"
                  value={participantRow.startingPosition}
                  onChange={handleParticipantRowChange}
                  placeholder="Start position"
                  className="border rounded px-2 py-2 w-full"
                  min="1"
                />

                {/* Team select */}
                <select
                  name="team"
                  value={participantRow.team}
                  onChange={handleParticipantRowChange}
                  className="border rounded px-2 py-2 w-full"
                >
                  <option value="">Select team</option>
                  {teams.map((t) => (
                    <option key={t._id} value={t._id}>
                      {t.teamName}
                    </option>
                  ))}
                </select>

                {/* Add button */}
                <div className="flex items-center w-full">
                  <button
                    type="button"
                    onClick={addParticipant}
                    className="w-full px-3 py-2 font-bebas tracking-wider bg-blue-600 text-white rounded hover:bg-blue-700 transition"
                  >
                    Add
                  </button>
                </div>
              </div>
            )}
          </div>

          {/* Participants List */}
          <ul className="space-y-2 mt-4">
            {(race.participants || []).length === 0 && (
              <div className="text-sm text-gray-500">No participants</div>
            )}

            {(race.participants || []).map((p, idx) => (
              <li
                key={idx}
                className="flex flex-col sm:flex-row sm:items-center sm:justify-between border rounded px-3 py-2 gap-2"
              >
                <div>
                  <div className="font-medium">{p.playerName}</div>
                  <div className="text-sm text-gray-600">
                    Pos: {p.startingPosition}{" "}
                    {p.teamName ? `• Team: ${p.teamName}` : ""}
                  </div>
                </div>

                {editable && (
                  <button
                    type="button"
                    onClick={() => removeParticipant(p.playerId)}
                    className="text-sm px-3 py-1 font-bebas tracking-wider bg-red-500 text-white rounded hover:bg-red-600 transition"
                  >
                    Remove
                  </button>
                )}
              </li>
            ))}
          </ul>
        </div>

        {/* Weather and prizes */}
        <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
          <div>
            <label className="block mb-1 font-medium">Weather :</label>
            <input
              name="weatherCondition"
              value={race.weatherCondition || ""}
              onChange={handleChange}
              disabled={!editable}
              className="w-full border rounded px-3 py-2"
            />
          </div>
          <div>
            <label className="block mb-1 font-medium">Temperature (°C) :</label>
            <input
              type="number"
              name="temperature"
              value={race.temperature ?? ""}
              onChange={handleChange}
              disabled={!editable}
              className="w-full border rounded px-3 py-2"
            />
          </div>
          <div>
            <label className="block mb-1 font-medium">Track Status :</label>
            <select
              name="trackStatus"
              value={race.trackStatus || ""}
              onChange={handleChange}
              disabled={!editable}
              className="w-full border rounded px-3 py-2"
            >
              <option value="">Select</option>
              <option value="Dry">Dry</option>
              <option value="Wet">Wet</option>
              <option value="Slippery">Slippery</option>
            </select>
          </div>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          <div>
            <label className="block mb-1 font-medium">
              First Place Prize :
            </label>
            <input
              name="prizes.firstPlace"
              value={race.prizes?.firstPlace || ""}
              onChange={handleChange}
              disabled={!editable}
              className="w-full border rounded px-3 py-2"
            />
          </div>
          <div>
            <label className="block mb-1 font-medium">
              Second Place Prize :
            </label>
            <input
              name="prizes.secondPlace"
              value={race.prizes?.secondPlace || ""}
              onChange={handleChange}
              disabled={!editable}
              className="w-full border rounded px-3 py-2"
            />
          </div>
          <div>
            <label className="block mb-1 font-medium">
              Third Place Prize :
            </label>
            <input
              name="prizes.thirdPlace"
              value={race.prizes?.thirdPlace || ""}
              onChange={handleChange}
              disabled={!editable}
              className="w-full border rounded px-3 py-2"
            />
          </div>
          <div>
            <label className="block mb-1 font-medium">Other Prizes :</label>
            <input
              name="prizes.otherPrizes"
              value={race.prizes?.otherPrizes || ""}
              onChange={handleChange}
              disabled={!editable}
              className="w-full border rounded px-3 py-2"
            />
          </div>
        </div>

        {/* Live Coverage Section */}
        <div className="p-4 border rounded-md bg-gray-50">
          <h3 className="text-lg font-semibold mb-3">Live Coverage</h3>

          {/* Show preview even when not editable */}
          <div className="mb-3">
            {embedSrc ? (
              <div className="mb-3">
                <div className="text-sm text-gray-600 mb-2">Preview:</div>
                <div className="aspect-w-16 aspect-h-9">
                  <iframe
                    title="live-preview"
                    src={embedSrc}
                    allowFullScreen
                    className="w-full h-64 rounded border"
                  />
                </div>
              </div>
            ) : race.liveCoverage?.liveRaceLink ? (
              <div className="mb-2">
                <div className="text-sm text-gray-600">Preview link:</div>
                <a
                  href={race.liveCoverage.liveRaceLink}
                  target="_blank"
                  rel="noreferrer"
                  className="text-blue-600 underline"
                >
                  Open live link
                </a>
              </div>
            ) : (
              <div className="text-sm text-gray-500">No live link provided</div>
            )}
          </div>

          <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
            <div>
              <label className="block mb-1 font-medium">Live Race Link</label>
              <input
                name="liveRaceLink"
                value={race.liveCoverage?.liveRaceLink || ""}
                onChange={handleLiveChange}
                disabled={!editable}
                placeholder="https://youtube.com/watch?v=..."
                className="w-full border rounded px-3 py-2"
              />
            </div>

            <div>
              <label className="block mb-1 font-medium">Platform</label>
              <input
                name="platform"
                value={race.liveCoverage?.platform || ""}
                onChange={handleLiveChange}
                disabled={!editable}
                placeholder="YouTube, Twitch..."
                className="w-full border rounded px-3 py-2"
              />
            </div>

            <div>
              <label className="block mb-1 font-medium">Stream Status</label>
              <select
                name="streamStatus"
                value={race.liveCoverage?.streamStatus || "Offline"}
                onChange={handleLiveChange}
                disabled={!editable}
                className="w-full border rounded px-3 py-2"
              >
                <option value="Schedule">Schedule</option>
                <option value="Live">Live</option>
                <option value="Offline">Offline</option>
              </select>
            </div>
          </div>

          {race.liveCoverage?.streamStatus === "Schedule" && (
            <div className="mt-3">
              <label className="block mb-1 font-medium">
                Scheduled Date & Time
              </label>
              <input
                type="datetime-local"
                name="scheduledDateTime"
                value={race.liveCoverage?.scheduledDateTime || ""}
                onChange={handleLiveChange}
                disabled={!editable}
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
                value={race.liveCoverage?.privacy || "Public"}
                onChange={handleLiveChange}
                disabled={!editable}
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
                checked={!!race.liveCoverage?.chatEmbed}
                onChange={handleLiveChange}
                disabled={!editable}
              />
              <label className="font-medium">Chat embed</label>
            </div>
          </div>
        </div>

        {/* Banner upload area */}
        {editable && (
          <div className="space-y-4">
            <div className="flex flex-col sm:flex-row sm:items-center sm:gap-6">
              <label className="mb-1 font-medium text-gray-700 sm:w-40">
                Change Banner :
              </label>
              <input
                type="file"
                accept="image/*"
                onChange={handleBannerChange}
                className="cursor-pointer inline-flex items-center justify-center px-4 py-2 rounded-2xl bg-gradient-to-r from-pink-500 to-pink-600 hover:from-pink-600 hover:to-pink-700 text-white text-sm shadow-sm transition"
              />
            </div>

            <div className="mt-2">
              {bannerPreview ? (
                <img
                  src={bannerPreview}
                  alt="preview"
                  className="w-72 h-44 object-cover rounded border"
                />
              ) : race.banner ? (
                <img
                  src={race.banner}
                  alt="current banner"
                  className="w-72 h-44 object-cover rounded border"
                />
              ) : (
                <div className="text-sm text-gray-500">No banner</div>
              )}
              <div className="text-xs text-gray-500 mt-2">
                Uploading a file will replace the current banner on save.
              </div>
            </div>
          </div>
        )}
        {/* Edit/Cancel/Save Button*/}
        <div className="flex gap-6 items-start">
          <div className="flex-1 flex items-center justify-between">
            <div className="flex gap-2 w-full">
              {!editable ? (
                <button
                  onClick={toggleEdit}
                  className="flex-1 py-2 font-bebas tracking-wider bg-blue-600 text-white rounded"
                >
                  Edit
                </button>
              ) : (
                <>
                  <button
                    onClick={() => {
                      setEditable(false);
                      setBannerFile(null);
                      setBannerPreview("");
                      fetchRace();
                    }}
                    className="flex-1 py-2 font-bebas tracking-wider bg-gray-300 rounded"
                  >
                    Cancel
                  </button>
                  <button
                    onClick={handleSave}
                    disabled={saving}
                    className="flex-1 py-2 font-bebas tracking-wider bg-green-600  text-white rounded"
                  >
                    {saving ? "Saving..." : "Save"}
                  </button>
                </>
              )}
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};

export default RaceEdit;
