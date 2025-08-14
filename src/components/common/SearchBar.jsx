import React from "react";

const SearchBar = ({ searchTerm, onChange }) => {
  return (
    <input
      type="text"
      placeholder="Search..."
      value={searchTerm}
      onChange={onChange}
      className="h-[40px] px-4 text-base font-roboto border border-gray-300 rounded-full outline-none transition-all duration-300 bg-white shadow-inner focus:border-pink-600 focus:shadow-md placeholder:text-gray-400 placeholder:italic hover:border-gray-400"
    />
  );
};

export default SearchBar;
