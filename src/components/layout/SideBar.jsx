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
import { hasRole, getCurrentUser } from "../../util/auth";

const menuItems = [
  { label: "Dashboard", path: "/admin/dashboard", icon: menuIcon },
  {
    label: "Participants Management",
    path: "/admin/participants-management",
    icon: participantsIcon,
    roles: ["Admin"],
  },
  {
    label: "Push Notifications",
    path: "/admin/push-notifications",
    icon: notificationIcon,
    roles: ["Admin"],
  },
  {
    label: "Race Management",
    path: "/admin/race-management",
    icon: raceIcon,
    roles: ["Admin"],
  },
  {
    label: "Championship Management",
    path: "/admin/championship-management",
    icon: championshipIcon,
    roles: ["Admin"],
  },
  {
    label: "Media Management",
    path: "/admin/media-management",
    icon: mediaIcon,
    roles: ["Editor", "Photographer"],
  },
  {
    label: "Content Management",
    path: "/admin/content-management",
    icon: contentIcon,
    roles: ["Editor", "Reporter"],
  },
  {
    label: "User Management",
    path: "/admin/user-management",
    icon: userIcon,
    roles: ["Admin"],
  },
];

const SideBar = () => {
  const [collapsed, setCollapsed] = useState(true);
  const location = useLocation();
  const user = getCurrentUser();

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
    <aside
      className={`flex flex-col h-screen transition-all duration-300
        ${collapsed ? "w-16" : "w-64"}
        bg-white text-black font-bebas border-r border-gray-200 relative shadow-sm z-20`}
    >
      {/* Header / Profile */}
      <div className="px-3 py-4 flex items-center gap-3 border-b border-gray-100">
        <div className="w-10 h-10 rounded bg-gray-200 flex items-center justify-center text-xl">
          {user?.memberName ? user.memberName.charAt(0).toUpperCase() : "A"}
        </div>
        {!collapsed && (
          <div>
            <div className="text-sm font-semibold text-gray-700">
              {user?.memberName || "Admin"}
            </div>
            <div className="text-xs text-gray-500">{user?.role || ""}</div>
          </div>
        )}
      </div>

      {/* Section title */}
      {!collapsed && (
        <h2 className="text-xl font-bold text-gray-700 text-center mt-4">
          {getCurrentSection(location.pathname)}
        </h2>
      )}

      {/* Toggle Button */}
      <button
        onClick={() => setCollapsed(!collapsed)}
        className="absolute top-20 right-[-14px] bg-white border border-gray-300 p-1 z-30 rounded-full shadow-md"
        aria-label="Toggle sidebar"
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
      <nav className="mt-6 px-1 flex-1 overflow-auto scrollable-container">
        <ul className="space-y-1">
          {menuItems
            .filter((item) => hasRole(item.roles))
            .map((item, index) => {
              const isActive =
                location.pathname === item.path ||
                location.pathname.startsWith(item.path + "/") ||
                location.pathname.startsWith(item.path);

              return (
                <li key={index}>
                  <Link
                    to={item.path}
                    className={`flex items-center gap-4 px-4 py-2 relative group rounded-lg transition-colors
                      ${
                        isActive
                          ? "bg-gray-800 text-white"
                          : "hover:bg-gray-100 text-gray-800"
                      }
                    `}
                    aria-current={isActive ? "page" : undefined}
                    aria-label={collapsed ? item.label : undefined}
                  >
                    <img
                      src={item.icon}
                      alt={`${item.label} Icon`}
                      className={`w-6 h-6 ${
                        isActive ? "filter brightness-0 invert" : ""
                      }`}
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
                </li>
              );
            })}
        </ul>
      </nav>
    </aside>
  );
};

export default SideBar;
