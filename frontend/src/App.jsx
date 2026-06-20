import React, { useState, useEffect, useMemo } from "react";
import { X, AlertCircle } from "lucide-react";
import Navbar from "./components/Navbar";
import MapView from "./components/MapView";
import ZoneCard from "./components/ZoneCard";
import PredictPanel from "./components/PredictPanel";
import AnalyticsDashboard from "./components/AnalyticsDashboard";
import { useZoneData } from "./hooks/useZoneData";
import { usePredict } from "./hooks/usePredict";

export const App = () => {
  const [darkMode, setDarkMode] = useState(true);
  const [activeCity, setActiveCity] = useState("delhi");
  const [selectedZone, setSelectedZone] = useState(null);
  
  // Predict overrides (when clicking "Predict Similar Zone")
  const [predictInputOverride, setPredictInputOverride] = useState(null);

  // Load custom hooks
  const { 
    zones: zonesGeoJSON, 
    loading: zonesLoading, 
    error: zonesError, 
    isFallback: zonesIsFallback,
    refetch: refetchZones
  } = useZoneData();

  const {
    prediction: predictionResult,
    loading: isPredicting,
    error: predictError,
    predict,
    isFallback: predictIsFallback
  } = usePredict();

  // Parse flat zones array for analytics
  const zonesList = useMemo(() => {
    if (!zonesGeoJSON || !zonesGeoJSON.features) return [];
    return zonesGeoJSON.features.map(f => f.properties);
  }, [zonesGeoJSON]);

  // Handle dark mode DOM classes
  useEffect(() => {
    const root = window.document.documentElement;
    if (darkMode) {
      root.classList.add("dark");
      root.style.backgroundColor = "#0a0f1e";
    } else {
      root.classList.remove("dark");
      root.style.backgroundColor = "#f9fafb";
    }
  }, [darkMode]);

  const toggleDarkMode = () => {
    setDarkMode(!darkMode);
  };

  const handlePredictSimilar = (zone) => {
    // Populate the sliders inside PredictPanel
    setPredictInputOverride({
      ndvi: zone.ndvi,
      lst: zone.lst,
      pm25: zone.pm25,
      no2: zone.no2,
      pop_density: zone.pop_density,
      green_cover: zone.green_cover,
      built_up_area: zone.built_up_area,
      distance_to_park: zone.distance_to_park,
    });
  };

  return (
    <div className={`w-screen h-screen flex flex-col overflow-hidden font-sans ${
      darkMode ? "bg-[#0a0f1e] text-gray-200" : "bg-[#f3f4f6] text-[#1f2937]"
    }`}>
      {/* NAVBAR */}
      <Navbar
        darkMode={darkMode}
        toggleDarkMode={toggleDarkMode}
        activeCity={activeCity}
        onCityChange={setActiveCity}
      />

      {/* MAIN CONTAINER */}
      <div className="flex-1 flex overflow-hidden pt-16">
        
        {/* LEFT COLUMN: Controls & Dashboards (40% width) */}
        <div className="w-[40%] h-full overflow-y-auto p-5 space-y-5 flex flex-col border-r border-[#1f2937]/80 scrollbar-thin">
          
          {/* Fallback alert banners */}
          {(zonesIsFallback || predictIsFallback) && (
            <div className="bg-amber-500/10 border border-amber-500/20 rounded-xl p-3 flex items-start space-x-3 text-amber-400 text-xs">
              <AlertCircle className="w-4 h-4 shrink-0 mt-0.5" />
              <div>
                <span className="font-semibold block">Standalone Demo Sandbox Active</span>
                Backend API is currently offline. Map visualization, summaries, and real-time predictor calculations are computed locally.
              </div>
            </div>
          )}

          {/* 1. Zone Detail Card (Shows when a zone is selected on Map) */}
          {selectedZone && (
            <div className="relative">
              <button
                onClick={() => setSelectedZone(null)}
                className="absolute top-3 right-3 p-1 rounded-full text-gray-500 hover:text-white hover:bg-gray-800 transition-colors z-10"
                aria-label="Dismiss details"
              >
                <X className="w-4 h-4" />
              </button>
              <ZoneCard
                zone={selectedZone}
                onPredictSimilar={handlePredictSimilar}
              />
            </div>
          )}

          {/* 2. Interactive Predictor sliders sandbox */}
          <PredictPanel
            initialValues={predictInputOverride}
            onPredict={predict}
            predictionResult={predictionResult}
            isPredicting={isPredicting}
            predictError={predictError}
          />

          {/* 3. Aggregated statistical analytics dashboard */}
          <AnalyticsDashboard zonesList={zonesList} />
        </div>

        {/* RIGHT COLUMN: Map Visualizer (60% width) */}
        <div className="w-[60%] h-full relative">
          {zonesLoading ? (
            <div className="w-full h-full flex flex-col items-center justify-center bg-[#070b15] space-y-4">
              <div className="w-10 h-10 border-4 border-emerald-500 border-t-transparent rounded-full animate-spin"></div>
              <p className="text-xs font-mono uppercase tracking-widest text-gray-500">
                Initializing GIS Cartography...
              </p>
            </div>
          ) : (
            <MapView
              zonesData={zonesGeoJSON}
              selectedZone={selectedZone}
              onSelectZone={setSelectedZone}
              onPredictSimilar={handlePredictSimilar}
            />
          )}
        </div>

      </div>
    </div>
  );
};

export default App;
