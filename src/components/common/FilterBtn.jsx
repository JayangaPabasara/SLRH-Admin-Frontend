import React from "react";
import { LuFilter } from "react-icons/lu";

const FilterBtn = ({ onClick }) => {
  return (
    <button
      onClick={onClick}
      className="flex items-center gap-2 bg-gradient-to-r from-pink-500 to-pink-600 hover:from-pink-600 hover:to-pink-700 text-white px-4 py-2.5 rounded-full transition-all duration-300 shadow-md"
    >
      <LuFilter className="text-white text-lg" />
      <span className="text-sm font-bebas font-medium">Filter</span>
    </button>
  );
};

export default FilterBtn;
