import React, { useEffect, useRef, useState, useMemo } from "react";
import PropTypes from "prop-types";
import mapboxgl from "mapbox-gl";
import { Search, Map, Layers, RefreshCw, AlertTriangle } from "lucide-react";
import { HeatmapLayer } from "./HeatmapLayer";
import { classifyOSI } from "../utils/osiClassifier";
import { formatNumber } from "../utils/formatters";

// Validate token (must exist and start with Mapbox public token prefix 'pk.')
const MAPBOX_TOKEN = import.meta.env.VITE_MAPBOX_TOKEN || "";
const isValidToken = MAPBOX_TOKEN && MAPBOX_TOKEN.trim() !== "" && MAPBOX_TOKEN.startsWith("pk.");
if (isValidToken) {
  mapboxgl.accessToken = MAPBOX_TOKEN;
}

export const MapView = ({ zonesData, selectedZone, onSelectZone, onPredictSimilar }) => {
  const mapContainerRef = useRef(null);
  const mapRef = useRef(null);
  const [mapLoaded, setMapLoaded] = useState(false);
  const [viewMode, setViewMode] = useState("choropleth"); // 'heatmap' or 'choropleth'
  const [searchQuery, setSearchQuery] = useState("");
  const [searchResults, setSearchResults] = useState([]);
  const [mapError, setMapError] = useState(!isValidToken);
  const [hoveredZoneName, setHoveredZoneName] = useState(null);

  // Normalize GeoJSON features to flat array for easy searching
  const zonesList = useMemo(() => {
    if (!zonesData || !zonesData.features) return [];
    return zonesData.features.map(f => f.properties);
  }, [zonesData]);

  // Handle Search Queries
  useEffect(() => {
    if (!searchQuery.trim()) {
      setSearchResults([]);
      return;
    }
    const filtered = zonesList.filter(z =>
      z.name.toLowerCase().includes(searchQuery.toLowerCase())
    ).slice(0, 5);
    setSearchResults(filtered);
  }, [searchQuery, zonesList]);

  // Mapbox GL JS Initialization
  useEffect(() => {
    if (mapError || !mapContainerRef.current || mapRef.current) return;

    try {
      const map = new mapboxgl.Map({
        container: mapContainerRef.current,
        style: "mapbox://styles/mapbox/dark-v11",
        center: [77.2090, 28.6139], // New Delhi center
        zoom: 10.2,
        pitch: 15,
        attributionControl: false,
      });

      map.addControl(new mapboxgl.NavigationControl({ showCompass: false }), "top-left");

      map.on("load", () => {
        setMapLoaded(true);
      });

      map.on("error", (e) => {
        console.error("Mapbox error:", e);
        setMapError(true);
      });

      // Handle click events on the choropleth fill layer
      map.on("click", "zones-fill", (e) => {
        if (e.features && e.features.length > 0) {
          const clickedProps = e.features[0].properties;
          onSelectZone(clickedProps);
        }
      });

      // Hover effects
      let hoveredFeatureId = null;
      map.on("mousemove", "zones-fill", (e) => {
        if (e.features.length > 0) {
          map.getCanvas().style.cursor = "pointer";
          
          if (hoveredFeatureId !== null) {
            map.setFeatureState(
              { source: "zones-source", id: hoveredFeatureId },
              { hover: false }
            );
          }
          
          hoveredFeatureId = e.features[0].id || e.features[0].properties.zone_id;
          setHoveredZoneName(e.features[0].properties.name);

          map.setFeatureState(
            { source: "zones-source", id: hoveredFeatureId },
            { hover: true }
          );
        }
      });

      map.on("mouseleave", "zones-fill", () => {
        map.getCanvas().style.cursor = "";
        setHoveredZoneName(null);
        if (hoveredFeatureId !== null) {
          map.setFeatureState(
            { source: "zones-source", id: hoveredFeatureId },
            { hover: false }
          );
          hoveredFeatureId = null;
        }
      });

      mapRef.current = map;
    } catch (err) {
      console.error("Failed to initialize Mapbox:", err);
      setMapError(true);
    }

    return () => {
      if (mapRef.current) {
        mapRef.current.remove();
        mapRef.current = null;
      }
    };
  }, [mapError, onSelectZone]);

  // Fly to selected zone when selection changes externally
  useEffect(() => {
    if (!mapRef.current || !mapLoaded || !selectedZone) return;
    mapRef.current.flyTo({
      center: [selectedZone.lng, selectedZone.lat],
      zoom: 12.5,
      essential: true,
      duration: 1500
    });
  }, [selectedZone, mapLoaded]);

  const handleSearchResultClick = (zone) => {
    onSelectZone(zone);
    setSearchQuery("");
    setSearchResults([]);
  };

  // ----------------------------------------------------
  // INTERACTIVE SVG MAP FALLBACK ( Delhi Grid Layout )
  // ----------------------------------------------------
  const renderSVGFallback = () => {
    // Delhi is roughly bounds [76.8, 28.4] to [77.4, 28.9]
    // We map lng -> X (0 to 1000) and lat -> Y (1000 to 0)
    const minLng = 76.95;
    const maxLng = 77.35;
    const minLat = 28.45;
    const maxLat = 28.85;

    const project = (lat, lng) => {
      const x = ((lng - minLng) / (maxLng - minLng)) * 100;
      const y = 100 - ((lat - minLat) / (maxLat - minLat)) * 100;
      return { x, y };
    };

    return (
      <div className="relative w-full h-full bg-[#070b15] flex flex-col items-center justify-center p-4">
        {/* Fallback Banner */}
        <div className="absolute top-20 left-6 right-6 bg-amber-500/10 border border-amber-500/20 rounded-xl px-4 py-3 z-10 flex items-center space-x-3 text-amber-400">
          <AlertTriangle className="w-5 h-5 shrink-0" />
          <div className="text-xs">
            <span className="font-semibold block">Mapbox Developer Token Missing</span>
            Running in Local Sandbox Mode. An interactive vector simulation map of Delhi is displayed below.
          </div>
        </div>

        {/* Vector SVG Grid */}
        <div className="w-full max-w-2xl aspect-[4/3] bg-[#0a0f1e] border border-[#1f2937] rounded-2xl relative p-6 shadow-inner flex flex-col justify-between overflow-hidden">
          {/* Compass grid lines */}
          <div className="absolute inset-0 grid grid-cols-6 grid-rows-6 opacity-[0.03] pointer-events-none">
            {Array.from({ length: 36 }).map((_, i) => (
              <div key={i} className="border border-white"></div>
            ))}
          </div>

          {/* SVG Map Canvas */}
          <svg className="w-full h-full z-0 select-none cursor-crosshair" viewBox="0 0 100 100">
            {/* Draw grid references */}
            <circle cx="50" cy="50" r="40" fill="none" stroke="#1f2937" strokeWidth="0.25" strokeDasharray="1 1" />
            <circle cx="50" cy="50" r="20" fill="none" stroke="#1f2937" strokeWidth="0.25" strokeDasharray="1 1" />
            <line x1="50" y1="0" x2="50" y2="100" stroke="#1f2937" strokeWidth="0.15" strokeDasharray="2 2" />
            <line x1="0" y1="50" x2="100" y2="50" stroke="#1f2937" strokeWidth="0.15" strokeDasharray="2 2" />

            {/* Render Zones */}
            {zonesList.map((zone) => {
              const { x, y } = project(zone.lat, zone.lng);
              const isSelected = selectedZone && selectedZone.zone_id === zone.zone_id;
              const classification = classifyOSI(zone.osi_score);
              
              // Custom layout sizes based on zones
              const width = viewMode === "heatmap" ? 4 : 3;
              const height = viewMode === "heatmap" ? 4 : 3;
              const rx = viewMode === "heatmap" ? 2 : 0.5;

              return (
                <g key={zone.zone_id} className="transition-all duration-300">
                  <rect
                    x={x - width/2}
                    y={y - height/2}
                    width={width}
                    height={height}
                    rx={rx}
                    fill={classification.color}
                    fillOpacity={viewMode === "heatmap" ? 0.45 : (isSelected ? 0.95 : 0.65)}
                    stroke={isSelected ? "#ffffff" : "#070b15"}
                    strokeWidth={isSelected ? 0.6 : 0.25}
                    className="cursor-pointer hover:opacity-100 hover:scale-110 origin-center transition-all duration-200"
                    onClick={() => onSelectZone(zone)}
                    onMouseEnter={() => setHoveredZoneName(zone.name)}
                    onMouseLeave={() => setHoveredZoneName(null)}
                  />
                  {viewMode === "heatmap" && (
                    <circle
                      cx={x}
                      cy={y}
                      r={6}
                      fill={classification.color}
                      fillOpacity={0.15}
                      className="pointer-events-none"
                    />
                  )}
                </g>
              );
            })}
          </svg>

          {/* Compass Rose Info */}
          <div className="absolute bottom-4 left-4 text-[9px] font-mono text-gray-500 uppercase tracking-widest pointer-events-none">
            GRID SCALE: ~700m/div <br />
            CENTER COORDINATES: 28.6139° N, 77.2090° E
          </div>
        </div>
      </div>
    );
  };

  return (
    <div className="relative w-full h-full flex flex-col bg-[#070b15]">
      {/* Search Overlay */}
      <div className="absolute top-4 left-4 right-4 z-40 max-w-sm">
        <div className="relative flex items-center bg-[#111827] border border-[#1f2937] rounded-xl px-3 py-2 shadow-2xl focus-within:border-emerald-500/50 transition-all duration-200">
          <Search className="w-4 h-4 text-gray-400 mr-2" />
          <input
            type="text"
            placeholder="Search urban zone..."
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            className="bg-transparent border-none p-0 w-full text-xs text-white placeholder-gray-500 focus:ring-0 focus:outline-none"
          />
          {searchQuery && (
            <button
              onClick={() => setSearchQuery("")}
              className="text-[10px] text-gray-500 hover:text-white uppercase font-mono tracking-wider ml-1"
            >
              Clear
            </button>
          )}
        </div>

        {/* Search Results Dropdown */}
        {searchResults.length > 0 && (
          <div className="mt-1 bg-[#111827] border border-[#1f2937] rounded-xl shadow-2xl overflow-hidden max-h-48 overflow-y-auto">
            {searchResults.map((result) => {
              const config = classifyOSI(result.osi_score);
              return (
                <button
                  key={result.zone_id}
                  onClick={() => handleSearchResultClick(result)}
                  className="w-full text-left px-3 py-2 text-xs hover:bg-[#1f2937] flex justify-between items-center border-b border-[#1f2937]/50 last:border-b-0 transition-colors"
                >
                  <div className="truncate pr-4">
                    <p className="font-semibold text-white truncate">{result.name}</p>
                    <p className="text-[10px] text-gray-400 font-mono capitalize">
                      {result.pop_density.toLocaleString()} pop/km²
                    </p>
                  </div>
                  <span
                    className="shrink-0 text-[10px] font-mono font-bold px-1.5 py-0.5 rounded"
                    style={{ backgroundColor: `${config.color}20`, color: config.color }}
                  >
                    OSI {result.osi_score.toFixed(2)}
                  </span>
                </button>
              );
            })}
          </div>
        )}
      </div>

      {/* Layer Toggle controls (Heatmap vs Choropleth) */}
      <div className="absolute top-4 right-4 z-40 bg-[#111827] border border-[#1f2937] rounded-xl p-1 shadow-2xl flex space-x-1">
        <button
          onClick={() => setViewMode("choropleth")}
          className={`flex items-center space-x-1.5 px-3 py-1.5 rounded-lg text-xs font-semibold tracking-wider uppercase transition-all duration-200 ${
            viewMode === "choropleth"
              ? "bg-emerald-500 text-slate-950 font-bold"
              : "text-gray-400 hover:text-white"
          }`}
        >
          <Layers className="w-3.5 h-3.5" />
          <span>Zones</span>
        </button>
        <button
          onClick={() => setViewMode("heatmap")}
          className={`flex items-center space-x-1.5 px-3 py-1.5 rounded-lg text-xs font-semibold tracking-wider uppercase transition-all duration-200 ${
            viewMode === "heatmap"
              ? "bg-emerald-500 text-slate-950 font-bold"
              : "text-gray-400 hover:text-white"
          }`}
        >
          <Map className="w-3.5 h-3.5" />
          <span>Heatmap</span>
        </button>
      </div>

      {/* Hover tooltip overlay */}
      {hoveredZoneName && (
        <div className="absolute top-16 left-4 z-40 bg-[#111827]/90 backdrop-blur-sm border border-[#1f2937] rounded-lg px-2.5 py-1 text-[10px] text-white font-mono shadow-md uppercase tracking-wider">
          Hovering: {hoveredZoneName}
        </div>
      )}

      {/* MAP CANVAS CONTAINER */}
      {!mapError ? (
        <div ref={mapContainerRef} className="w-full h-full">
          {mapLoaded && mapRef.current && (
            <HeatmapLayer
              map={mapRef.current}
              data={zonesData}
              viewMode={viewMode}
              opacity={0.85}
            />
          )}
        </div>
      ) : (
        renderSVGFallback()
      )}

      {/* Legend overlay */}
      <div className="absolute bottom-6 right-6 z-40 bg-[#111827] border border-[#1f2937] rounded-xl p-3 shadow-2xl w-48 text-gray-200 backdrop-blur-sm bg-opacity-95">
        <h4 className="text-[10px] font-bold font-display uppercase tracking-widest text-gray-400 mb-2">
          OSI Index Levels
        </h4>
        <div className="space-y-1.5 text-[11px] font-sans">
          <div className="flex items-center justify-between">
            <div className="flex items-center space-x-2">
              <span className="w-2.5 h-2.5 rounded-full bg-[#22c55e]"></span>
              <span>Low Stress</span>
            </div>
            <span className="font-mono text-gray-400 text-[10px]">0.00-0.29</span>
          </div>
          <div className="flex items-center justify-between">
            <div className="flex items-center space-x-2">
              <span className="w-2.5 h-2.5 rounded-full bg-[#f59e0b]"></span>
              <span>Moderate</span>
            </div>
            <span className="font-mono text-gray-400 text-[10px]">0.30-0.59</span>
          </div>
          <div className="flex items-center justify-between">
            <div className="flex items-center space-x-2">
              <span className="w-2.5 h-2.5 rounded-full bg-[#f97316]"></span>
              <span>High Stress</span>
            </div>
            <span className="font-mono text-gray-400 text-[10px]">0.60-0.79</span>
          </div>
          <div className="flex items-center justify-between">
            <div className="flex items-center space-x-2">
              <span className="w-2.5 h-2.5 rounded-full bg-[#ef4444]"></span>
              <span>Critical</span>
            </div>
            <span className="font-mono text-gray-400 text-[10px]">0.80-1.00</span>
          </div>
        </div>
        <div className="border-t border-[#1f2937] mt-2.5 pt-2 flex justify-between items-center text-[9px] text-gray-500 font-mono uppercase">
          <span>OSI = f(NDVI, LST, PM2.5, NO₂)</span>
        </div>
      </div>
    </div>
  );
};

MapView.propTypes = {
  zonesData: PropTypes.object,
  selectedZone: PropTypes.object,
  onSelectZone: PropTypes.func.isRequired,
  onPredictSimilar: PropTypes.func.isRequired,
};

export default MapView;
