import React, { useEffect, useState } from "react";
import {
  Chart as ChartJS,
  BarElement,
  CategoryScale,
  LinearScale,
  Tooltip,
  Legend,
} from "chart.js";
import { useNavigate } from "react-router-dom";
import api from "../../util/api.js";

ChartJS.register(BarElement, CategoryScale, LinearScale, Tooltip, Legend);

const DashboardContent = () => {
  const [playerCount, setPlayerCount] = useState(0);
  const [fanCount, setFanCount] = useState(0);
  const [liveRaceCount, setLiveRaceCount] = useState(0);
  const [pendingBlogs, setPendingBlogs] = useState(0);

  const navigate = useNavigate();

  useEffect(() => {
    const fetchDashboardData = async () => {
      try {
        const playerRes = await api.get("/player/fetch");
        if (Array.isArray(playerRes.data.data)) {
          setPlayerCount(playerRes.data.data.length);
        }

        const fanRes = await api.get("/user/fetch-all/profile");
        if (Array.isArray(fanRes.data.users)) {
          setFanCount(fanRes.data.users.length);
        }

        const raceRes = await api.get("/race/fetch");
        if (Array.isArray(raceRes.data.data)) {
          const liveRaces = raceRes.data.data.filter(
            (race) => race.liveCoverage?.streamStatus === "Live"
          );
          setLiveRaceCount(liveRaces.length);
        }

        const blogRes = await api.get("/live-coverage/fetch");
        if (Array.isArray(blogRes.data.data)) {
          const pending = blogRes.data.data.filter(
            (blog) => blog.type === "Blog" && blog.adminApproval === false
          );
          setPendingBlogs(pending.length);
        }
      } catch (err) {
        console.error("Error loading dashboard data:", err);
      }
    };

    fetchDashboardData();
  }, []);

  const systemStatusData = {
    labels: ["Server", "Database", "API"],
    datasets: [
      {
        label: "Performance (%)",
        data: [92, 84, 75],
        backgroundColor: [
          "rgba(59,130,246,0.85)",
          "rgba(139,92,246,0.85)",
          "rgba(244,63,94,0.85)",
        ],
        borderRadius: 8,
      },
    ],
  };

  return (
    <div className="p-6 space-y-8">
      {/* Real-time analytics widgets */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-6 font-bebas tracking-wider">
        <Widget
          title="Registered Players"
          value={playerCount}
          gradient="from-blue-600 to-purple-600"
          animate
        />
        <Widget
          title="Registered Fans"
          value={fanCount}
          gradient="from-purple-600 to-pink-600"
          animate
        />
        <Widget
          title="Live Races"
          value={liveRaceCount}
          gradient="from-pink-600 to-blue-600"
          animate
        />
      </div>

      {/* Quick actions */}
      <div className="space-y-5">
        <h2 className="text-4xl font-semibold font-bebas tracking-wider">
          Quick Actions
        </h2>
        <div className="grid grid-cols-2 md:grid-cols-3 gap-4">
          <ActionButton
            label={
              <>
                Approve Live Blog{" "}
                <span className="inline-block ml-2 text-white font-extrabold animate-pulseBounce">
                  ({pendingBlogs})
                </span>
              </>
            }
            onClick={() => navigate("/admin/race-management")}
            animate
          />
          <ActionButton
            label="Add New Race"
            onClick={() => navigate("/admin/race/add-new-race")}
            animate
          />
          <ActionButton
            label="Push Notification"
            onClick={() => navigate("/admin/notification/add-new-notification")}
            animate
          />
          <ActionButton
            label="Add New Live Blog"
            onClick={() => navigate("/admin/race/add-new-live-blog/")}
            animate
          />
          <ActionButton
            label="Example"
            animate
          />
          <ActionButton
            label="Example"
            animate
          />
        </div>
      </div>

      {/* System status
      <div className="mt-10">
        <h2 className="text-xl font-semibold mb-4">System Status</h2>
        <div className="bg-white p-4 rounded-lg shadow">
          <Bar
            data={systemStatusData}
            options={{
              responsive: true,
              plugins: { legend: { display: false } },
            }}
          />
        </div>
      </div> */}
    </div>
  );
};

// Widget Component
const Widget = ({ title, value, gradient, animate }) => (
  <div
    className={`bg-gradient-to-r ${gradient} text-white rounded-xl shadow-lg p-6 cursor-default
      transform transition-transform duration-500
      ${animate ? "animate-bounceOnce hover:scale-105 hover:shadow-2xl" : ""}
    `}
    style={{ animationIterationCount: "1" }}
  >
    <h3 className="text-lg font-semibold">{title}</h3>
    <p className="text-3xl font-bold mt-2">{value}</p>
  </div>
);

// Action Button
const ActionButton = ({ label, onClick, animate }) => (
  <button
    onClick={onClick}
    className={` className="
      bg-gradient-to-r from-blue-500 to-purple-600
      text-white font-semibold
      px-5 py-2 rounded-lg
      shadow-md
      transition-transform duration-300 ease-in-out
      hover:scale-105 hover:shadow-xl
      focus:ou
      ${animate ? "hover:scale-110 hover:shadow-xl" : ""}    
      `}
  >
    {label}
  </button>
);

export default DashboardContent;
