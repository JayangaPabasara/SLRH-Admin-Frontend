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

    const selectedRace = races.find(r => r._id === raceId);
    const raceName = selectedRace ? selectedRace.name : raceId;
    
    if (!window.confirm(`Apply standings for race "${raceName}"?`)) return;

    // Check if race has already been applied
    if (selectedRace && selectedRace.standingsApplied) {
      toast.warning("Standings have already been applied for this race.");
      return;
    }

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

      // Refresh races to update standingsApplied status
      await fetchRaces();
      
      toast.success(res.data?.message ?? "Applied standings successfully");
    } catch (err) {
      console.error("applyForRace err", err);
      const msg = err?.response?.data?.message ?? "Failed to apply standings";
      toast.error(msg);
      
      // If it's already applied, refresh the race data
      if ((msg || "").toLowerCase().includes("already")) {
        await fetchRaces();
        await fetchStandings();
      }
    } finally {
      setApplying(false);
    }
  };

  // apply all unapplied past races
  const applyAllUnapplied = async () => {
    const unappliedRaces = races.filter((r) => !r.standingsApplied);
    
    if (unappliedRaces.length === 0) {
      toast.info("No unapplied past races found.");
      return;
    }

    if (
      !window.confirm(
        `Apply standings for ${unappliedRaces.length} unapplied race(s)? This action cannot be undone.`
      )
    ) {
      return;
    }

    setApplying(true);
    const aggregatedAwards = [];
    let successCount = 0;
    let errorCount = 0;

    try {
      for (const race of unappliedRaces) {
        try {
          const res = await api.post(`/standing/apply/${race._id}`);
          const awards = res.data?.awards ?? [];
          if (Array.isArray(awards)) {
            aggregatedAwards.push(...awards);
          }
          successCount++;
        } catch (err) {
          console.error("applyAll - race failed", race._id, err);
          errorCount++;
          
          // Don't show individual errors for each race to avoid spam
          if (errorCount === 1) {
            console.warn(`Failed to apply standings for race: ${race.name}`);
          }
        }
      }

      if (successCount > 0) {
        toast.success(`Applied standings for ${successCount} race(s).`);
        await fetchRaces();
        await fetchStandings();
        setLastAwards(aggregatedAwards);
      }

      if (errorCount > 0) {
        toast.warning(`${errorCount} race(s) failed to apply standings.`);
      }

    } catch (err) {
      console.error("applyAllUnapplied general error", err);
      toast.error("An error occurred while applying standings.");
    } finally {
      setApplying(false);
    }
  };

  // Render helpers
  const formatDate = (d) => (d ? new Date(d).toLocaleDateString() : "—");

  const getUnappliedCount = () => {
    return races.filter((r) => !r.standingsApplied).length;
  };

  return (
    <div className="max-w-6xl mx-auto p-4 sm:p-6 space-y-6">
      {/* Header Controls */}
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-3">
        <div className="flex flex-wrap gap-3">
          <button
            onClick={fetchStandings}
            disabled={loadingStandings}
            className="px-3 py-2 font-bebas tracking-wider bg-gray-200 rounded w-full sm:w-auto disabled:opacity-60"
          >
            {loadingStandings ? "Refreshing..." : "Refresh Standings"}
          </button>
          <button
            onClick={fetchRaces}
            disabled={loadingRaces}
            className="px-3 py-2 font-bebas tracking-wider bg-gray-300 rounded w-full sm:w-auto disabled:opacity-60"
          >
            {loadingRaces ? "Loading..." : "Refresh Races"}
          </button>
        </div>
        <div className="text-sm text-gray-600">
          {getUnappliedCount()} unapplied race(s) found
        </div>
      </div>

      {/* Race selector */}
      <div className="bg-white border rounded p-4 flex flex-col gap-4 md:flex-row md:items-center md:justify-between">
        <div className="flex flex-col sm:flex-row gap-3 w-full md:w-auto">
          <select
            value={selectedRaceId}
            onChange={(e) => setSelectedRaceId(e.target.value)}
            className="border rounded px-3 py-2 w-full sm:w-72"
            disabled={loadingRaces}
          >
            {loadingRaces ? (
              <option>Loading races...</option>
            ) : (
              <>
                <option value="">Select a race...</option>
                {races.length === 0 && <option disabled>No past races found</option>}
                {races.map((r) => (
                  <option key={r._id} value={r._id}>
                    {`${r.name} — ${formatDate(r.date)}${
                      r.standingsApplied ? " ✓ Applied" : " ⏳ Pending"
                    }`}
                  </option>
                ))}
              </>
            )}
          </select>

          <div className="flex flex-col sm:flex-row md:flex-row gap-3">
            <button
              onClick={() => applyForRace(selectedRaceId)}
              disabled={applying || !selectedRaceId || loadingRaces}
              className="px-4 py-2 font-bebas tracking-wider bg-blue-600 text-white rounded disabled:opacity-60 w-full sm:w-auto"
              title={
                !selectedRaceId 
                  ? "Please select a race first"
                  : races.find(r => r._id === selectedRaceId)?.standingsApplied
                    ? "This race has already been applied"
                    : "Apply standings for selected race"
              }
            >
              {applying ? "Applying..." : "Apply Selected Race"}
            </button>
            <button
              onClick={applyAllUnapplied}
              disabled={applying || getUnappliedCount() === 0 || loadingRaces}
              className="px-4 py-2 font-bebas tracking-wider bg-green-600 text-white rounded disabled:opacity-60 w-full sm:w-auto"
              title={
                getUnappliedCount() === 0
                  ? "No unapplied races available"
                  : `Apply standings for all ${getUnappliedCount()} unapplied race(s)`
              }
            >
              {applying ? "Applying..." : `Apply All Unapplied (${getUnappliedCount()})`}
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
            Awards from Last Apply ({lastAwards.length} award{lastAwards.length !== 1 ? 's' : ''})
          </h3>
          <table className="min-w-full text-sm">
            <thead>
              <tr className="text-left border-b">
                <th className="py-2 px-3 font-semibold">Player</th>
                <th className="py-2 px-3 font-semibold">Finishing Position</th>
                <th className="py-2 px-3 font-semibold">Points Awarded</th>
              </tr>
            </thead>
            <tbody>
              {lastAwards.map((a, i) => (
                <tr key={i} className="border-t hover:bg-gray-50">
                  <td className="py-2 px-3">{a.playerName ?? "—"}</td>
                  <td className="py-2 px-3 text-center">{a.finishingPosition ?? "—"}</td>
                  <td className="py-2 px-3 text-center font-medium text-green-600">
                    +{a.points ?? 0}
                  </td>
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
            {standings.length} player{standings.length !== 1 ? 's' : ''} total
          </div>
        </div>

        {loadingStandings ? (
          <div className="p-4 text-sm text-gray-500 text-center">
            Loading standings...
          </div>
        ) : standings.length === 0 ? (
          <div className="p-4 text-sm text-gray-500 text-center sm:text-left">
            No standings yet. Apply race results to generate standings.
          </div>
        ) : (
          <table className="min-w-full text-sm">
            <thead>
              <tr className="text-left border-b">
                <th className="py-2 px-3 font-semibold">Rank</th>
                <th className="py-2 px-3 font-semibold">Player</th>
                <th className="py-2 px-3 font-semibold">Total Points</th>
              </tr>
            </thead>
            <tbody>
              {standings.map((s, i) => {
                const pName = s.playerDoc?.name ?? s.playerName ?? "Unknown Player";
                const isTopThree = i < 3;
                const rankBadge = i === 0 ? "🥇" : i === 1 ? "🥈" : i === 2 ? "🥉" : "";
                
                return (
                  <tr 
                    key={s.player || s._id || i} 
                    className={`border-t hover:bg-gray-50 ${isTopThree ? 'bg-yellow-50' : ''}`}
                  >
                    <td className="py-2 px-3 font-medium">
                      {rankBadge} {i + 1}
                    </td>
                    <td className="py-2 px-3">
                      <div className="flex items-center gap-2">
                        {s.playerDoc?.profilePicture && (
                          <img 
                            src={s.playerDoc.profilePicture} 
                            alt={pName}
                            className="w-6 h-6 rounded-full object-cover"
                          />
                        )}
                        <div>
                          <div className="font-medium">{pName}</div>
                          {s.playerDoc?.teamName && (
                            <div className="text-xs text-gray-500">
                              {s.playerDoc.teamName}
                            </div>
                          )}
                        </div>
                      </div>
                    </td>
                    <td className="py-2 px-3 text-center font-bold text-lg">
                      {s.points ?? 0}
                    </td>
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