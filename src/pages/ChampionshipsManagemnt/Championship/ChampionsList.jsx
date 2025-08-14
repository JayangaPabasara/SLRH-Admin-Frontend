import React, { useEffect, useState } from "react";
import api from "../../../util/api.js";

const headers = ["Year", "Championship", "Player", "Race Category", "Team"];

const cleanChampionshipName = (name) => {
  if (!name) return "";
  if (typeof name === "string") {
    return name.replace(/^\["|"\]$/g, "").trim();
  }
  return name;
};

const ChampionsList = () => {
  const [board, setBoard] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);

  useEffect(() => {
    const fetchBoard = async () => {
      try {
        const res = await api.get("/standing-point/create-championship-board");
        setBoard(res.data.data || []);
        setError(null);
      } catch (err) {
        console.error(err);
        setError(
          err.response?.data?.message || "Failed to fetch championship board"
        );
      } finally {
        setLoading(false);
      }
    };

    fetchBoard();
  }, []);

  if (loading) {
    return <p className="text-center mt-5">Loading Championship Board...</p>;
  }

  if (error) {
    return <p className="text-center text-red-500 mt-5">Error: {error}</p>;
  }

  if (board.length === 0) {
    return <p className="text-center mt-5">No championship data available.</p>;
  }

  return (
    <div className="overflow-x-auto shadow-md rounded-lg border border-gray-200 max-w-full w-full">
      <table className="min-w-full text-left border border-gray-200">
        <thead>
          <tr className="bg-[#165ffd] text-white font-bebas tracking-wider">
            {headers.map((header, i) => (
              <th key={i} className="py-3 px-4 whitespace-nowrap">
                {header}
              </th>
            ))}
          </tr>
        </thead>
        <tbody>
          {board.map((item, idx) => (
            <tr
              key={idx}
              className={idx % 2 === 0 ? "bg-white" : "bg-gray-100"}
            >
              <td className="py-2 px-4 whitespace-nowrap font-montserrat">
                {item.date ? new Date(item.date).getFullYear() : "N/A"}
              </td>
              <td className="py-2 px-4 whitespace-nowrap font-montserrat">
                {cleanChampionshipName(item.championshipName)}
              </td>
              <td className="py-2 px-4 whitespace-nowrap font-montserrat">
                {item.playerName}
              </td>
              <td className="py-2 px-4 whitespace-nowrap font-montserrat">
                {item.raceCategory || "N/A"}
              </td>
              <td className="py-2 px-4 whitespace-nowrap font-montserrat">
                {item.team || "N/A"}
              </td>
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  );
};

export default ChampionsList;
