import React, { useEffect, useState } from "react";
import api from "../../../util/api.js";
import { toast } from "react-toastify";

const StandingBoard = () => {
  const [standings, setStandings] = useState([]);
  const [loadingStandings, setLoadingStandings] = useState(false);

  const [races, setRaces] = useState([]);
  const [loadingRaces, setLoadingRaces] = useState(false);

  const [selectedRaceId, setSelectedRaceId] = useState("");
  const [applying, setApplying] = useState(false);

  const [lastAwards, setLastAwards] = useState([]);

  useEffect(() => {
    fetchStandings();
    fetchRaces();
  }, []);

  const fetchStandings = async () => {
    setLoadingStandings(true);
    try {
      const res = await api.get("/standing");
      const data = res.data?.data ?? res.data;
      setStandings(Array.isArray(data) ? data : data?.standings ?? []);
    } catch (err) {
      console.error("fetchStandings err", err);
      toast.error("Failed to load standings");
    } finally {
      setLoadingStandings(false);
    }
  };

  const fetchRaces = async () => {
    setLoadingRaces(true);
    try {
      const res = await api.get("/race/fetch");
      const raw = res.data?.data ?? res.data;
      const now = new Date();
      const pastRaces = (Array.isArray(raw) ? raw : []).filter((r) => {
        const d = r.date ? new Date(r.date) : null;
        return d && d <= now;
      });
      pastRaces.sort((a, b) => new Date(b.date) - new Date(a.date));
      setRaces(pastRaces);
      if (pastRaces.length > 0 && !selectedRaceId) {
        setSelectedRaceId(pastRaces[0]._id);
      }
    } catch (err) {
      console.error("fetchRaces err", err);
      toast.error("Failed to load races");
    } finally {
      setLoadingRaces(false);
    }
  };

  // apply standings for single race
  const applyForRace = async (raceId) => {
    if (!raceId) {
      toast.info("Select a race first.");
      return;
    }
    if (!window.confirm(`Apply standings for race ${raceId}?`)) return;

    setApplying(true);
    try {
      const res = await api.post(`/standing/apply/${raceId}`);
      const awards = res.data?.awards ?? res.data?.data?.awards ?? [];
      const standingsFromRes = res.data?.standings ?? res.data?.data ?? null;

      setLastAwards(Array.isArray(awards) ? awards : []);
      if (Array.isArray(standingsFromRes) && standingsFromRes.length > 0) {
        setStandings(standingsFromRes);
      } else {
        await fetchStandings();
      }
      toast.success(res.data?.message ?? "Applied standings");
    } catch (err) {
      console.error("applyForRace err", err);
      const msg = err?.response?.data?.message ?? "Failed to apply standings";
      toast.error(msg);
      if ((msg || "").toLowerCase().includes("already")) {
        await fetchStandings();
      }
    } finally {
      setApplying(false);
    }
  };

  // apply all unapplied past races
  const applyAllUnapplied = async () => {
    if (
      !window.confirm(
        "Apply standings for all past races that haven't been applied yet?"
      )
    )
      return;

    const toApply = races.filter((r) => !r.standingsApplied).map((r) => r._id);
    if (toApply.length === 0) {
      toast.info("No unapplied past races found.");
      return;
    }

    setApplying(true);
    const aggregatedAwards = [];
    try {
      for (const raceId of toApply) {
        try {
          const res = await api.post(`/standing/apply/${raceId}`);
          const awards = res.data?.awards ?? [];
          if (Array.isArray(awards)) aggregatedAwards.push(...awards);
        } catch (err) {
          console.error("applyAll - race failed", raceId, err);
        }
      }
      toast.success("Applied standings for available races.");
      await fetchRaces();
      await fetchStandings();
      setLastAwards(aggregatedAwards);
    } finally {
      setApplying(false);
    }
  };

  // Render helpers
  const formatDate = (d) => (d ? new Date(d).toLocaleDateString() : "—");

  return (
    <div className="max-w-6xl mx-auto p-4 sm:p-6 space-y-6">
      {/* Header Controls */}
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-3">
        <div className="flex flex-wrap gap-3">
          <button
            onClick={fetchStandings}
            disabled={loadingStandings}
            className="px-3 py-2 font-bebas tracking-wider bg-gray-200 rounded w-full sm:w-auto"
          >
            {loadingStandings ? "Refreshing..." : "Refresh"}
          </button>
        </div>
      </div>

      {/* Race selector */}
      <div className="bg-white border rounded p-4 flex flex-col gap-4 md:flex-row md:items-center md:justify-between">
        <div className="flex flex-col sm:flex-row gap-3 w-full md:w-auto">
          <select
            value={selectedRaceId}
            onChange={(e) => setSelectedRaceId(e.target.value)}
            className="border rounded px-3 py-2 w-full sm:w-72"
          >
            {loadingRaces ? (
              <option>Loading races...</option>
            ) : (
              <>
                {races.length === 0 && <option>No past races found</option>}
                {races.map((r) => (
                  <option key={r._id} value={r._id}>
                    {`${r.name} — ${formatDate(r.date)}${
                      r.standingsApplied ? " (applied)" : ""
                    }`}
                  </option>
                ))}
              </>
            )}
          </select>

          <div className="flex flex-col sm:flex-row md:flex-row gap-3">
            <button
              onClick={() => applyForRace(selectedRaceId)}
              disabled={applying || !selectedRaceId}
              className="px-4 py-2 font-bebas tracking-wider bg-blue-600 text-white rounded disabled:opacity-60 w-full sm:w-auto"
            >
              {applying ? "Applying..." : "Apply Selected Race"}
            </button>
            <button
              onClick={applyAllUnapplied}
              disabled={
                applying ||
                races.filter((r) => !r.standingsApplied).length === 0
              }
              className="px-4 py-2 font-bebas tracking-wider bg-green-600 text-white rounded disabled:opacity-60 w-full sm:w-auto"
            >
              Apply All Unapplied
            </button>
          </div>
        </div>

        <div className="text-xs sm:text-sm text-gray-600 text-center sm:text-left">
          Choose a past race from the list.
        </div>
      </div>

      {/* Awards Table */}
      {lastAwards && lastAwards.length > 0 && (
        <div className="bg-white border rounded p-4 overflow-x-auto">
          <h3 className="font-semibold mb-2 text-base sm:text-lg">
            Awards from Last Apply
          </h3>
          <table className="min-w-full text-sm">
            <thead>
              <tr className="text-left">
                <th className="py-2 px-3">Player</th>
                <th className="py-2 px-3">Finishing Pos</th>
                <th className="py-2 px-3">Points</th>
              </tr>
            </thead>
            <tbody>
              {lastAwards.map((a, i) => (
                <tr key={i} className="border-t">
                  <td className="py-2 px-3">{a.playerName ?? "—"}</td>
                  <td className="py-2 px-3">{a.finishingPosition ?? "—"}</td>
                  <td className="py-2 px-3">{a.points ?? 0}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}

      {/* Standings Table */}
      <div className="bg-white border rounded p-4 overflow-x-auto">
        <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between mb-3 gap-2">
          <h3 className="font-semibold text-base sm:text-lg">
            Global Standings
          </h3>
          <div className="text-sm text-gray-500">
            {standings.length} players
          </div>
        </div>

        {standings.length === 0 ? (
          <div className="p-4 text-sm text-gray-500 text-center sm:text-left">
            No standings yet.
          </div>
        ) : (
          <table className="min-w-full text-sm">
            <thead>
              <tr className="text-left">
                <th className="py-2 px-3">Rank</th>
                <th className="py-2 px-3">Player</th>
                <th className="py-2 px-3">Points</th>
              </tr>
            </thead>
            <tbody>
              {standings.map((s, i) => {
                const pName = s.playerDoc?.name ?? s.playerName ?? "—";
                return (
                  <tr key={s.player || s._id || i} className="border-t">
                    <td className="py-2 px-3 font-medium">{i + 1}</td>
                    <td className="py-2 px-3">{pName}</td>
                    <td className="py-2 px-3">{s.points ?? 0}</td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        )}
      </div>
    </div>
  );
};

export default StandingBoard;
