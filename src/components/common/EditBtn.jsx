import React from "react";
import { FiEdit } from "react-icons/fi";

const EditBtn = ({ onClick }) => {
  return (
    <button
      onClick={onClick}
      className="bg-yellow-400 hover:bg-yellow-500 p-2 sm:p-2.5 md:p-3 rounded-md transition duration-200 w-10 h-10 flex items-center justify-center focus:outline-none focus:ring-2 focus:ring-yellow-300 cursor-pointer"
    >
      <FiEdit />
    </button>
  );
};

export default EditBtn;
