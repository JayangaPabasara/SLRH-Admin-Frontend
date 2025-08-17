import React, { useEffect, useMemo, useState } from "react";
import { useNavigate } from "react-router-dom";
import api from "../../../util/api.js";
import Table from "../../../components/common/Table";
import AddBtn from "../../../components/common/AddBtn";
import FilterBtn from "../../../components/common/FilterBtn";
import FilterModal from "../../../components/common/FilterModal";
import SearchBar from "../../../components/common/SearchBar";
import { toast } from "react-toastify";
import MessageModal from "../../../components/common/MessageModal.jsx";

const RaceList = () => {
  const navigate = useNavigate();

  const [races, setRaces] = useState([]);
  const [loading, setLoading] = useState(true);

  // Delete modal
  const [deleteModal, setDeleteModal] = useState({
    open: false,
    race: null,
  });

  // Participant modal
  const [participantsModal, setParticipantsModal] = useState({
    open: false,
    raceName: "",
    participants: [],
  });

  // Search & filter UI
  const [searchTerm, setSearchTerm] = useState("");
  const [filterModalOpen, setFilterModalOpen] = useState(false);

  const [filters, setFilters] = useState({
    season: "",
    category: "",
    location: "",
    date: "",
    startTime: "",
  });

  const [stagingFilters, setStagingFilters] = useState(filters);

  useEffect(() => {
    fetchRaces();
  }, []);

  useEffect(() => {
    if (filterModalOpen) {
      setStagingFilters(filters);
    }
  }, [filterModalOpen, filters]);

  const fetchRaces = async () => {
    try {
      setLoading(true);
      const res = await api.get("/race/fetch");
      const list = Array.isArray(res.data?.data) ? res.data.data : res.data;
      setRaces(list || []);
    } catch (err) {
      console.error("Failed to fetch races:", err);
      toast.error("Failed to fetch races.");
    } finally {
      setLoading(false);
    }
  };

  // derive unique options for select fields from returned races
  const filterOptions = useMemo(() => {
    const seasons = new Set();
    const categories = new Set();
    const locations = new Set();

    races.forEach((r) => {
      if (r.season) seasons.add(r.season);
      if (r.category) categories.add(r.category);
      if (r.location) locations.add(r.location);
    });

    return {
      seasons: Array.from(seasons).sort(),
      categories: Array.from(categories).sort(),
      locations: Array.from(locations).sort(),
    };
  }, [races]);

  const filteredRaces = useMemo(() => {
    const term = (searchTerm || "").trim().toLowerCase();

    return races.filter((r) => {
      if (term) {
        const name = (r.name || "").toLowerCase();
        if (!name.includes(term)) return false;
      }

      // season
      if (filters.season) {
        if ((r.season || "") !== filters.season) return false;
      }

      // category
      if (filters.category) {
        if ((r.category || "") !== filters.category) return false;
      }

      // location
      if (filters.location) {
        if ((r.location || "") !== filters.location) return false;
      }

      // date (compare YYYY-MM-DD)
      if (filters.date) {
        const rDate = r.date
          ? new Date(r.date).toISOString().split("T")[0]
          : "";
        if (rDate !== filters.date) return false;
      }

      // startTime
      if (filters.startTime) {
        const rTime = r.startTime || "";
        if (!rTime.startsWith(filters.startTime)) return false;
      }

      return true;
    });
  }, [races, searchTerm, filters]);

  // Format rows for Table
  const makeRows = (raceList) =>
    raceList.map((race) => {
      const dateStr = race.date ? new Date(race.date).toLocaleDateString() : "";
      const startTimeStr = race.startTime || "";

      const participantCell = (
        <button
          type="button"
          onClick={() =>
            openParticipantsModal(
              race.name || "Participants",
              race.participants || []
            )
          }
          className="px-3 py-1 bg-blue-600 font-bebas tracking-wider text-white hover:bg-blue-700 rounded text-sm cursor-pointer"
        >
          View
        </button>
      );

      // SAFE access to liveCoverage + default
      const status = race.liveCoverage?.streamStatus || "Offline";

      const statusBadge = (
        <span
          className={`inline-block px-2 py-1 text-sm rounded-full font-medium ${
            status === "Live"
              ? "bg-green-100 text-green-800"
              : status === "Schedule"
              ? "bg-blue-100 text-blue-800"
              : "bg-red-100 text-gray-800"
          }`}
        >
          {status}
        </span>
      );

      return {
        __race: race,
        "race name": race.name || "",
        location: race.location || "",
        season: race.season || "",
        date: dateStr,
        "start time": startTimeStr,
        status: statusBadge,
        participant: participantCell,
      };
    });

  const openParticipantsModal = (raceName, participants) => {
    setParticipantsModal({
      open: true,
      raceName,
      participants: participants || [],
    });
  };

  const closeParticipantsModal = () => {
    setParticipantsModal({ open: false, raceName: "", participants: [] });
  };

  const handleEdit = (row) => {
    const race = row.__race;
    if (!race || !race._id) {
      toast.error("Unable to edit: missing race id.");
      return;
    }
    navigate(`/admin/race/edit-race/${race._id}`);
  };

  const handleDelete = async (row) => {
    const race = row.__race;
    if (!race || !race._id) {
      toast.error("Unable to delete: missing race id.");
      return;
    }

    // prevent delete unless status is Offline
    const status = race.liveCoverage?.streamStatus || "Offline";
    if (status !== "Offline") {
      toast.error(
        `Cannot delete a race in "${status}" state. Only Offline races can be deleted.`
      );
      return;
    }

    setDeleteModal({ open: true, race });
  };

  const confirmDelete = async () => {
    const { race } = deleteModal;
    try {
      await api.delete(`/race/delete/${race._id}`);
      toast.success("Race deleted Successfull.");
      fetchRaces();
    } catch (err) {
      console.error("Delete failed:", err);
      const msg = err?.response?.data?.message || "Failed to delete race";
      toast.error(msg);
    } finally {
      setDeleteModal({ open: false, race: null });
    }
  };

  // Filter modal handlers
  const handleOpenFilter = () => setFilterModalOpen(true);
  const handleCloseFilter = () => {
    setStagingFilters(filters);
    setFilterModalOpen(false);
  };

  const handleApplyFilters = () => {
    setFilters(stagingFilters);
    setFilterModalOpen(false);
  };

  const handleClearFilters = () => {
    const cleared = {
      season: "",
      category: "",
      location: "",
      date: "",
      startTime: "",
    };
    setStagingFilters(cleared);
    setFilters(cleared);
    setFilterModalOpen(false);
  };

  return (
    <div className="p-6">
      <div className="flex flex-col md:flex-row md:items-center md:justify-between gap-4 mb-6">
        <div className="flex items-center gap-3">
          <AddBtn
            onClick={() => navigate("/admin/race/add-new-race")}
            label="Add New Race"
          />
        </div>
        <FilterBtn onClick={handleOpenFilter} />
        <div className="flex items-center gap-3">
          <SearchBar
            searchTerm={searchTerm}
            onChange={(e) => setSearchTerm(e.target.value)}
          />
        </div>
      </div>

      {loading ? (
        <div className="text-center py-20">Loading races...</div>
      ) : filteredRaces.length === 0 ? (
        <div className="text-center py-8 text-gray-500">No races found.</div>
      ) : (
        <Table
          headers={[
            "Race Name",
            "Location",
            "Season",
            "Date",
            "Start Time",
            "Status",
            "Participant",
          ]}
          data={makeRows(filteredRaces)}
          onEdit={handleEdit}
          onDelete={handleDelete}
        />
      )}

      {/* Delete Confirmation */}
      <MessageModal
        isOpen={deleteModal.open}
        onClose={() => setDeleteModal({ open: false, race: null })}
        onConfirm={confirmDelete}
      />

      {/* Participants modal */}
      {participantsModal.open && (
        <div
          className="fixed inset-0 z-40 flex items-center justify-center bg-black/40"
          onClick={closeParticipantsModal}
        >
          <div
            className="bg-white rounded-lg p-6 w-11/12 max-w-2xl shadow-lg"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="flex items-center justify-between mb-4">
              <h3 className="text-lg font-semibold">
                Participants — {participantsModal.raceName}
              </h3>
              <button
                onClick={closeParticipantsModal}
                className="text-sm px-3 py-1 bg-red-500 text-white rounded cursor-pointer"
              >
                ✕
              </button>
            </div>

            {participantsModal.participants.length === 0 ? (
              <div className="text-sm text-gray-500">
                No participants for this race.
              </div>
            ) : (
              <div className="space-y-2 max-h-72 overflow-auto">
                {participantsModal.participants.map((p, idx) => (
                  <div
                    key={idx}
                    className="flex items-center justify-between border rounded px-3 py-2"
                  >
                    <div>
                      <div className="font-medium">
                        {p.playerName || p.player || "—"}
                      </div>
                      <div className="text-sm text-gray-600">
                        Starting Position: {p.startingPosition ?? "—"} <br />
                        {p.teamName ? ` Team: ${p.teamName}` : ""}
                      </div>
                    </div>
                    <div className="text-sm text-gray-600" />
                  </div>
                ))}
              </div>
            )}
          </div>
        </div>
      )}

      {/* Filter modal */}
      <FilterModal
        isOpen={filterModalOpen}
        onClose={handleCloseFilter}
        onApply={handleApplyFilters}
        onClear={handleClearFilters}
        filters={stagingFilters}
        setFilters={setStagingFilters}
        filterConfig={[
          {
            key: "season",
            label: "Season",
            type: "select",
            options: filterOptions.seasons,
          },
          {
            key: "category",
            label: "Category",
            type: "select",
            options: filterOptions.categories,
          },
          {
            key: "location",
            label: "Location",
            type: "select",
            options: filterOptions.locations,
          },
          {
            key: "date",
            label: "Date",
            type: "date",
          },
          {
            key: "startTime",
            label: "Start Time (HH:MM)",
            type: "time",
          },
        ]}
      />
    </div>
  );
};

export default RaceList;
