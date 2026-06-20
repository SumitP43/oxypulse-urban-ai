import React, { useState, useEffect, useCallback } from "react";
import PropTypes from "prop-types";
import { ResponsiveContainer, BarChart, Bar, XAxis, YAxis, Tooltip, Cell } from "recharts";
import { Cpu, RefreshCw, AlertCircle, HelpCircle } from "lucide-react";
import { classifyOSI } from "../utils/osiClassifier";
import {
  formatPercent,
  formatTemperature,
  formatPM25,
  formatNO2,
  formatPopDensity,
  formatDistance,
} from "../utils/formatters";

/**
 * PredictPanel component.
 * Exposes 8 sliders to manually configure zone metrics and renders predicted OSI
 * in real-time, backed by a mini horizontal feature importance Recharts bar chart.
 */
export const PredictPanel = ({ initialValues, onPredict, predictionResult, isPredicting, predictError }) => {
  const [sliders, setSliders] = useState({
    ndvi: 0.35,
    lst: 0.65,
    pm25: 0.55,
    no2: 0.45,
    pop_density: 8500,
    green_cover: 22.5,
    built_up_area: 65,
    distance_to_park: 1.2,
  });

  // Sync with initial values when they change (e.g. from clicking 'Predict Similar Zone')
  useEffect(() => {
    if (initialValues) {
      setSliders({
        ndvi: initialValues.ndvi ?? 0.35,
        lst: initialValues.lst ?? 0.65,
        pm25: initialValues.pm25 ?? 0.55,
        no2: initialValues.no2 ?? 0.45,
        pop_density: initialValues.pop_density ?? 8500,
        green_cover: initialValues.green_cover ?? 22.5,
        built_up_area: initialValues.built_up_area ?? 65,
        distance_to_park: initialValues.distance_to_park ?? 1.2,
      });
    }
  }, [initialValues]);

  // Debounced execution of onPredict
  useEffect(() => {
    const handler = setTimeout(() => {
      onPredict(sliders);
    }, 300);
    return () => clearTimeout(handler);
  }, [sliders, onPredict]);

  const handleSliderChange = (name, value) => {
    setSliders((prev) => ({
      ...prev,
      [name]: Number(value),
    }));
  };

  const handleManualAnalyze = () => {
    onPredict(sliders);
  };

  // Classify current predicted or local score
  const score = predictionResult ? predictionResult.osi_score : 0.0;
  const classification = classifyOSI(score);

  // Format importance data for Recharts Bar Chart
  const importanceData = (() => {
    if (!predictionResult || !predictionResult.feature_importance) return [];
    
    // Friendly labels mapping
    const labels = {
      ndvi: "NDVI (Green)",
      lst: "LST (Heat)",
      pm25: "PM2.5 (Air)",
      no2: "NO2 (Gas)",
      pop_density: "Pop Density",
      green_cover: "Green Cover %",
      built_up_area: "Built-up %",
      distance_to_park: "Park Dist",
    };

    return Object.entries(predictionResult.feature_importance)
      .map(([key, val]) => ({
        name: labels[key] || key,
        value: val * 100, // percentage weight
        color: key === "ndvi" ? "#10b981" : (["lst", "pm25", "no2"].includes(key) ? "#f59e0b" : "#6b7280")
      }))
      .sort((a, b) => b.value - a.value);
  })();

  // Tooltip formatter for Recharts
  const renderTooltip = ({ active, payload }) => {
    if (active && payload && payload.length) {
      return (
        <div className="bg-[#111827] border border-[#1f2937] px-2.5 py-1 text-[11px] font-mono rounded shadow-xl text-white">
          <span className="font-semibold text-emerald-400">{payload[0].name}: </span>
          <span>{payload[0].value.toFixed(1)}% contribution</span>
        </div>
      );
    }
    return null;
  };

  return (
    <div className="bg-[#111827] border border-[#1f2937] rounded-2xl p-5 shadow-2xl space-y-5">
      {/* Header */}
      <div className="flex items-center justify-between pb-3 border-b border-[#1f2937]">
        <div className="flex items-center space-x-2">
          <Cpu className="w-4 h-4 text-emerald-400" />
          <h2 className="text-sm font-bold font-display uppercase tracking-widest text-white">
            Zone Predictor Sandbox
          </h2>
        </div>
        <button
          onClick={handleManualAnalyze}
          disabled={isPredicting}
          className="p-1 rounded bg-[#0a0f1e] border border-[#1f2937] hover:bg-[#1f2937] text-gray-400 hover:text-white transition-all disabled:opacity-50"
          title="Force Predict"
        >
          <RefreshCw className={`w-3.5 h-3.5 ${isPredicting ? "animate-spin text-emerald-400" : ""}`} />
        </button>
      </div>

      {/* Main Grid: Controls vs Results */}
      <div className="space-y-4">
        {/* Results Banner */}
        <div className="bg-[#0a0f1e] border border-[#1f2937] rounded-xl p-4 flex flex-col md:flex-row items-center justify-between space-y-3 md:space-y-0 relative overflow-hidden">
          {/* Pulsing loading bar */}
          {isPredicting && (
            <div className="absolute bottom-0 left-0 h-[2px] bg-emerald-500 animate-pulse w-full"></div>
          )}
          
          <div className="flex items-center space-x-4">
            {/* Score Ring / Block */}
            <div 
              className="w-14 h-14 rounded-xl flex flex-col items-center justify-center border font-mono font-bold select-none text-center shadow-lg transition-colors duration-500"
              style={{ 
                borderColor: `${classification.color}40`,
                backgroundColor: `${classification.color}08`
              }}
            >
              <span className="text-[10px] uppercase font-sans text-gray-500 leading-none">OSI</span>
              <span className="text-lg text-white font-extrabold mt-0.5">{score.toFixed(3)}</span>
            </div>
            
            {/* Level Title */}
            <div>
              <span className={`text-[10px] font-bold uppercase px-2 py-0.5 rounded border ${classification.bgClass}`}>
                {classification.label}
              </span>
              <p className="text-[10px] text-gray-500 mt-1 max-w-[200px] leading-snug">
                {classification.description}
              </p>
            </div>
          </div>

          <button
            onClick={handleManualAnalyze}
            className="px-4 py-2 bg-emerald-500 hover:bg-emerald-600 active:scale-[0.98] text-slate-950 text-xs font-bold rounded-lg shadow-md transition-all uppercase tracking-wider font-display shrink-0"
          >
            Analyze Zone
          </button>
        </div>

        {/* Warning if prediction failed and falls back */}
        {predictError && (
          <div className="bg-[#ef4444]/10 border border-[#ef4444]/20 rounded-xl px-3 py-2 flex items-center space-x-2 text-[#ef4444] text-[10px] font-mono uppercase tracking-wider">
            <AlertCircle className="w-3.5 h-3.5 shrink-0" />
            <span>Server offline. Displaying local analytical calculations.</span>
          </div>
        )}

        {/* 8 SLIDERS CONTROLS */}
        <div className="grid grid-cols-1 md:grid-cols-2 gap-x-5 gap-y-3 pt-1">
          {/* NDVI */}
          <div className="space-y-1">
            <div className="flex justify-between text-[11px]">
              <span className="text-gray-400 flex items-center">
                NDVI <span className="text-[9px] text-gray-500 ml-1">(Vegetation Cover)</span>
              </span>
              <span className="font-mono font-semibold text-white">{sliders.ndvi.toFixed(2)}</span>
            </div>
            <input
              type="range"
              min="0.0"
              max="1.0"
              step="0.01"
              value={sliders.ndvi}
              onChange={(e) => handleSliderChange("ndvi", e.target.value)}
              className="w-full h-1 bg-gray-800 rounded-lg appearance-none cursor-pointer accent-emerald-500 focus:outline-none"
            />
          </div>

          {/* LST */}
          <div className="space-y-1">
            <div className="flex justify-between text-[11px]">
              <span className="text-gray-400 flex items-center">
                LST <span className="text-[9px] text-gray-500 ml-1">(Surface Temp)</span>
              </span>
              <span className="font-mono font-semibold text-white">{formatTemperature(sliders.lst, true)}</span>
            </div>
            <input
              type="range"
              min="0.0"
              max="1.0"
              step="0.01"
              value={sliders.lst}
              onChange={(e) => handleSliderChange("lst", e.target.value)}
              className="w-full h-1 bg-gray-800 rounded-lg appearance-none cursor-pointer accent-amber-500 focus:outline-none"
            />
          </div>

          {/* PM2.5 */}
          <div className="space-y-1">
            <div className="flex justify-between text-[11px]">
              <span className="text-gray-400 flex items-center">
                PM2.5 <span className="text-[9px] text-gray-500 ml-1">(Fine Dust)</span>
              </span>
              <span className="font-mono font-semibold text-white">{formatPM25(sliders.pm25, true)}</span>
            </div>
            <input
              type="range"
              min="0.0"
              max="1.0"
              step="0.01"
              value={sliders.pm25}
              onChange={(e) => handleSliderChange("pm25", e.target.value)}
              className="w-full h-1 bg-gray-800 rounded-lg appearance-none cursor-pointer accent-sky-400 focus:outline-none"
            />
          </div>

          {/* NO2 */}
          <div className="space-y-1">
            <div className="flex justify-between text-[11px]">
              <span className="text-gray-400 flex items-center">
                NO₂ <span className="text-[9px] text-gray-500 ml-1">(Traffic Gas)</span>
              </span>
              <span className="font-mono font-semibold text-white">{formatNO2(sliders.no2, true)}</span>
            </div>
            <input
              type="range"
              min="0.0"
              max="1.0"
              step="0.01"
              value={sliders.no2}
              onChange={(e) => handleSliderChange("no2", e.target.value)}
              className="w-full h-1 bg-gray-800 rounded-lg appearance-none cursor-pointer accent-rose-400 focus:outline-none"
            />
          </div>

          {/* Population Density */}
          <div className="space-y-1">
            <div className="flex justify-between text-[11px]">
              <span className="text-gray-400">Population Density</span>
              <span className="font-mono font-semibold text-white">{formatPopDensity(sliders.pop_density)}</span>
            </div>
            <input
              type="range"
              min="100"
              max="30000"
              step="100"
              value={sliders.pop_density}
              onChange={(e) => handleSliderChange("pop_density", e.target.value)}
              className="w-full h-1 bg-gray-800 rounded-lg appearance-none cursor-pointer accent-gray-400 focus:outline-none"
            />
          </div>

          {/* Green Cover */}
          <div className="space-y-1">
            <div className="flex justify-between text-[11px]">
              <span className="text-gray-400">Green Cover %</span>
              <span className="font-mono font-semibold text-white">{formatPercent(sliders.green_cover, false)}</span>
            </div>
            <input
              type="range"
              min="0"
              max="100"
              step="0.5"
              value={sliders.green_cover}
              onChange={(e) => handleSliderChange("green_cover", e.target.value)}
              className="w-full h-1 bg-gray-800 rounded-lg appearance-none cursor-pointer accent-emerald-500 focus:outline-none"
            />
          </div>

          {/* Built Up Area */}
          <div className="space-y-1">
            <div className="flex justify-between text-[11px]">
              <span className="text-gray-400">Built-Up Area %</span>
              <span className="font-mono font-semibold text-white">{formatPercent(sliders.built_up_area, false)}</span>
            </div>
            <input
              type="range"
              min="0"
              max="100"
              step="0.5"
              value={sliders.built_up_area}
              onChange={(e) => handleSliderChange("built_up_area", e.target.value)}
              className="w-full h-1 bg-gray-800 rounded-lg appearance-none cursor-pointer accent-indigo-500 focus:outline-none"
            />
          </div>

          {/* Distance to Park */}
          <div className="space-y-1">
            <div className="flex justify-between text-[11px]">
              <span className="text-gray-400">Distance to Major Park</span>
              <span className="font-mono font-semibold text-white">{formatDistance(sliders.distance_to_park)}</span>
            </div>
            <input
              type="range"
              min="0.01"
              max="10.0"
              step="0.05"
              value={sliders.distance_to_park}
              onChange={(e) => handleSliderChange("distance_to_park", e.target.value)}
              className="w-full h-1 bg-gray-800 rounded-lg appearance-none cursor-pointer accent-emerald-400 focus:outline-none"
            />
          </div>
        </div>
      </div>

      {/* Feature Contributions Horizontal Bar Chart */}
      <div className="space-y-2 pt-2 border-t border-[#1f2937]">
        <h3 className="text-[10px] font-bold font-display uppercase tracking-widest text-gray-400 flex items-center justify-between">
          <span>Feature Stress Contributions</span>
          <span className="font-mono text-gray-500 font-normal normal-case">Percent influence on OSI</span>
        </h3>
        
        {importanceData.length > 0 ? (
          <div className="h-44 w-full">
            <ResponsiveContainer width="100%" height="100%">
              <BarChart
                data={importanceData}
                layout="vertical"
                margin={{ top: 5, right: 10, left: -25, bottom: 5 }}
              >
                <XAxis type="number" domain={[0, 100]} hide />
                <YAxis
                  type="category"
                  dataKey="name"
                  stroke="#6b7280"
                  fontSize={9}
                  tickLine={false}
                  axisLine={false}
                />
                <Tooltip content={renderTooltip} cursor={{ fill: "rgba(255,255,255,0.02)" }} />
                <Bar dataKey="value" radius={[0, 4, 4, 0]} barSize={8}>
                  {importanceData.map((entry, index) => (
                    <Cell key={`cell-${index}`} fill={entry.color} />
                  ))}
                </Bar>
              </BarChart>
            </ResponsiveContainer>
          </div>
        ) : (
          <div className="h-32 w-full flex items-center justify-center bg-[#0a0f1e]/40 border border-[#1f2937]/50 rounded-xl">
            <p className="text-[10px] text-gray-500 font-mono uppercase tracking-wider animate-pulse">
              Waiting for prediction report...
            </p>
          </div>
        )}
      </div>
    </div>
  );
};

PredictPanel.propTypes = {
  initialValues: PropTypes.shape({
    ndvi: PropTypes.number,
    lst: PropTypes.number,
    pm25: PropTypes.number,
    no2: PropTypes.number,
    pop_density: PropTypes.number,
    green_cover: PropTypes.number,
    built_up_area: PropTypes.number,
    distance_to_park: PropTypes.number,
  }),
  onPredict: PropTypes.func.isRequired,
  predictionResult: PropTypes.shape({
    osi_score: PropTypes.number.isRequired,
    stress_level: PropTypes.string.isRequired,
    confidence: PropTypes.number.isRequired,
    feature_importance: PropTypes.object.isRequired,
  }),
  isPredicting: PropTypes.bool.isRequired,
  predictError: PropTypes.string,
};

export default PredictPanel;
