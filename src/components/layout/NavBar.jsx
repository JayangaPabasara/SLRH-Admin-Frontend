import React from "react";
import UserProfile from "./UserProfile";
import logo from "../../assets/icon/logo.png";

const NavBar = () => {
  return (
    <div className="flex justify-between items-center p-4 bg-white shadow-md sticky top-0 z-30">
      <img src={logo} alt="Logo" className="w-10 h-10" />
      <UserProfile />
    </div>
  );
};

export default NavBar;
