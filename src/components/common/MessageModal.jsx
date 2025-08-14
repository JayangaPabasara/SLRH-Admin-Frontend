import React from "react";

const MessageModal = ({ isOpen, onClose, onConfirm }) => {
  if (!isOpen) return null;

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center backdrop-blur-sm"
      style={{ backgroundColor: "rgba(0, 0, 0, 0.4)" }}
    >
      <div className="bg-white rounded-lg shadow-lg w-96 p-6 relative">
        {/* Close icon */}
        <button
          onClick={onClose}
          className="absolute top-3 right-3 text-gray-500 hover:text-gray-700 text-2xl font-bold"
          aria-label="Close modal"
        >
          &times;
        </button>

        <h2 className="text-lg font-semibold mb-4 text-center">
          Are you sure you want to delete?
        </h2>

        <div className="flex justify-center gap-4">
          <button
            onClick={onConfirm}
            className="px-5 py-2 bg-red-600 text-white rounded hover:bg-red-700 transition"
          >
            Yes
          </button>
          <button
            onClick={onClose}
            className="px-5 py-2 border rounded border-gray-300 hover:bg-gray-100 transition"
          >
            No
          </button>
        </div>
      </div>
    </div>
  );
};

export default MessageModal;
