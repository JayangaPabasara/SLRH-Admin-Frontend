import React, { useState } from "react";
import { Link, useLocation } from "react-router-dom";
import menuIcon from "../../assets/icon/menu.png";
import contentIcon from "../../assets/icon/content.png";
import userIcon from "../../assets/icon/profile.png";
import raceIcon from "../../assets/icon/race-management.png";
import championshipIcon from "../../assets/icon/championships.png";
import mediaIcon from "../../assets/icon/media.png";
import notificationIcon from "../../assets/icon/notification.png";
import participantsIcon from "../../assets/icon/participation.png";
import arrowIcon from "../../assets/icon/to-right.png";

const menuItems = [
  { label: "Dashboard", path: "/admin/dashboard", icon: menuIcon },
  {
    label: "Participants Management",
    path: "/admin/participants-management",
    icon: participantsIcon,
  },
  {
    label: "Push Notifications",
    path: "/admin/push-notifications",
    icon: notificationIcon,
  },
  { label: "Race Management", path: "/admin/race-management", icon: raceIcon },
  {
    label: "Championship Management",
    path: "/admin/championship-management",
    icon: championshipIcon,
  },
  {
    label: "Media Management",
    path: "/admin/media-management",
    icon: mediaIcon,
  },
  {
    label: "Content Management",
    path: "/admin/content-management",
    icon: contentIcon,
  },
  { label: "User Management", path: "/admin/user-management", icon: userIcon },
];

const SideBar = () => {
  const [collapsed, setCollapsed] = useState(true);
  const location = useLocation();

  const getCurrentSection = (pathname) => {
    const sections = {
      "/admin/dashboard": "Dashboard",
      "/admin/participants-management": "Participants Management",
      "/admin/push-notifications": "Push Notifications",
      "/admin/race-management": "Race Management",
      "/admin/championship-management": "Championship Management",
      "/admin/media-management": "Media Management",
      "/admin/content-management": "Content Management",
      "/admin/user-management": "User Management",
    };
    return sections[pathname] || "Admin Panel";
  };

  return (
    <div
      className={`flex flex-col h-screen transition-all duration-300
        ${collapsed ? "w-16" : "w-64"}
        bg-white text-black font-bebas border-r border-gray-200 relative shadow-sm z-20`}
    >
      {/* Section title */}
      {!collapsed && (
        <h2 className="text-xl font-bold text-gray-700 text-center mt-4">
          {getCurrentSection(location.pathname)}
        </h2>
      )}

      {/* Toggle Button */}
      <button
        onClick={() => setCollapsed(!collapsed)}
        className="absolute top-20 right-[-14px] bg-white border border-gray-300 p-1 z-10 rounded-full shadow-md"
      >
        <img
          src={arrowIcon}
          alt="Toggle"
          className={`w-5 h-5 transition-transform duration-300 ${
            collapsed ? "" : "rotate-180"
          }`}
        />
      </button>

      {/* Menu Items */}
      <div className="mt-8 space-y-2">
        {menuItems.map((item, index) => {
          const isActive = location.pathname === item.path;

          return (
            <Link
              to={item.path}
              key={index}
              className={`flex items-center gap-4 px-4 py-2 top-15 relative group rounded-lg transition-colors
                ${isActive ? "bg-gray-300 text-white" : "hover:bg-gray-100"}
              `}
            >
              <img
                src={item.icon}
                alt={`${item.label} Icon`}
                className="w-6 h-6"
              />

              {/* Label */}
              {!collapsed && (
                <span className="whitespace-nowrap">{item.label}</span>
              )}

              {/* Tooltip when collapsed */}
              {collapsed && (
                <span className="absolute left-14 z-10 bg-black text-white px-2 py-1 text-sm rounded opacity-0 group-hover:opacity-100 transition-opacity shadow-md">
                  {item.label}
                </span>
              )}
            </Link>
          );
        })}
      </div>
    </div>
  );
};

export default SideBar;
