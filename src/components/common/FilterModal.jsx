import React from "react";

const FilterModal = ({
  isOpen,
  onClose,
  onApply,
  onClear,
  filters,
  setFilters,
  filterConfig = [],
}) => {
  if (!isOpen) return null;

  const handleChange = (key, value) => {
    setFilters((prev) => ({ ...prev, [key]: value }));
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/30">
      <div className="bg-white rounded-lg shadow-lg p-6 w-[400px] relative animate-slide-in">
        <button
          onClick={onClose}
          className="absolute top-3 right-3 text-gray-500 hover:text-black text-xl"
        >
          &times;
        </button>

        <h2 className="text-lg font-semibold mb-4">Filter Options</h2>

        <div className="flex flex-col gap-4">
          {filterConfig.map((field) => {
            const { key, label, type, options, min, max } = field;
            const value = filters[key] || "";

            switch (type) {
              case "text":
              case "number":
                return (
                  <div key={key}>
                    <label className="block text-sm font-medium mb-1">
                      {label}
                    </label>
                    <input
                      type={type}
                      value={value}
                      onChange={(e) => handleChange(key, e.target.value)}
                      className="w-full border border-gray-300 rounded px-3 py-2 outline-none focus:ring-2 focus:ring-blue-500"
                    />
                  </div>
                );

              case "date":
                return (
                  <div key={key}>
                    <label className="block text-sm font-medium mb-1">
                      {label}
                    </label>
                    <input
                      type="date"
                      value={value}
                      onChange={(e) => handleChange(key, e.target.value)}
                      className="w-full border border-gray-300 rounded px-3 py-2 outline-none focus:ring-2 focus:ring-blue-500"
                    />
                  </div>
                );

              case "time":
                return (
                  <div key={key}>
                    <label className="block text-sm font-medium mb-1">
                      {label}
                    </label>
                    <input
                      type="time"
                      value={value}
                      onChange={(e) => handleChange(key, e.target.value)}
                      className="w-full border border-gray-300 rounded px-3 py-2 outline-none focus:ring-2 focus:ring-blue-500"
                    />
                  </div>
                );

              case "select":
                return (
                  <div key={key}>
                    <label className="block text-sm font-medium mb-1">
                      {label}
                    </label>
                    <select
                      value={value}
                      onChange={(e) => handleChange(key, e.target.value)}
                      className="w-full border border-gray-300 rounded px-3 py-2 outline-none focus:ring-2 focus:ring-blue-500"
                    >
                      <option value="">All</option>
                      {options.map((opt) => (
                        <option key={opt} value={opt}>
                          {opt}
                        </option>
                      ))}
                    </select>
                  </div>
                );

              case "slider":
                return (
                  <div key={key}>
                    <label className="block text-sm font-medium mb-1">
                      {label}: {value || min}
                    </label>
                    <input
                      type="range"
                      min={min}
                      max={max}
                      step="1"
                      value={value || min}
                      onChange={(e) =>
                        handleChange(key, parseInt(e.target.value))
                      }
                      className="w-full"
                    />
                  </div>
                );

              default:
                return null;
            }
          })}
        </div>

        <div className="mt-6 flex justify-end gap-3">
          <button
            onClick={onClear}
            className="px-4 py-2 text-sm bg-gray-200 hover:bg-gray-300 rounded"
          >
            Clear
          </button>
          <button
            onClick={onApply}
            className="px-4 py-2 text-sm bg-[#165ffd] text-white hover:bg-blue-700 rounded"
          >
            Apply
          </button>
        </div>
      </div>
    </div>
  );
};

export default FilterModal;
