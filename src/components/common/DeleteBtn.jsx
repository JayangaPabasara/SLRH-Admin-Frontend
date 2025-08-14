import React from "react";
import { RiDeleteBin6Line } from "react-icons/ri";

const DeleteBtn = ({ onClick }) => {
  return (
    <button
      onClick={onClick}
      className="bg-red-500 hover:bg-red-600 p-2 sm:p-2.5 md:p-3 rounded-md transition duration-200 w-10 h-10 flex items-center justify-center focus:outline-none focus:ring-2 focus:ring-red-300 cursor-pointer"
    >
      <RiDeleteBin6Line />
    </button>
  );
};

export default DeleteBtn;
