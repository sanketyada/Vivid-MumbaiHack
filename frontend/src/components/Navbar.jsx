import React from "react";
import { FiMenu } from "react-icons/fi";
import { FaBell } from "react-icons/fa";

export default function Navbar({ onToggleMenu }) {
  return (
    <header className="w-full bg-white shadow mb-10">
      <div className="max-w-7xl mx-auto px-4 py-3 flex items-center justify-between">
        
        {/* Left section */}
        <div className="flex items-center gap-3">
          {/* Hamburger: only visible on small screens */}
          <button
            className="lg:hidden p-2 rounded hover:bg-gray-100"
            onClick={onToggleMenu}
            aria-label="Toggle menu"
          >
            <FiMenu size={20} />
          </button>

          <span className="text-xl font-semibold text-gray-800">ViVid</span>
        </div>

        {/* Right section */}
        <div className="relative">
          <button
            className="p-2 rounded hover:bg-gray-100 relative"
            aria-label="Notifications"
          >
            <FaBell size={20} />

            {/* Badge */}
            <span className="absolute -top-1 -right-1 bg-red-500 text-white text-xs rounded-full px-1">
              3
            </span>
          </button>
        </div>

      </div>
    </header>
  );
}
