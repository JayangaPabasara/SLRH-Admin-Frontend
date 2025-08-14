import React from "react";
import { IoIosAdd } from "react-icons/io";

const AddBtn = ({ onClick, label = "Add" }) => {
  return (
    <button
      onClick={onClick}
      className="group flex items-center gap-2 bg-gradient-to-r cursor-pointer from-pink-500 to-pink-600 hover:from-pink-600 hover:to-pink-700 text-white px-3 py-2 rounded-full shadow-md transition-all duration-300 hover:bg-blue-700"
    >
      <IoIosAdd className="text-xl transform transition-transform duration-300 group-hover:rotate-180" />
      <span className="max-w-0 font-bebas overflow-hidden transition-all duration-300 group-hover:max-w-xs group-hover:pl-2 whitespace-nowrap">
        {label}
      </span>
    </button>
  );
};

export default AddBtn;
