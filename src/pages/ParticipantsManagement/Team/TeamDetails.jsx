import React, { useEffect, useState, useMemo } from "react";
import { useNavigate, useParams } from "react-router-dom";
import api from "../../../util/api";
import { toast } from "react-toastify";
import SubmitButton from "../../../components/common/SubmitButton";

const TeamDetails = () => {
  const { id } = useParams();
  const navigate = useNavigate();

  const [team, setTeam] = useState(null);
  const [players, setPlayers] = useState([]);
  const [loading, setLoading] = useState(false);

  // form state for editable fields & file uploads
  const [form, setForm] = useState({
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

  const [bannerFile, setBannerFile] = useState(null);
  const [logoFile, setLogoFile] = useState(null);
  const [bannerPreview, setBannerPreview] = useState(null);
  const [logoPreview, setLogoPreview] = useState(null);

  // "add one by one" inputs
  const [driverInput, setDriverInput] = useState("");
  const [memberInput, setMemberInput] = useState("");
  // assign existing player
  const [selectedPlayerToAssign, setSelectedPlayerToAssign] = useState("");

  useEffect(() => {
    if (!id) return;
    fetchTeam();
    fetchPlayers();
  }, [id]);

  const fetchTeam = async () => {
    try {
      const res = await api.get(`/team/fetch/${id}`);
      const t = res.data.data;
      setTeam(t);

      // initialize form with team data
      setForm({
        teamName: t.teamName || "",
        raceCategories: Array.isArray(t.raceCategories) ? t.raceCategories : [],
        bestAchievements: Array.isArray(t.bestAchievements)
          ? t.bestAchievements
          : [],
        sponsors: Array.isArray(t.sponsors) ? t.sponsors : [],
        driversRiders: Array.isArray(t.driversRiders) ? t.driversRiders : [],
        otherMembers: Array.isArray(t.otherMembers) ? t.otherMembers : [],
        numberOfRaceParticipated: t.numberOfRaceParticipated || 0,
        numberOfTrofie: t.numberOfTrofie || 0,
        numberOfFirstPlaces: t.numberOfFirstPlaces || 0,
        totalWinningPrizeAmount: t.totalWinningPrizeAmount || 0,
        teamHighlightPhotos: Array.isArray(t.teamHighlightPhotos)
          ? t.teamHighlightPhotos
          : [],
        teamHighlightVideos: Array.isArray(t.teamHighlightVideos)
          ? t.teamHighlightVideos
          : [],
      });

      setBannerPreview(t.bannerPoster || null);
      setLogoPreview(t.teamLogo || null);
    } catch (err) {
      console.error("Failed to fetch team:", err);
      toast.error("Failed to load team");
    }
  };

  const fetchPlayers = async () => {
    try {
      const res = await api.get("/player/fetch");
      setPlayers(res.data.data || []);
    } catch (err) {
      console.error("Failed to fetch players:", err);
      toast.error("Failed to load players");
    }
  };

  // utility: determine if player belongs to this team
  const isPlayerOnTeam = (player, teamItem) => {
    if (!player || !teamItem) return false;
    const pTeam = player.team;
    const teamId = teamItem._id ? String(teamItem._id) : null;
    const teamName = teamItem.teamName
      ? String(teamItem.teamName).trim().toLowerCase()
      : null;

    if (typeof pTeam === "string") {
      if (teamId && pTeam === teamId) return true;
      if (teamName && pTeam.trim().toLowerCase() === teamName) return true;
      return false;
    }

    if (typeof pTeam === "object" && pTeam !== null) {
      const pId = pTeam._id || pTeam.id || null;
      const pName = (pTeam.teamName || "").toString().trim().toLowerCase();
      if (pId && teamId && String(pId) === String(teamId)) return true;
      if (pName && teamName && pName === teamName) return true;
      return false;
    }

    return false;
  };

  // assigned players
  const assignedPlayers = useMemo(() => {
    if (!team) return [];
    return players.filter((p) => isPlayerOnTeam(p, team));
  }, [players, team]);

  // players available to assign (not assigned)
  const availablePlayersToAssign = useMemo(() => {
    return players.filter((p) => !isPlayerOnTeam(p, team));
  }, [players, team]);

  const handleChange = (e) => {
    const { name, value, type } = e.target;
    if (type === "number") {
      setForm((p) => ({ ...p, [name]: value === "" ? "" : Number(value) }));
    } else {
      setForm((p) => ({ ...p, [name]: value }));
    }
  };

  const handleArrayChangeFromString = (name, raw) => {
    const arr = raw
      .split(",")
      .map((s) => s.trim())
      .filter(Boolean);
    setForm((p) => ({ ...p, [name]: arr }));
  };

  const onBannerFileChange = (e) => {
    const file = e.target.files?.[0] || null;
    setBannerFile(file);
    if (file) setBannerPreview(URL.createObjectURL(file));
    else setBannerPreview(team?.bannerPoster || null);
  };

  const onLogoFileChange = (e) => {
    const file = e.target.files?.[0] || null;
    setLogoFile(file);
    if (file) setLogoPreview(URL.createObjectURL(file));
    else setLogoPreview(team?.teamLogo || null);
  };

  useEffect(() => {
    return () => {
      if (bannerPreview && bannerFile) URL.revokeObjectURL(bannerPreview);
      if (logoPreview && logoFile) URL.revokeObjectURL(logoPreview);
    };
  }, [bannerFile, logoFile]);

  const handleSave = async (e) => {
    e.preventDefault();

    if (!form.teamName || !form.teamName.toString().trim()) {
      toast.error("Team name is required.");
      return;
    }
    if (!form.raceCategories || !form.raceCategories.length) {
      toast.error("At least one race category is required.");
      return;
    }

    setLoading(true);
    try {
      const payload = new FormData();

      if (bannerFile) payload.append("bannerPoster", bannerFile);
      if (logoFile) payload.append("teamLogo", logoFile);

      payload.append("teamName", form.teamName.toString().trim());
      payload.append(
        "raceCategories",
        Array.isArray(form.raceCategories)
          ? form.raceCategories.join(",")
          : String(form.raceCategories || "")
      );
      payload.append(
        "bestAchievements",
        Array.isArray(form.bestAchievements)
          ? form.bestAchievements.join(",")
          : String(form.bestAchievements || "")
      );
      payload.append(
        "sponsors",
        Array.isArray(form.sponsors)
          ? form.sponsors.join(",")
          : String(form.sponsors || "")
      );
      payload.append(
        "driversRiders",
        Array.isArray(form.driversRiders)
          ? form.driversRiders.join(",")
          : String(form.driversRiders || "")
      );
      payload.append(
        "otherMembers",
        Array.isArray(form.otherMembers)
          ? form.otherMembers.join(",")
          : String(form.otherMembers || "")
      );
      payload.append(
        "numberOfRaceParticipated",
        String(form.numberOfRaceParticipated || 0)
      );
      payload.append("numberOfTrofie", String(form.numberOfTrofie || 0));
      payload.append(
        "numberOfFirstPlaces",
        String(form.numberOfFirstPlaces || 0)
      );
      payload.append(
        "totalWinningPrizeAmount",
        String(form.totalWinningPrizeAmount || 0)
      );
      payload.append(
        "teamHighlightPhotos",
        Array.isArray(form.teamHighlightPhotos)
          ? form.teamHighlightPhotos.join(",")
          : String(form.teamHighlightPhotos || "")
      );
      payload.append(
        "teamHighlightVideos",
        Array.isArray(form.teamHighlightVideos)
          ? form.teamHighlightVideos.join(",")
          : String(form.teamHighlightVideos || "")
      );

      const res = await api.put(`/team/edit/${id}`, payload);
      toast.success(res.data?.message || "Team updated");
      await fetchTeam();
      await fetchPlayers();
    } catch (err) {
      console.error("Save team error:", err);
      const msg =
        err?.response?.data?.message ||
        err?.response?.data?.error ||
        err.message ||
        "Failed to save team";
      toast.error(msg);
    } finally {
      setLoading(false);
    }
  };

  // Add driver by NAME
  const addDriverByName = async () => {
    const name = (driverInput || "").trim();
    if (!name) return toast.warn("Enter driver name");
    try {
      setLoading(true);
      await api.put(`/team/add-player/${id}`, { name });
      setDriverInput("");
      await fetchTeam();
      toast.success("Driver name added to team");
    } catch (err) {
      console.error("Add driver by name error:", err);
      toast.error(err?.response?.data?.message || "Failed to add driver");
    } finally {
      setLoading(false);
    }
  };

  // Assign an existing player
  const assignExistingPlayer = async () => {
    if (!selectedPlayerToAssign) return toast.warn("Select a player to assign");
    try {
      setLoading(true);
      await api.put(`/team/add-player/${id}`, {
        playerId: selectedPlayerToAssign,
      });
      setSelectedPlayerToAssign("");
      await fetchPlayers();
      await fetchTeam();
      toast.success("Player assigned to team");
    } catch (err) {
      console.error("Assign existing player error:", err);
      toast.error(err?.response?.data?.message || "Failed to assign player");
    } finally {
      setLoading(false);
    }
  };

  // Unassign player
  const unassignPlayer = async (playerId, playerName) => {
    if (!playerId && !playerName) return;
    try {
      setLoading(true);
      if (playerId) {
        await api.put(`/team/delete-player/${id}`, { playerId });
      } else {
        await api.put(`/team/delete-player/${id}`, { name: playerName });
      }
      await fetchPlayers();
      await fetchTeam();
      toast.success("Player unassigned from team");
    } catch (err) {
      console.error("Unassign player error:", err);
      toast.error(err?.response?.data?.message || "Failed to unassign player");
    } finally {
      setLoading(false);
    }
  };

  // Add other member
  const addTeamMember = async () => {
    const name = (memberInput || "").trim();
    if (!name) return toast.warn("Enter member name");
    try {
      setLoading(true);
      await api.put(`/team/add-member/${id}`, { name });
      setMemberInput("");
      await fetchTeam();
      toast.success("Member added");
    } catch (err) {
      console.error("Add member error:", err);
      toast.error(err?.response?.data?.message || "Failed to add member");
    } finally {
      setLoading(false);
    }
  };

  // Remove other member
  const removeTeamMember = async (name) => {
    if (!name) return;
    try {
      setLoading(true);
      await api.put(`/team/delete-member/${id}`, { name });
      await fetchTeam();
      toast.success("Member removed");
    } catch (err) {
      console.error("Remove member error:", err);
      toast.error(err?.response?.data?.message || "Failed to remove member");
    } finally {
      setLoading(false);
    }
  };

  if (!team) {
    return (
      <div className="p-6">
        <div className="bg-white rounded-xl shadow p-6 text-center">
          Loading team details...
        </div>
      </div>
    );
  }

  return (
    <div className="p-6 max-w-6xl mx-auto">
      {/* Banner + logo */}
      <div className="relative rounded-lg overflow-hidden shadow-md">
        <div className="h-56 w-full bg-gray-100">
          {bannerPreview ? (
            <img
              src={bannerPreview}
              alt="Banner"
              className="w-full h-full object-cover"
            />
          ) : (
            <div className="w-full h-full flex items-center justify-center text-gray-400">
              No banner
            </div>
          )}
        </div>

        <div className="absolute left-6 bottom-0 transform translate-y-1/2">
          <div className="w-28 h-28 md:w-32 md:h-32 rounded-full overflow-hidden border-4 border-white shadow-lg bg-white">
            {logoPreview ? (
              <img
                src={logoPreview}
                alt="Logo"
                className="w-full h-full object-cover p-1"
              />
            ) : (
              <div className="w-full h-full flex items-center justify-center text-gray-400">
                Logo
              </div>
            )}
          </div>
        </div>
      </div>

      {/* Main area */}
      <div className="mt-16 grid grid-cols-1 md:grid-cols-3 gap-6">
        {/* Edit form */}
        <div className="md:col-span-2 bg-white rounded-xl shadow p-6">
          <h2 className="text-xl font-semibold font-bebas tracking-wider mb-4 text-center">
            Edit Team
          </h2>

          <form onSubmit={handleSave} className="space-y-4">
            {/* Banner & Logo file inputs */}
            <div>
              <label className="block text-sm font-medium mb-1">
                Banner (upload)
              </label>
              <input
                type="file"
                accept="image/*"
                onChange={onBannerFileChange}
              />
              <p className="text-xs text-gray-500 mt-1">
                Upload to replace the banner.
              </p>
            </div>

            <div>
              <label className="block text-sm font-medium mb-1">
                Team Logo (upload)
              </label>
              <input type="file" accept="image/*" onChange={onLogoFileChange} />
              <p className="text-xs text-gray-500 mt-1">
                Upload to replace the logo.
              </p>
            </div>

            {/* Basic fields */}
            <div>
              <label className="block text-sm font-medium mb-1">
                Team Name *
              </label>
              <input
                type="text"
                name="teamName"
                value={form.teamName}
                onChange={handleChange}
                className="w-full border p-2 rounded"
                required
              />
            </div>

            <div>
              <label className="block text-sm font-medium mb-1">
                Race Categories (comma separated) *
              </label>
              <input
                type="text"
                value={
                  Array.isArray(form.raceCategories)
                    ? form.raceCategories.join(", ")
                    : ""
                }
                onChange={(e) =>
                  handleArrayChangeFromString("raceCategories", e.target.value)
                }
                className="w-full border p-2 rounded"
                required
              />
            </div>

            <div>
              <label className="block text-sm font-medium mb-1">
                Sponsors (comma separated)
              </label>
              <input
                type="text"
                value={
                  Array.isArray(form.sponsors) ? form.sponsors.join(", ") : ""
                }
                onChange={(e) =>
                  handleArrayChangeFromString("sponsors", e.target.value)
                }
                className="w-full border p-2 rounded"
              />
            </div>

            <div>
              <label className="block text-sm font-medium mb-1">
                Best Achievements (comma separated)
              </label>
              <input
                type="text"
                value={
                  Array.isArray(form.bestAchievements)
                    ? form.bestAchievements.join(", ")
                    : ""
                }
                onChange={(e) =>
                  handleArrayChangeFromString(
                    "bestAchievements",
                    e.target.value
                  )
                }
                className="w-full border p-2 rounded"
              />
            </div>

            {/* Drivers/Riders management */}
            <div>
              <label className="block text-sm font-medium mb-2">
                Drivers / Riders
              </label>

              {/* assign existing player */}
              <div className="flex gap-2 items-center mb-2">
                <select
                  className="flex-1 border p-2 rounded"
                  value={selectedPlayerToAssign}
                  onChange={(e) => setSelectedPlayerToAssign(e.target.value)}
                >
                  <option value="">— Select player to assign —</option>
                  {availablePlayersToAssign.map((p) => (
                    <option key={p._id} value={p._id}>
                      {p.name} {p.raceCategory ? `(${p.raceCategory})` : ""}
                    </option>
                  ))}
                </select>
                <button
                  type="button"
                  onClick={assignExistingPlayer}
                  className="bg-indigo-600 font-bebas tracking-wider text-white px-3 py-2 rounded"
                >
                  Assign
                </button>
              </div>

              {/* add by name */}
              <div className="flex gap-2 items-center mb-3">
                <input
                  type="text"
                  placeholder="Add driver by name (not in DB)"
                  value={driverInput}
                  onChange={(e) => setDriverInput(e.target.value)}
                  onKeyDown={(e) => {
                    if (e.key === "Enter") {
                      e.preventDefault();
                      addDriverByName();
                    }
                  }}
                  className="flex-1 border p-2 rounded"
                />
                <button
                  type="button"
                  onClick={addDriverByName}
                  className="bg-green-600 font-bebas tracking-wider text-white px-5 py-2 rounded"
                >
                  Add
                </button>
              </div>

              {/* Show assigned players */}
              <div className="mb-2">
                <div className="text-sm font-medium mb-1">
                  Assigned (from players list)
                </div>
                {assignedPlayers.length ? (
                  <ul className="space-y-2">
                    {assignedPlayers.map((p) => (
                      <li
                        key={p._id}
                        className="flex justify-between items-center bg-gray-50 px-3 py-2 rounded"
                      >
                        <div>
                          <div className="font-medium">{p.name}</div>
                          <div className="text-xs text-gray-500">
                            {p.raceCategory || ""}
                          </div>
                        </div>
                        <div className="flex items-center gap-2">
                          <div className="text-sm text-gray-600">
                            Rating: {p.userRating || "N/A"}
                          </div>
                          <button
                            type="button"
                            onClick={() => unassignPlayer(p._id, p.name)}
                            className="text-xs font-bebas tracking-wider bg-red-500 text-white px-2 py-1 rounded"
                          >
                            Remove
                          </button>
                        </div>
                      </li>
                    ))}
                  </ul>
                ) : (
                  <div className="text-sm text-gray-500">
                    No players assigned to this team (from DB)
                  </div>
                )}
              </div>

              {/* Show name-only drivers */}
              <div className="mb-2">
                <div className="text-sm font-medium mb-1">
                  Other drivers (manual names)
                </div>
                <div className="flex flex-wrap gap-2">
                  {Array.isArray(team.driversRiders) &&
                  team.driversRiders.length ? (
                    team.driversRiders
                      .filter(
                        (name) =>
                          !assignedPlayers.some(
                            (p) =>
                              String(p.name).trim().toLowerCase() ===
                              String(name || "")
                                .trim()
                                .toLowerCase()
                          )
                      )
                      .map((name, idx) => (
                        <span
                          key={idx}
                          className="bg-gray-100 px-3 py-1 rounded-full flex items-center gap-2"
                        >
                          <span className="text-sm">{name}</span>
                          <button
                            type="button"
                            onClick={() => unassignPlayer(null, name)}
                            className="text-xs bg-red-500 text-white rounded-full w-5 h-5 flex items-center justify-center"
                          >
                            ×
                          </button>
                        </span>
                      ))
                  ) : (
                    <div className="text-sm text-gray-500">
                      No manual drivers listed
                    </div>
                  )}
                </div>
              </div>
            </div>

            {/* Other Members management */}
            <div>
              <label className="block text-sm font-medium mb-2">
                Other Members
              </label>
              <div className="flex gap-2 items-center mb-2">
                <input
                  type="text"
                  placeholder="Add member (e.g. John Doe (Manager))"
                  value={memberInput}
                  onChange={(e) => setMemberInput(e.target.value)}
                  onKeyDown={(e) => {
                    if (e.key === "Enter") {
                      e.preventDefault();
                      addTeamMember();
                    }
                  }}
                  className="flex-1 border p-2 rounded"
                />
                <button
                  type="button"
                  onClick={addTeamMember}
                  className="bg-green-600 font-bebas tracking-wider text-white px-5 py-2 rounded"
                >
                  Add
                </button>
              </div>

              <div>
                {Array.isArray(team.otherMembers) &&
                team.otherMembers.length ? (
                  <ul className="list-disc space-y-1 border p-2 rounded-lg border-amber-400">
                    {team.otherMembers.map((m, idx) => (
                      <li
                        key={idx}
                        className="flex justify-between items-center"
                      >
                        <span>{m}</span>
                        <button
                          type="button"
                          onClick={() => removeTeamMember(m)}
                          className="text-xs font-bebas tracking-wider bg-red-500 text-white px-2 py-1 rounded"
                        >
                          Remove
                        </button>
                      </li>
                    ))}
                  </ul>
                ) : (
                  <div className="text-sm text-gray-500">
                    No other members listed
                  </div>
                )}
              </div>
            </div>

            {/* numeric stats */}
            <div className="grid grid-cols-2 gap-4">
              <div>
                <label className="block text-sm font-medium mb-1">
                  Number of Races Participated
                </label>
                <input
                  type="number"
                  name="numberOfRaceParticipated"
                  value={form.numberOfRaceParticipated}
                  onChange={handleChange}
                  className="w-full border p-2 rounded"
                />
              </div>
              <div>
                <label className="block text-sm font-medium mb-1">
                  Number of Trophies
                </label>
                <input
                  type="number"
                  name="numberOfTrofie"
                  value={form.numberOfTrofie}
                  onChange={handleChange}
                  className="w-full border p-2 rounded"
                />
              </div>
              <div>
                <label className="block text-sm font-medium mb-1">
                  Number of First Places
                </label>
                <input
                  type="number"
                  name="numberOfFirstPlaces"
                  value={form.numberOfFirstPlaces}
                  onChange={handleChange}
                  className="w-full border p-2 rounded"
                />
              </div>
              <div>
                <label className="block text-sm font-medium mb-1">
                  Total Winning Prize Amount
                </label>
                <input
                  type="number"
                  name="totalWinningPrizeAmount"
                  value={form.totalWinningPrizeAmount}
                  onChange={handleChange}
                  className="w-full border p-2 rounded"
                />
              </div>
            </div>

            <div className="flex gap-3">
              <SubmitButton type="submit" disabled={loading}>
                {loading ? "Saving..." : "Save Changes"}
              </SubmitButton>
              <button
                type="button"
                onClick={() => navigate("/admin/participants-management")}
                className="px-4 font-bebas tracking-wider py-2 rounded border"
              >
                Back to list
              </button>
            </div>
          </form>
        </div>
      </div>
    </div>
  );
};

export default TeamDetails;
