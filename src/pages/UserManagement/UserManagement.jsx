import React from "react";
import FanList from "./Fan/FanList";
import MemberList from "./AdminMemebrs/MemberList";

const UserManagement = () => {
  return (
    <>
      <div className="bg-white shadow-md rounded-xl mb-6">
        <FanList />
      </div>
      <div className="bg-white shadow-md rounded-xl mb-6">
        <MemberList />
      </div>
    </>
  );
};

export default UserManagement;
