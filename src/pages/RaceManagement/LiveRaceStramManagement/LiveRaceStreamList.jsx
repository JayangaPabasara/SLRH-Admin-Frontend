import React, { useEffect, useMemo, useState } from "react";
import { useNavigate } from "react-router-dom";
import api from "../../../util/api.js";
import { toast } from "react-toastify";
import FilterBtn from "../../../components/common/FilterBtn";
import FilterModal from "../../../components/common/FilterModal";
import SearchBar from "../../../components/common/SearchBar";
import AddBtn from "../../../components/common/AddBtn.jsx";

const LiveRaceStreamList = () => {
  const navigate = useNavigate();

  const [streams, setStreams] = useState([]);
  const [loading, setLoading] = useState(true);

  // Filters
  const [filters, setFilters] = useState({ platform: "" });
  const [isFilterOpen, setIsFilterOpen] = useState(false);

  // Search
  const [searchTerm, setSearchTerm] = useState("");

  // Fetch races and keep only live streams
  const fetchStreams = async () => {
    try {
      setLoading(true);
      const res = await api.get("/race/fetch");
      const list = Array.isArray(res.data?.data)
        ? res.data.data
        : res.data || [];

      const live = list.filter(
        (r) =>
          r?.liveCoverage &&
          String(r.liveCoverage.streamStatus || "")
            .toLowerCase()
            .trim() === "live"
      );

      setStreams(live);
    } catch (error) {
      console.error("Failed to fetch races:", error);
      toast.error("Failed to fetch live races.");
      setStreams([]);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchStreams();
  }, []);

  // derive unique platform options from live streams
  const platformOptions = useMemo(() => {
    const s = new Set();
    streams.forEach((st) => {
      const p = st?.liveCoverage?.platform || "";
      if (p) s.add(p);
    });
    return Array.from(s).sort();
  }, [streams]);

  // Apply search + filters
  const filtered = useMemo(() => {
    const term = (searchTerm || "").trim().toLowerCase();
    return streams
      .filter((item) =>
        filters.platform
          ? (item?.liveCoverage?.platform || "").toLowerCase() ===
            filters.platform.toLowerCase()
          : true
      )
      .filter((item) => {
        if (!term) return true;
        const name = (item.name || "").toLowerCase();
        const platform = (item?.liveCoverage?.platform || "").toLowerCase();
        const track = (item.trackName || "").toLowerCase();
        return (
          name.includes(term) || platform.includes(term) || track.includes(term)
        );
      });
  }, [streams, filters.platform, searchTerm]);

  const handleAddNewStream = () => {
    navigate("/admin/race/add-live-race/");
  };

  const handleRowClick = (raceId) => {
    if (!raceId) {
      toast.error("Missing race id");
      return;
    }
    navigate(`/admin/race/edit-live-race/${raceId}`);
  };

  // keyboard accessible row handler
  const handleRowKeyDown = (e, raceId) => {
    if (e.key === "Enter" || e.key === " ") {
      e.preventDefault();
      handleRowClick(raceId);
    }
  };

  return (
    <div className="p-6">
      {/* Header */}
      <div className="flex items-center mb-5">
        <SearchBar
          searchTerm={searchTerm}
          onChange={(e) => setSearchTerm(e.target.value)}
        />
      </div>

      {/* Live streams list / table */}
      {loading ? (
        <p>Loading...</p>
      ) : filtered.length === 0 ? (
        <p>No live streams found.</p>
      ) : (
        <div className="overflow-x-auto rounded-3xl border border-gray-200">
          <table className="min-w-full text-left border border-gray-200">
            <thead>
              <tr className="bg-[#165ffd] text-white font-bebas tracking-wider">
                <th className="py-3 px-4 whitespace-nowrap">Race name</th>
                <th className="py-3 px-4 whitespace-nowrap">Status</th>
                <th className="py-3 px-4 whitespace-nowrap">
                  Live watching count
                </th>
                <th className="py-3 px-4 whitespace-nowrap">
                  Live timing date
                </th>
              </tr>
            </thead>
            <tbody>
              {filtered.map((race, rowIndex) => {
                const scheduled = race?.liveCoverage?.scheduledDateTime;
                let scheduledStr = "N/A";
                if (scheduled) {
                  try {
                    scheduledStr = new Date(scheduled).toLocaleString();
                  } catch {
                    scheduledStr = String(scheduled);
                  }
                }
                const liveWatchingCount =
                  race?.liveCoverage?.liveWatchingCount ?? 0;
                const status = race?.liveCoverage?.streamStatus || "Live";

                return (
                  <tr
                    key={race._id}
                    role="button"
                    tabIndex={0}
                    onClick={() => handleRowClick(race._id)}
                    onKeyDown={(e) => handleRowKeyDown(e, race._id)}
                    className={`cursor-pointer transition-transform transform hover:-translate-y-1 hover:shadow-lg ${
                      rowIndex % 2 === 0 ? "bg-white" : "bg-gray-100"
                    }`}
                    aria-label={`Open live race ${race.name}`}
                  >
                    {/* Race name */}
                    <td className="py-2 px-4 whitespace-nowrap font-montserrat font-medium text-gray-900">
                      {race.name}
                    </td>

                    {/* Status */}
                    <td className="py-2 px-4 whitespace-nowrap">
                      <span
                        className={`inline-block px-2 py-1 text-sm rounded-full font-medium ${
                          status === "Live"
                            ? "bg-green-100 text-green-800"
                            : status === "Schedule"
                            ? "bg-blue-100 text-blue-800"
                            : "bg-gray-100 text-gray-800"
                        }`}
                      >
                        {status}
                      </span>
                    </td>

                    {/* Live watching count */}
                    <td className="py-2 px-4 whitespace-nowrap text-gray-700">
                      {liveWatchingCount}
                    </td>

                    {/* Live timing date */}
                    <td className="py-2 px-4 whitespace-nowrap text-sm text-gray-500">
                      {scheduledStr}
                    </td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        </div>
      )}

      {/* Filter Modal */}
      <FilterModal
        isOpen={isFilterOpen}
        onClose={() => setIsFilterOpen(false)}
        onApply={() => setIsFilterOpen(false)}
        onClear={() => setFilters({ platform: "" })}
        filters={filters}
        setFilters={setFilters}
        filterConfig={[
          {
            key: "platform",
            label: "Platform",
            type: "select",
            options: platformOptions.length
              ? platformOptions
              : ["YouTube", "Twitch", "Facebook", "Other"],
          },
        ]}
      />
    </div>
  );
};

export default LiveRaceStreamList;
