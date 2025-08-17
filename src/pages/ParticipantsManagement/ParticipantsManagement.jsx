import React, { useEffect, useState, useMemo } from "react";
import { useNavigate } from "react-router-dom";
import SearchBar from "../../components/common/SearchBar";
import Table from "../../components/common/Table";
import AddBtn from "../../components/common/AddBtn";
import FilterBtn from "../../components/common/FilterBtn";
import FilterModal from "../../components/common/FilterModal";
import api from "../../util/api.js";
import MessageModal from "../../components/common/MessageModal.jsx";
import { toast } from "react-toastify";

const ParticipantsManagement = () => {
  const navigate = useNavigate();

  // players-specific controls
  const [searchPlayers, setSearchPlayers] = useState("");
  const [showFilterPlayers, setShowFilterPlayers] = useState(false);
  const [filtersPlayers, setFiltersPlayers] = useState({});

  // teams-specific controls
  const [searchTeams, setSearchTeams] = useState("");
  const [showFilterTeams, setShowFilterTeams] = useState(false);
  const [filtersTeams, setFiltersTeams] = useState({});

  // data
  const [players, setPlayers] = useState([]);
  const [teams, setTeams] = useState([]);
  const [loadingTeams, setLoadingTeams] = useState(false);

  // delete modal
  const [showDeleteModal, setShowDeleteModal] = useState(false);
  const [itemToDelete, setItemToDelete] = useState(null);

  // stats/modals
  const [showPlayerStatsModal, setShowPlayerStatsModal] = useState(false);
  const [selectedStatsPlayer, setSelectedStatsPlayer] = useState(null);

  const [showTeamStatsModal, setShowTeamStatsModal] = useState(false);
  const [selectedTeamStats, setSelectedTeamStats] = useState(null);

  const [showTeamMembersModal, setShowTeamMembersModal] = useState(false);
  const [selectedTeamMembers, setSelectedTeamMembers] = useState(null);

  // best achievement modal
  const [showAchievementModal, setShowAchievementModal] = useState(false);
  const [achievementModalData, setAchievementModalData] = useState({
    title: "",
    items: [],
  });

  const fetchPlayers = async () => {
    try {
      const res = await api.get("/player/fetch");
      setPlayers(res.data.data || []);
    } catch (err) {
      console.error("Error fetching players:", err);
      toast.error("Failed to load players");
    }
  };

  const fetchTeams = async () => {
    setLoadingTeams(true);
    try {
      const res = await api.get("/team/fetch");
      setTeams(res.data.data || []);
    } catch (err) {
      console.error("Error fetching teams:", err);
      toast.error("Failed to load teams");
    } finally {
      setLoadingTeams(false);
    }
  };

  useEffect(() => {
    fetchPlayers();
    fetchTeams();
  }, []);

  const isPlayerOnTeam = (player, teamItem) => {
    if (!player || !teamItem) return false;
    const pTeam = player.team;

    // Normalize team name for comparison
    const teamNameNormalized = teamItem.teamName
      ? String(teamItem.teamName).trim().toLowerCase()
      : null;
    const teamIdNormalized = teamItem._id ? String(teamItem._id) : null;

    // Case 1: player.team is a string
    if (typeof pTeam === "string") {
      if (teamIdNormalized && pTeam === teamIdNormalized) return true;
      if (
        teamNameNormalized &&
        pTeam.trim().toLowerCase() === teamNameNormalized
      )
        return true;
      return false;
    }

    // Case 2: player.team is an object (populated)
    if (typeof pTeam === "object" && pTeam !== null) {
      const pTeamId =
        pTeam._id || pTeam.id || (pTeam._id && String(pTeam._id)) || null;
      const pTeamName = (pTeam.teamName || pTeam.name || "")
        .toString()
        .trim()
        .toLowerCase();

      if (pTeamId && teamIdNormalized && String(pTeamId) === teamIdNormalized)
        return true;
      if (pTeamName && teamNameNormalized && pTeamName === teamNameNormalized)
        return true;
      return false;
    }

    return false;
  };

  // Return players assigned to teamItem
  const getPlayersForTeam = (teamItem) => {
    return players.filter((p) => isPlayerOnTeam(p, teamItem));
  };

  // compute average rating for a team
  const computeTeamAvgRating = (teamItem) => {
    const members = getPlayersForTeam(teamItem);
    const ratings = members
      .map((m) => Number(m.userRating))
      .filter((r) => !Number.isNaN(r) && r > 0);
    if (!ratings.length) return null;
    return Number(
      (ratings.reduce((a, b) => a + b, 0) / ratings.length).toFixed(1)
    );
  };

  const getPlayerCategories = (player) => {
    const rc = player?.raceCategory;
    if (!rc) return [];

    if (Array.isArray(rc)) {
      return rc
        .flatMap((item) => (item ? item.toString().split(",") : []))
        .map((s) => s.trim())
        .filter(Boolean);
    }

    if (typeof rc === "string") {
      const trimmed = rc.trim();
      if (trimmed.startsWith("[") || trimmed.startsWith('["')) {
        try {
          const parsed = JSON.parse(trimmed);
          if (Array.isArray(parsed)) {
            return parsed
              .flatMap((item) => (item ? item.toString().split(",") : []))
              .map((s) => s.trim())
              .filter(Boolean);
          }
        } catch (err) {}
      }

      return trimmed
        .split(",")
        .map((s) => s.trim())
        .filter(Boolean);
    }

    return [String(rc).trim()].filter(Boolean);
  };

  // parse achievements array
  const parseAchievements = (arrLike) => {
    if (!arrLike) return [];
    if (Array.isArray(arrLike) && arrLike.length) {
      const first = arrLike[0];
      try {
        if (typeof first === "string" && first.trim().startsWith("[")) {
          const parsed = JSON.parse(first);
          if (Array.isArray(parsed))
            return parsed
              .map((x) =>
                String(x)
                  .replace(/^\["?|"?\]$/g, "")
                  .trim()
              )
              .filter(Boolean);
        }
      } catch (err) {}
      return arrLike
        .map((x) =>
          String(x)
            .replace(/^\["?|"?\]$/g, "")
            .trim()
        )
        .filter(Boolean);
    }
    return [];
  };

  // PLAYER table
  const filteredPlayers = players.filter((player) => {
    const matchesSearch =
      !searchPlayers ||
      player.name?.toLowerCase().includes(searchPlayers.toLowerCase());
    const matchesName =
      !filtersPlayers.name ||
      player.name?.toLowerCase().includes(filtersPlayers.name.toLowerCase());
    const matchesAge =
      !filtersPlayers.age || player.age === Number(filtersPlayers.age);
    const matchesCategory =
      !filtersPlayers.raceCategory ||
      player.raceCategory === filtersPlayers.raceCategory;
    const matchesTeam =
      !filtersPlayers.team ||
      String(player.team) === String(filtersPlayers.team) ||
      (typeof player.team === "object" &&
        (player.team._id === filtersPlayers.team ||
          player.team.teamName === filtersPlayers.team));
    const matchesRating =
      !filtersPlayers.userRating ||
      player.userRating >= filtersPlayers.userRating;
    return (
      matchesSearch &&
      matchesName &&
      matchesAge &&
      matchesCategory &&
      matchesTeam &&
      matchesRating
    );
  });

  const playerTableData = filteredPlayers.map((p) => {
    const achievementsArr = parseAchievements(p.bestAchievements);

    return {
      name: p.name,
      "user rating": p.userRating || "N/A",
      "best achievement": achievementsArr.length ? (
        <button
          onClick={() => {
            setAchievementModalData({
              title: `${p.name} — Best Achievements`,
              items: achievementsArr,
            });
            setShowAchievementModal(true);
          }}
          className="px-3 py-1 text-sm font-bebas tracking-wider font-medium text-white bg-indigo-600 rounded hover:bg-indigo-700"
        >
          View
        </button>
      ) : (
        <span className="text-sm text-roboto text-gray-500">N/A</span>
      ),
      "race category": p.raceCategory || "N/A",
      statics: (
        <button
          onClick={() => {
            setSelectedStatsPlayer(p);
            setShowPlayerStatsModal(true);
          }}
          className="px-3 py-1 text-sm font-medium font-bebas tracking-wider text-white bg-blue-600 rounded hover:bg-blue-700"
        >
          View
        </button>
      ),
      team: p.teamName || "N/A",
      _id: p._id,
    };
  });

  const playerHeaders = [
    "Name",
    "User Rating",
    "Best Achievement",
    "Race Category",
    "Statics",
    "Team",
  ];

  // TEAM table
  const allRaceCategories = useMemo(() => {
    const setC = new Set();
    teams.forEach((t) => {
      if (Array.isArray(t.raceCategories))
        t.raceCategories.forEach((c) => setC.add(c));
    });
    return Array.from(setC);
  }, [teams]);

  const allPlayerRaceCategories = useMemo(() => {
    const setC = new Set();
    players.forEach((p) => {
      const arr = getPlayerCategories(p);
      arr.forEach((cat) => setC.add(cat));
    });
    return Array.from(setC).sort((a, b) => a.localeCompare(b));
  }, [players]);

  const allTeamNames = useMemo(() => teams.map((t) => t.teamName), [teams]);

  const filteredTeams = teams.filter((team) => {
    const matchesSearch =
      !searchTeams ||
      team.teamName?.toLowerCase().includes(searchTeams.toLowerCase());
    const matchesRaceCategory =
      !filtersTeams.raceCategory ||
      (Array.isArray(team.raceCategories) &&
        team.raceCategories.includes(filtersTeams.raceCategory));
    const matchesTeamName =
      !filtersTeams.team || team.teamName === filtersTeams.team;
    const avgRating = computeTeamAvgRating(team);
    const matchesRating =
      !filtersTeams.userRating ||
      (avgRating !== null && avgRating >= Number(filtersTeams.userRating));
    return (
      matchesSearch && matchesRaceCategory && matchesTeamName && matchesRating
    );
  });

  const teamTableData = filteredTeams.map((t) => {
    const avgRating = computeTeamAvgRating(t);
    const bestAchievementsArr = parseAchievements(t.bestAchievements);

    return {
      name: t.teamName,
      "user rating": avgRating !== null ? avgRating : "N/A",
      "best achievement": bestAchievementsArr.length ? (
        <button
          onClick={() => {
            setAchievementModalData({
              title: `${t.teamName} — Best Achievements`,
              items: bestAchievementsArr,
            });
            setShowAchievementModal(true);
          }}
          className="px-3 py-1 text-sm font-bebas tracking-wider font-medium text-white bg-indigo-600 rounded hover:bg-indigo-700"
        >
          View
        </button>
      ) : (
        <span className="text-sm text-gray-500">N/A</span>
      ),
      "race category": Array.isArray(t.raceCategories)
        ? t.raceCategories.join(", ")
        : "N/A",
      statics: (
        <button
          onClick={() => {
            setSelectedTeamStats(t);
            setShowTeamStatsModal(true);
          }}
          className="px-3 py-1 text-sm font-bebas tracking-wider font-medium text-white bg-blue-600 rounded hover:bg-blue-700"
        >
          View
        </button>
      ),
      team: (
        <button
          onClick={() => {
            const assignedPlayers = getPlayersForTeam(t);

            const drivers = Array.isArray(t.driversRiders)
              ? t.driversRiders.map((d) => String(d).trim())
              : [];
            const others = Array.isArray(t.otherMembers)
              ? t.otherMembers.map((m) => String(m).trim())
              : [];

            // dedupe names
            const combinedNames = [
              ...assignedPlayers.map((p) => p.name),
              ...drivers,
              ...others,
            ].filter(Boolean);
            const deduped = Array.from(new Set(combinedNames));

            setSelectedTeamMembers({
              team: t,
              players: assignedPlayers,
              drivers,
              others,
              names: deduped,
            });
            setShowTeamMembersModal(true);
          }}
          className="px-3 py-1 text-sm font-medium font-bebas tracking-wider text-white bg-indigo-600 rounded hover:bg-indigo-700"
        >
          View
        </button>
      ),
      _id: t._id,
    };
  });

  const teamHeaders = [
    "Name",
    "User Rating",
    "Best Achievement",
    "Race Category",
    "Statics",
    "Team",
  ];

  const handleDeleteClick = (row, type = "player") => {
    setItemToDelete({ type, data: row });
    setShowDeleteModal(true);
  };

  const confirmDelete = async () => {
    if (!itemToDelete) return;
    try {
      if (itemToDelete.type === "player") {
        await api.delete(`/player/delete/${itemToDelete.data._id}`);
        toast.success("Player deleted successfully.");
        fetchPlayers();
      } else {
        await api.delete(`/team/delete/${itemToDelete.data._id}`);
        toast.success("Team deleted successfully.");
        fetchTeams();
      }
    } catch (err) {
      console.error("Delete error:", err);
      toast.error("Failed to delete");
    } finally {
      setShowDeleteModal(false);
      setItemToDelete(null);
    }
  };

  const cancelDelete = () => {
    setShowDeleteModal(false);
    setItemToDelete(null);
  };

  const onPlayerRowClick = (row) => {
    if (row && row._id) navigate(`/admin/player-details/${row._id}`);
  };
  const onTeamRowClick = (row) => {
    if (row && row._id) navigate(`/admin/team-details/${row._id}`);
  };

  return (
    <div className="p-6 space-y-8">
      {/* Players card */}
      <div className="bg-white shadow-md rounded-xl p-6">
        <h1 className="text-2xl font-bebas font-bold text-gray-800 mb-6 border-b pb-2 border-gray-200">
          Driver and Riders
        </h1>

        <div className="flex flex-col gap-3 md:flex-row md:items-center md:justify-between">
          <div className="w-full md:w-auto">
            <AddBtn
              label="Add New Participant"
              onClick={() => navigate("/admin/add-player")}
            />
          </div>

          <FilterBtn onClick={() => setShowFilterPlayers(true)} />
          <SearchBar
            searchTerm={searchPlayers}
            onChange={(e) => setSearchPlayers(e.target.value)}
            className="w-full md:w-64"
          />
        </div>

        <FilterModal
          isOpen={showFilterPlayers}
          onClose={() => setShowFilterPlayers(false)}
          onApply={() => setShowFilterPlayers(false)}
          onClear={() => setFiltersPlayers({})}
          filters={filtersPlayers}
          setFilters={setFiltersPlayers}
          filterConfig={[
            {
              key: "raceCategory",
              label: "Race Category",
              type: "select",
              options: ["Beginner", "Amateur", "Pro", "Elite"],
            },
            {
              key: "team",
              label: "Team",
              type: "select",
              options: allTeamNames.length ? allTeamNames : ["Red Riders"],
            },
            {
              key: "userRating",
              label: "User Rating",
              type: "slider",
              min: 1,
              max: 5,
            },
          ]}
        />

        <div className="mt-4">
          <Table
            headers={playerHeaders}
            data={playerTableData}
            onEdit={(row) => navigate(`/admin/player-details/${row._id}`)}
            onDelete={(row) => handleDeleteClick(row, "player")}
            onRowClick={onPlayerRowClick}
          />
        </div>

        <MessageModal
          isOpen={showDeleteModal && itemToDelete?.type === "player"}
          onClose={cancelDelete}
          onConfirm={confirmDelete}
        />

        {/* Player Stats Modal */}
        {showPlayerStatsModal && selectedStatsPlayer && (
          <div
            className="fixed inset-0 z-50 flex items-center justify-center"
            style={{ backgroundColor: "rgba(0,0,0,0.5)" }}
          >
            <div className="bg-white rounded-lg shadow-lg p-6 w-full max-w-md">
              <h2 className="text-xl font-bold mb-4 text-center">
                Player Statistics
              </h2>
              <div className="space-y-2 font-roboto">
                <div>
                  <strong>⭐ Races Participated:</strong>{" "}
                  {selectedStatsPlayer.numberOfRacesParticipated || 0}
                </div>
                <div>
                  <strong>⭐ First Place Finishes:</strong>{" "}
                  {selectedStatsPlayer.numberOfFirstPlaces || 0}
                </div>
                <div>
                  <strong>⭐ Total Trophies:</strong>{" "}
                  {selectedStatsPlayer.numberOfTrophies || 0}
                </div>
                <div>
                  <strong>⭐ Total Winning Prize:</strong> රු{" "}
                  {selectedStatsPlayer.totalWinningPrizeAmount || 0}.00
                </div>
              </div>
              <div className="text-center mt-6">
                <button
                  onClick={() => setShowPlayerStatsModal(false)}
                  className="px-4 py-2 bg-red-600 text-white rounded"
                >
                  Close
                </button>
              </div>
            </div>
          </div>
        )}
      </div>

      {/* Teams card */}
      <div className="bg-white shadow-md rounded-xl p-6">
        <h1 className="text-2xl font-bebas font-bold text-gray-800 border-b pb-2 border-gray-200 mb-5">
          Teams
        </h1>
        <div className="flex flex-col gap-3 md:flex-row md:items-center md:justify-between">
          <div className="w-full md:w-auto">
            <AddBtn
              label="Add New Team"
              onClick={() => navigate("/admin/add-team")}
            />
          </div>
          <FilterBtn onClick={() => setShowFilterTeams(true)} />
          <SearchBar
            searchTerm={searchTeams}
            onChange={(e) => setSearchTeams(e.target.value)}
          />
        </div>

        <FilterModal
          isOpen={showFilterTeams} 
          onClose={() => setShowFilterTeams(false)} 
          onApply={() => setShowFilterTeams(false)} 
          onClear={() => setFiltersTeams({})} 
          filters={filtersTeams} 
          setFilters={setFiltersTeams}
          filterConfig={[
            {
              key: "raceCategory",
              label: "Race Category",
              type: "select",
              options:
                allRaceCategories.length > 0 ? allRaceCategories : ["N/A"],
            },
            {
              key: "userRating",
              label: "User Rating",
              type: "slider",
              min: 1,
              max: 5,
            },
          ]}
        />

        <div className="mt-4">
          <Table
            headers={teamHeaders}
            data={teamTableData}
            onEdit={(row) => navigate(`/admin/team-details/${row._id}`)}
            onDelete={(row) => handleDeleteClick(row, "team")}
            onRowClick={onTeamRowClick}
          />
        </div>

        <MessageModal
          isOpen={showDeleteModal && itemToDelete?.type === "team"}
          onClose={cancelDelete}
          onConfirm={confirmDelete}
        />

        {/* Team Stats Modal */}
        {showTeamStatsModal && selectedTeamStats && (
          <div
            className="fixed inset-0 z-50 flex items-center justify-center"
            style={{ backgroundColor: "rgba(0,0,0,0.5)" }}
          >
            <div className="bg-white rounded-lg shadow-lg p-6 w-full max-w-md">
              <h2 className="text-xl font-bold mb-4 text-center">
                Team Statistics — {selectedTeamStats.teamName}
              </h2>
              <div className="space-y-2">
                <div>
                  <strong>⭐ Races Participated:</strong>{" "}
                  {selectedTeamStats.numberOfRaceParticipated || 0}
                </div>
                <div>
                  <strong>⭐ First Place Finishes:</strong>{" "}
                  {selectedTeamStats.numberOfFirstPlaces || 0}
                </div>
                <div>
                  <strong>⭐ Total Trophies:</strong>{" "}
                  {selectedTeamStats.numberOfTrofie || 0}
                </div>
                <div>
                  <strong>⭐ Total Winning Prize:</strong> රු{" "}
                  {selectedTeamStats.totalWinningPrizeAmount || 0}.00
                </div>
              </div>
              <div className="text-center mt-6">
                <button
                  onClick={() => setShowTeamStatsModal(false)}
                  className="px-4 py-2 bg-red-600 hover:bg-red-700 text-white rounded"
                >
                  Close
                </button>
              </div>
            </div>
          </div>
        )}

        {/* Team Members Modal */}
        {showTeamMembersModal && selectedTeamMembers && (
          <div
            className="fixed inset-0 z-50 flex items-center justify-center"
            style={{ backgroundColor: "rgba(0,0,0,0.5)" }}
          >
            <div className="bg-white rounded-lg shadow-lg p-6 w-full max-w-2xl">
              <div className="flex justify-between items-center">
                <h2 className="text-xl font-bold text-center">
                  Team: {selectedTeamMembers.team.teamName}
                </h2>
              </div>

              <div className="mt-4 grid grid-cols-2 gap-6">
                <div>
                  <h3 className="font-semibold mb-2">Drivers</h3>
                  {Array.isArray(selectedTeamMembers.drivers) &&
                  selectedTeamMembers.drivers.length ? (
                    <ul className="list-disc ml-5 space-y-1">
                      {selectedTeamMembers.drivers.map((d, idx) => (
                        <li key={idx}>{d}</li>
                      ))}
                    </ul>
                  ) : (
                    <p className="text-sm text-gray-500">No drivers listed.</p>
                  )}
                </div>

                <div>
                  <h3 className="font-semibold mb-2">Other Members</h3>
                  {Array.isArray(selectedTeamMembers.others) &&
                  selectedTeamMembers.others.length ? (
                    <ul className="list-disc ml-5 space-y-1">
                      {selectedTeamMembers.others.map((m, idx) => (
                        <li key={idx}>{m}</li>
                      ))}
                    </ul>
                  ) : (
                    <p className="text-sm text-gray-500">
                      No other members listed.
                    </p>
                  )}
                </div>
              </div>

              <div className="text-center mt-6">
                <button
                  onClick={() => setShowTeamMembersModal(false)}
                  className="px-4 py-2 bg-red-600 text-white rounded hover:bg-red-700 cursor-pointer"
                >
                  Close
                </button>
              </div>
            </div>
          </div>
        )}
      </div>

      {showAchievementModal && achievementModalData && (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center"
          style={{ backgroundColor: "rgba(0,0,0,0.5)" }}
        >
          <div className="bg-white rounded-lg shadow-lg p-6 w-full max-w-lg">
            <div className="flex items-start justify-between">
              <h2 className="text-xl font-bold">
                {achievementModalData.title}
              </h2>
            </div>

            <div className="mt-4">
              {achievementModalData.items &&
              achievementModalData.items.length ? (
                <ul className="list-decimal ml-6 space-y-2">
                  {achievementModalData.items.map((a, idx) => (
                    <li key={idx} className="break-words">
                      {a}
                    </li>
                  ))}
                </ul>
              ) : (
                <p className="text-sm text-gray-500">
                  No achievements available.
                </p>
              )}
            </div>

            <div className="flex justify-center mt-6">
              <button
                type="button"
                aria-label="Close achievements modal"
                onClick={() => setShowAchievementModal(false)}
                className="px-4 py-2 bg-red-600 text-white rounded cursor-pointer"
              >
                Close
              </button>
            </div>
          </div>
        </div>
      )}

      {/* Delete confirmation */}
      <MessageModal
        isOpen={showDeleteModal}
        onClose={cancelDelete}
        onConfirm={confirmDelete}
      />
    </div>
  );
};

export default ParticipantsManagement;
