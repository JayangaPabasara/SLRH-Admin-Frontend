import React, { useEffect, useRef, useState } from "react";
import { useParams, useNavigate } from "react-router-dom";
import api from "../../../util/api.js";
import { toast } from "react-toastify";
import { io } from "socket.io-client";

const SOCKET_URL =
  import.meta.env.MODE === "production"
    ? "https://race-backend.fly.dev"
    : "http://localhost:3000";

const LiveRaceStreamDetails = () => {
  const { id } = useParams();
  const navigate = useNavigate();

  const [race, setRace] = useState(null);
  const [loadingRace, setLoadingRace] = useState(true);

  const [creating, setCreating] = useState(false);
  const [leaderboard, setLeaderboard] = useState(null);
  const [fetchingLeaderboard, setFetchingLeaderboard] = useState(false);

  // race results state
  const [raceResults, setRaceResults] = useState([]);
  const [fetchingResults, setFetchingResults] = useState(false);
  const [savingResults, setSavingResults] = useState(false);

  // editing state for raceResult rows
  const [editingRow, setEditingRow] = useState(null);
  const [editValues, setEditValues] = useState({});

  // drag/drop
  const dragSrcId = useRef(null);

  // socket
  const socketRef = useRef(null);

  // fetch race
  const fetchRace = async () => {
    try {
      setLoadingRace(true);
      const res = await api.get(`/race/fetch/${id}`);
      const data = res.data?.data || res.data;
      if (!data) {
        toast.error("Race not found");
        return;
      }
      if (data.participants && typeof data.participants === "string") {
        try {
          data.participants = JSON.parse(data.participants);
        } catch {
          data.participants = [];
        }
      }
      setRace(data);
    } catch (err) {
      console.error("Failed to load race:", err);
      toast.error("Failed to load race");
    } finally {
      setLoadingRace(false);
    }
  };

  useEffect(() => {
    if (!id) return;
    fetchRace();
  }, [id]);

  // leaderboard API helpers
  const fetchLeaderboard = async () => {
    if (!race || !race._id) return;
    setFetchingLeaderboard(true);
    try {
      const res = await api.get(`/leaderboard/${race._id}`);
      const data = res.data?.data || res.data;
      const normalized = (Array.isArray(data) ? data : [])
        .map((d) => ({
          ...d,
          position: Number(d.position ?? 0),
          lap: String(d.lap ?? "0"),
        }))
        .sort((a, b) => (a.position || 0) - (b.position || 0));
      setLeaderboard(normalized);
    } catch (err) {
      console.error("fetchLeaderboard err", err);
      toast.error("Failed to load leaderboard");
    } finally {
      setFetchingLeaderboard(false);
    }
  };

  useEffect(() => {
    // try to load leaderboard when race loads
    if (race && race._id) fetchLeaderboard();
    // also fetch existing race results
    if (race && race._id) fetchRaceResults();
  }, [race && race._id]);

  const handleCreateLeaderboard = async () => {
    if (!race || !race._id) {
      toast.error("Invalid race");
      return;
    }
    setCreating(true);
    try {
      await api.post("/leaderboard", { raceId: race._id });
      toast.success("Leaderboard initialized, loading entries...");
      await fetchLeaderboard();
    } catch (err) {
      const msg = err?.response?.data?.message || "";
      console.error("Create leaderboard error:", err?.response || err);
      if (msg.toLowerCase().includes("already initialized")) {
        toast.info("Leaderboard already exists. Loading it.");
        await fetchLeaderboard();
      } else {
        toast.error(msg || "Failed to create leaderboard");
      }
    } finally {
      setCreating(false);
    }
  };

  const updateLeaderboardEntry = async (entryId, updateData) => {
    try {
      const res = await api.put(`/leaderboard/${entryId}`, updateData);
      const updated = res.data?.data || res.data;
      setLeaderboard((prev) => {
        if (!prev) return prev;
        return prev
          .map((p) =>
            String(p._id) === String(entryId) ? { ...p, ...updated } : p
          )
          .sort((a, b) => (a.position || 0) - (b.position || 0));
      });
      return res.data || res;
    } catch (err) {
      console.error("updateLeaderboardEntry err", err);
      throw err;
    }
  };

  // drag & drop for position
  const onDragStart = (e, draggedId) => {
    dragSrcId.current = draggedId;
    e.dataTransfer.effectAllowed = "move";
    try {
      e.dataTransfer.setData("text/plain", draggedId);
    } catch {}
  };

  const onDragOver = (e) => {
    e.preventDefault();
    e.dataTransfer.dropEffect = "move";
  };

  const onDrop = async (e, targetId) => {
    e.preventDefault();
    const srcId =
      dragSrcId.current ||
      (e.dataTransfer && e.dataTransfer.getData("text/plain"));
    if (!srcId || !targetId || !leaderboard) return;
    if (srcId === targetId) return;

    const list = [...leaderboard];
    const srcIndex = list.findIndex((r) => String(r._id) === String(srcId));
    const targetIndex = list.findIndex(
      (r) => String(r._id) === String(targetId)
    );
    if (srcIndex === -1 || targetIndex === -1) return;

    const [moved] = list.splice(srcIndex, 1);
    list.splice(targetIndex, 0, moved);

    const updatedList = list.map((item, idx) => ({
      ...item,
      position: idx + 1,
    }));

    setLeaderboard(updatedList);

    try {
      const updates = [];
      for (const item of updatedList) {
        const original = leaderboard.find(
          (o) => String(o._id) === String(item._id)
        );
        if (!original) continue;
        if (Number(original.position) !== Number(item.position)) {
          updates.push(
            api.put(`/leaderboard/${item._id}`, { position: item.position })
          );
        }
      }
      if (updates.length > 0) {
        await Promise.all(updates);
        toast.success("Positions updated");
      }
    } catch (err) {
      console.error("Failed to persist positions:", err);
      toast.error("Failed to save new positions, refreshing...");
      fetchLeaderboard();
    } finally {
      dragSrcId.current = null;
    }
  };

  // lap inline editing
  const handleLapChange = (entryId, newLap) => {
    if (!/^\d*$/.test(newLap)) return;
    setLeaderboard((prev) => {
      if (!prev) return prev;
      return prev.map((r) =>
        String(r._id) === String(entryId) ? { ...r, lap: String(newLap) } : r
      );
    });
  };

  const handleLapBlur = async (entry) => {
    if (!entry) return;
    const currentLap = Number(entry.lap || 0);
    const maxLap = Number(race?.lapCount || 0);
    if (maxLap > 0 && currentLap > maxLap) {
      toast.error(`Lap cannot exceed total laps (${maxLap}).`);
      await fetchLeaderboard();
      return;
    }
    try {
      await updateLeaderboardEntry(entry._id, {
        lap: String(entry.lap ?? "0"),
      });
      toast.success("Lap saved");
    } catch (err) {
      toast.error("Failed to save lap");
      fetchLeaderboard();
    }
  };

  // use socket.io real-time
  useEffect(() => {
    if (!race || !race._id) return;

    socketRef.current = io(SOCKET_URL, {
      transports: ["websocket", "polling"],
      path: "/socket.io",
    });

    const socket = socketRef.current;

    socket.on("connect", () => {
      try {
        socket.emit("joinRace", String(race._id));
      } catch {
        socket.emit("join", String(race._id));
      }
    });

    socket.on("leaderboardUpdated", (updated) => {
      if (!updated) return;
      setLeaderboard((prev) => {
        if (!prev) return prev;
        const id = updated._id || (updated._id === 0 ? updated._id : null);
        const byId = id ? prev.find((p) => String(p._id) === String(id)) : null;
        if (byId) {
          return prev
            .map((p) =>
              String(p._id) === String(id) ? { ...p, ...updated } : p
            )
            .sort((a, b) => (a.position || 0) - (b.position || 0));
        } else if (updated.playerId) {
          return prev
            .map((p) =>
              String(p.playerId) === String(updated.playerId)
                ? { ...p, ...updated }
                : p
            )
            .sort((a, b) => (a.position || 0) - (b.position || 0));
        }
        return prev;
      });
    });

    socket.on("connect_error", (err) => {
      console.warn("Socket connect_error:", err);
    });

    return () => {
      if (socket) {
        try {
          socket.emit("leaveRace", String(race._id));
        } catch {}
        socket.disconnect();
      }
      socketRef.current = null;
    };
  }, [race && race._id]);

  // race results: save & fetch
  const handleSaveResults = async () => {
    if (!race || !race._id) {
      toast.error("Invalid race");
      return;
    }
    if (!leaderboard || leaderboard.length === 0) {
      toast.error("Leaderboard empty — nothing to save");
      return;
    }

    setSavingResults(true);
    try {
      const res = await api.post("/race-results/save", { raceId: race._id });
      const data = res.data?.data || res.data;
      toast.success(res.data?.message || "Results saved");
      await fetchRaceResults();
    } catch (err) {
      const msg = err?.response?.data?.message || "";
      console.error("saveRaceResults err", err?.response || err);
      if (msg.toLowerCase().includes("already saved")) {
        toast.info(
          "Results already saved for this race. Loading saved results..."
        );
        await fetchRaceResults();
      } else {
        toast.error(msg || "Failed to save race results");
      }
    } finally {
      setSavingResults(false);
    }
  };

  const fetchRaceResults = async () => {
    if (!race || !race._id) return;
    setFetchingResults(true);
    try {
      const res = await api.get(`/race-results/fetch-race-result/${race._id}`);
      // normalize response
      const data = res.data?.data || res.data;
      const arr = Array.isArray(data) ? data : data?.data || [];
      setRaceResults(arr);

      console.log(leaderboard);

      // auto update status of race
      if (
        leaderboard &&
        leaderboard.length > 0 &&
        leaderboard.every((l) => l.status === "Finished") &&
        arr.length > 0
      ) {
        try {
          await api.put(`/race/update/${race._id}`, {
            liveCoverage: { streamStatus: "Ended" },
          });
          toast.info("Race marked as Ended");
        } catch (e) {
          console.error(e);
        }
      }
    } catch (err) {
      console.error("fetchRaceResults err", err);
      const status = err?.response?.status;
      if (status === 404) {
        setRaceResults([]);
      } else {
        toast.error("Failed to fetch race results");
      }
    } finally {
      setFetchingResults(false);
    }
  };

  // initialize editing values when user starts editing a row
  const startEditing = (result) => {
    setEditingRow(result._id);
    setEditValues({
      totalTime: result.totalTime ?? "",
      bestLapTime: result.bestLapTime ?? "",
    });
  };

  const cancelEditing = () => {
    setEditingRow(null);
    setEditValues({});
  };

  const handleEditChange = (field, value) => {
    setEditValues((prev) => ({ ...prev, [field]: value }));
  };

  const saveEditedResult = async (resultId) => {
    const payload = {
      ...(editValues.totalTime !== undefined && {
        totalTime: editValues.totalTime,
      }),
      ...(editValues.bestLapTime !== undefined && {
        bestLapTime: editValues.bestLapTime,
      }),
    };
    if (!payload.totalTime && !payload.bestLapTime) {
      toast.info("No changes to save");
      return;
    }
    try {
      const res = await api.put(`/race-results/${resultId}`, payload);
      const updated = res.data?.data || res.data;
      toast.success("Result updated");
      // update local state
      setRaceResults((prev) =>
        prev.map((r) =>
          String(r._id) === String(resultId) ? { ...r, ...updated } : r
        )
      );
      cancelEditing();
    } catch (err) {
      console.error("saveEditedResult err", err);
      toast.error("Failed to update result");
    }
  };

  // helper to show lap as current/total
  const displayLap = (lapValue) => {
    const current = lapValue ?? "0";
    const total = race?.lapCount ?? 0;
    return `${current}/${total}`;
  };

  const participantsFromRace = () => {
    if (!race) return [];
    if (Array.isArray(race.participants)) return race.participants;
    try {
      return JSON.parse(race.participants || "[]");
    } catch {
      return [];
    }
  };

  if (loadingRace) {
    return <div className="p-6 text-center">Loading race...</div>;
  }
  if (!race) {
    return <div className="p-6 text-center text-gray-500">Race not found</div>;
  }

  return (
    <div className="max-w-6xl mx-auto p-6 space-y-6">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-3xl font-semibold font-bebas tracking-wider">
            {race.name}
          </h1>
          <div className="text-sm font-bebas tracking-wider text-gray-600">
            {race.trackName} • {race.location} •{" "}
            {new Date(race.date).toLocaleDateString()}
          </div>
        </div>
      </div>

      {/* Video + Chat preview */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
        <div className="md:col-span-2">
          <div className="bg-black/5 rounded overflow-hidden aspect-video">
            {(() => {
              const link = race?.liveCoverage?.liveRaceLink || "";
              const extractYouTubeId = (url) => {
                if (!url) return null;
                try {
                  const re =
                    /(?:youtube\.com\/(?:watch\?(?:.*&)?v=|embed\/|v\/)|youtu\.be\/)([A-Za-z0-9_-]{11})/;
                  const m = url.match(re);
                  if (m && m[1]) return m[1];
                } catch {}
                return null;
              };
              const ytId = extractYouTubeId(link);
              if (ytId) {
                return (
                  <iframe
                    title="Live preview"
                    src={`https://www.youtube.com/embed/${ytId}?autoplay=0&rel=0`}
                    frameBorder="0"
                    allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture"
                    allowFullScreen
                    className="w-full h-full"
                  />
                );
              }
              if (link.includes("/embed/") || link.startsWith("http")) {
                return (
                  <iframe
                    title="Live preview"
                    src={link}
                    frameBorder="0"
                    allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture"
                    allowFullScreen
                    className="w-full h-full"
                  />
                );
              }
              return (
                <div className="p-6 text-center text-gray-500">
                  No live video link provided for this race.
                </div>
              );
            })()}
          </div>

          <div className="mt-3 flex items-center justify-between">
            <div className="text-sm text-gray-600">
              Status:{" "}
              <span
                className={`font-medium ${
                  race.liveCoverage?.streamStatus === "Live"
                    ? "text-green-600"
                    : "text-gray-700"
                }`}
              >
                {race.liveCoverage?.streamStatus || "Offline"}
              </span>
              {race.liveCoverage?.platform
                ? ` • ${race.liveCoverage.platform}`
                : ""}
            </div>
            <div className="text-sm text-gray-500">
              {race.liveCoverage?.scheduledDateTime
                ? `Scheduled: ${new Date(
                    race.liveCoverage.scheduledDateTime
                  ).toLocaleString()}`
                : ""}
            </div>
          </div>
        </div>

        {/* Chat embed */}
        <div>
          {race.liveCoverage?.chatEmbed &&
            (() => {
              const extractYouTubeId = (url) => {
                if (!url) return null;
                try {
                  const re =
                    /(?:youtube\.com\/(?:watch\?(?:.*&)?v=|embed\/|v\/)|youtu\.be\/)([A-Za-z0-9_-]{11})/;
                  const m = url.match(re);
                  if (m && m[1]) return m[1];
                } catch {}
                return null;
              };
              const ytId = extractYouTubeId(
                race.liveCoverage?.liveRaceLink || ""
              );
              return ytId ? (
                <div
                  className="border rounded overflow-hidden"
                  style={{ minHeight: 360 }}
                >
                  <iframe
                    title="Live chat"
                    src={`https://www.youtube.com/live_chat?v=${ytId}&embed_domain=${window.location.hostname}`}
                    frameBorder="0"
                    sandbox="allow-scripts allow-same-origin allow-popups"
                    className="w-full h-full"
                    style={{ minHeight: 360 }}
                  />
                </div>
              ) : (
                <div className="border rounded p-4 text-sm text-gray-500">
                  Chat embed not available for this platform or chat embed not
                  enabled.
                  {race.liveCoverage?.liveRaceLink && (
                    <div className="mt-2">
                      Link:{" "}
                      <a
                        href={race.liveCoverage.liveRaceLink}
                        target="_blank"
                        rel="noreferrer"
                        className="text-blue-600 underline"
                      >
                        Open stream
                      </a>
                    </div>
                  )}
                </div>
              );
            })()}
        </div>
      </div>

      {/* Participants */}
      <div className="bg-white border rounded p-4">
        <div className="flex items-center justify-between mb-3">
          <h3 className="font-semibold font-bebas tracking-wider">
            Participants
          </h3>
          <div className="flex items-center gap-2">
            <button
              onClick={handleCreateLeaderboard}
              disabled={creating}
              className="px-4 py-2 font-bebas tracking-wider bg-green-600 text-white rounded disabled:opacity-60"
            >
              {creating ? "Creating..." : "Create Leaderboard"}
            </button>

            <button
              onClick={fetchLeaderboard}
              disabled={fetchingLeaderboard}
              className="px-3 py-2 font-bebas tracking-wider bg-gray-200 rounded"
            >
              {fetchingLeaderboard ? "Loading..." : "Load Leaderboard"}
            </button>
          </div>
        </div>

        {participantsFromRace().length === 0 ? (
          <div className="text-sm text-gray-500">
            No participants added to this race.
          </div>
        ) : (
          <div className="overflow-x-auto">
            <table className="min-w-full text-sm">
              <thead>
                <tr className="text-left">
                  <th className="py-2 px-3">Start Pos</th>
                  <th className="py-2 px-3">Driver Name</th>
                  <th className="py-2 px-3">Team</th>
                </tr>
              </thead>
              <tbody>
                {participantsFromRace().map((p, idx) => (
                  <tr key={idx} className="border-t">
                    <td className="py-2 px-3">{p.startingPosition ?? "—"}</td>
                    <td className="py-2 px-3">{p.playerName ?? "—"}</td>
                    <td className="py-2 px-3">{p.teamName ?? "—"}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </div>

      {/* Leaderboard */}
      <div className="bg-white border rounded p-4">
        <div className="flex items-center justify-between mb-3">
          <h3 className="font-semibold font-bebas tracking-wider">
            Leaderboard
          </h3>
          <div className="flex items-center gap-3">
            <div className="text-sm text-gray-500">
              {leaderboard
                ? `${leaderboard.length} entries`
                : "Not initialized"}
            </div>
            <button
              onClick={handleSaveResults}
              disabled={
                savingResults || !leaderboard || leaderboard.length === 0
              }
              className="px-3 py-2 font-bebas tracking-wider bg-blue-600 text-white rounded disabled:opacity-60"
            >
              {savingResults ? "Saving..." : "Save Race Result"}
            </button>
          </div>
        </div>

        {leaderboard && leaderboard.length > 0 ? (
          <div className="overflow-x-auto">
            <table className="min-w-full text-sm">
              <thead>
                <tr className="text-left">
                  <th className="py-2 px-3">#</th>
                  <th className="py-2 px-3">Driver</th>
                  <th className="py-2 px-3">Team</th>
                  <th className="py-2 px-3">Lap</th>
                  <th className="py-2 px-3">Status</th>
                </tr>
              </thead>
              <tbody>
                {leaderboard
                  .slice()
                  .sort((a, b) => (a.position || 0) - (b.position || 0))
                  .map((row) => (
                    <tr
                      key={row._id}
                      className="border-t hover:shadow-md transition-transform transform hover:-translate-y-0.5 cursor-grab"
                      draggable
                      onDragStart={(e) => onDragStart(e, row._id)}
                      onDragOver={onDragOver}
                      onDrop={(e) => onDrop(e, row._id)}
                    >
                      <td className="py-2 px-3 font-medium">
                        {row.position ?? "—"}
                      </td>
                      <td className="py-2 px-3">{row.driverName ?? "—"}</td>
                      <td className="py-2 px-3">{row.team ?? "—"}</td>
                      <td className="py-2 px-3">
                        <div className="flex items-center gap-2">
                          <input
                            type="text"
                            value={String(row.lap ?? "0")}
                            onChange={(e) =>
                              handleLapChange(row._id, e.target.value)
                            }
                            onBlur={() => handleLapBlur(row)}
                            className="w-20 border rounded px-2 py-1 text-sm"
                          />
                          <div className="text-xs text-gray-500">{`/ ${
                            race.lapCount ?? 0
                          }`}</div>
                        </div>
                      </td>
                      <td className="py-2 px-3">
                        <select
                          value={row.status || ""}
                          onChange={async (e) => {
                            const newStatus = e.target.value;
                            try {
                              await updateLeaderboardEntry(row._id, {
                                status: newStatus,
                              });
                              toast.success("Status updated");
                            } catch (err) {
                              toast.error("Failed to update status");
                            }
                          }}
                          className="border rounded px-2 py-1 text-sm"
                        >
                          <option value="In Track">In Track</option>
                          <option value="Pit Stop">Pit Stop</option>
                          <option value="Injured">Injured</option>
                          <option value="Finished">Finished</option>
                        </select>
                      </td>
                    </tr>
                  ))}
              </tbody>
            </table>
          </div>
        ) : (
          <div className="text-sm text-gray-500">
            Leaderboard not initialized yet.
          </div>
        )}
      </div>

      {/* Race Results */}
      <div className="bg-white border rounded p-4">
        <div className="flex items-center justify-between mb-3">
          <h3 className="font-semibold font-bebas tracking-wider">
            Saved Race Results
          </h3>
          <div className="text-sm text-gray-500">
            {fetchingResults ? "Loading..." : `${raceResults.length} saved`}
          </div>
        </div>

        {fetchingResults ? (
          <div className="p-4 text-center text-gray-500">
            Loading saved results...
          </div>
        ) : raceResults.length === 0 ? (
          <div className="p-4 text-sm text-gray-500">
            No saved results for this race yet.
          </div>
        ) : (
          <div className="overflow-x-auto">
            <table className="min-w-full text-sm">
              <thead>
                <tr className="text-left">
                  <th className="py-2 px-3">Starting Pos</th>
                  <th className="py-2 px-3">Finishing Pos</th>
                  <th className="py-2 px-3">Driver</th>
                  <th className="py-2 px-3">Status</th>
                  <th className="py-2 px-3">Total Time</th>
                  <th className="py-2 px-3">Best Lap Time</th>
                  <th className="py-2 px-3">Actions</th>
                </tr>
              </thead>
              <tbody>
                {raceResults.map((r) => (
                  <tr key={r._id} className="border-t">
                    <td className="py-2 px-3">{r.startingPosition ?? "—"}</td>
                    <td className="py-2 px-3">{r.finishingPosition ?? "—"}</td>
                    <td className="py-2 px-3">{r.playerName ?? "—"}</td>
                    <td className="py-2 px-3">{r.status ?? "—"}</td>

                    {/* totalTime editable */}
                    <td className="py-2 px-3">
                      {editingRow === r._id ? (
                        <input
                          value={editValues.totalTime ?? ""}
                          onChange={(e) =>
                            handleEditChange("totalTime", e.target.value)
                          }
                          className="border rounded px-2 py-1 text-sm w-40"
                        />
                      ) : (
                        <div>{r.totalTime}</div>
                      )}
                    </td>

                    {/* bestLapTime editable */}
                    <td className="py-2 px-3">
                      {editingRow === r._id ? (
                        <input
                          value={editValues.bestLapTime ?? ""}
                          onChange={(e) =>
                            handleEditChange("bestLapTime", e.target.value)
                          }
                          className="border rounded px-2 py-1 text-sm w-40"
                        />
                      ) : (
                        <div>{r.bestLapTime}</div>
                      )}
                    </td>

                    <td className="py-2 px-3">
                      {editingRow === r._id ? (
                        <div className="flex gap-2">
                          <button
                            onClick={() => saveEditedResult(r._id)}
                            className="px-3 py-1 font-bebas tracking-wider bg-green-600 text-white rounded text-sm"
                          >
                            Save
                          </button>
                          <button
                            onClick={cancelEditing}
                            className="px-3 py-1 bg-gray-200 font-bebas tracking-wider rounded text-sm"
                          >
                            Cancel
                          </button>
                        </div>
                      ) : (
                        <div className="flex gap-2">
                          <button
                            onClick={() => startEditing(r)}
                            className="px-3 py-1 bg-blue-600 font-bebas tracking-wider text-white rounded text-sm"
                          >
                            Edit Time
                          </button>
                        </div>
                      )}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </div>
    </div>
  );
};

export default LiveRaceStreamDetails;
