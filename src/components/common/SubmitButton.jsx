import React from "react";

const SubmitButton = ({
  children,
  type = "button",
  onClick,
  className = "",
}) => {
  return (
    <button
      type={type}
      onClick={onClick}
      className={`font-bebas tracking-widest w-full bg-[#165ffd] text-white py-2 cursor-pointer rounded-md font-semibold transform transition-transform duration-300 hover:scale-105 hover:shadow-md active:scale-95 animate-bounce-slow ${className}`}
    >
      {children}
    </button>
  );
};

export default SubmitButton;
