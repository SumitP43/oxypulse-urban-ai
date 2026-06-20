import React from "react";
import PropTypes from "prop-types";
import { Sun, Moon, MapPin, Activity } from "lucide-react";

/**
 * Top Navbar component.
 * Displays application title, a city selector dropdown, and a dark/light mode toggle.
 */
export const Navbar = ({ darkMode, toggleDarkMode, activeCity, onCityChange }) => {
  return (
    <nav className="fixed top-0 left-0 w-full h-16 bg-[#111827] border-b border-[#1f2937] flex items-center justify-between px-6 z-50 backdrop-blur-md bg-opacity-90">
      {/* Title / Logo */}
      <div className="flex items-center space-x-3">
        <div className="flex items-center justify-center w-10 h-10 rounded-lg bg-emerald-500/10 border border-emerald-500/30 text-emerald-400">
          <Activity className="w-5 h-5 animate-pulse" />
        </div>
        <div>
          <h1 className="text-lg font-bold font-display text-white tracking-wider uppercase flex items-center">
            Urban Oxygen Deficit Predictor
            <span className="ml-2 text-[10px] font-mono bg-emerald-500/20 text-emerald-400 px-2 py-0.5 rounded border border-emerald-500/30">
              AI ENGINE
            </span>
          </h1>
          <p className="text-[11px] text-[#6b7280] font-sans -mt-0.5">
            Satellite-based Urban Oxygen Stress & Environmental Modeling
          </p>
        </div>
      </div>

      {/* Controls */}
      <div className="flex items-center space-x-4">
        {/* City Selector */}
        <div className="flex items-center space-x-2 bg-[#0a0f1e] border border-[#1f2937] px-3 py-1.5 rounded-lg">
          <MapPin className="w-4 h-4 text-emerald-400" />
          <select
            value={activeCity}
            onChange={(e) => onCityChange(e.target.value)}
            className="bg-transparent text-sm font-sans text-gray-200 focus:outline-none cursor-pointer border-none p-0 pr-6"
          >
            <option value="delhi" className="bg-[#111827] text-white">
              New Delhi, India
            </option>
            <option value="mumbai" disabled className="bg-[#111827] text-gray-500">
              Mumbai, India (Locked)
            </option>
            <option value="la" disabled className="bg-[#111827] text-gray-500">
              Los Angeles, USA (Locked)
            </option>
          </select>
        </div>

        {/* Theme Toggle */}
        <button
          onClick={toggleDarkMode}
          className="p-2 rounded-lg bg-[#0a0f1e] border border-[#1f2937] hover:bg-[#1f2937] text-gray-400 hover:text-white transition-all duration-200"
          aria-label="Toggle theme"
        >
          {darkMode ? (
            <Sun className="w-4 h-4 text-amber-400" />
          ) : (
            <Moon className="w-4 h-4 text-indigo-400" />
          )}
        </button>
      </div>
    </nav>
  );
};

Navbar.propTypes = {
  darkMode: PropTypes.bool.isRequired,
  toggleDarkMode: PropTypes.func.isRequired,
  activeCity: PropTypes.string.isRequired,
  onCityChange: PropTypes.func.isRequired,
};

export default Navbar;
