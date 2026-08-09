import React from "react";
import PropTypes from "prop-types";
import { Leaf, Thermometer, Wind, ShieldAlert, Cpu } from "lucide-react";
import { classifyOSI } from "../utils/osiClassifier";
import { getMitigationRecommendations } from "../utils/mitigationEngine";
import {
  formatPercent,
  formatTemperature,
  formatPM25,
  formatNO2,
  formatPopDensity,
  formatDistance,
} from "../utils/formatters";

/**
 * Details card component for a selected zone.
 * Renders name, stress badge, score bar, raw feature readings, and an action button to sync parameters.
 */
export const ZoneCard = ({ zone, onPredictSimilar }) => {
  if (!zone) return null;

  const {
    name,
    osi_score,
    ndvi,
    lst,
    pm25,
    no2,
    pop_density,
    green_cover,
    built_up_area,
    distance_to_park,
  } = zone;

  const classConfig = classifyOSI(osi_score);

  return (
    <div className="bg-[#111827] border border-[#1f2937] rounded-xl p-4 shadow-xl text-gray-200 transition-all duration-300">
      {/* Header */}
      <div className="flex items-start justify-between mb-3">
        <div>
          <h3 className="font-display font-semibold text-white text-base leading-tight">
            {name}
          </h3>
          <span className="text-[10px] text-gray-500 font-mono">
            Zone ID: #{zone.zone_id || "Demo"}
          </span>
        </div>
        <span
          className={`px-2.5 py-0.5 rounded-full text-xs font-semibold border ${classConfig.bgClass}`}
        >
          {classConfig.label}
        </span>
      </div>

      {/* OSI Score Visual */}
      <div className="mb-4">
        <div className="flex justify-between items-end mb-1">
          <span className="text-xs text-gray-400 font-sans">Oxygen Stress Index</span>
          <span className="text-lg font-mono font-bold text-white">
            {osi_score.toFixed(3)}
          </span>
        </div>
        {/* Progress Bar */}
        <div className="w-full h-2 bg-gray-800 rounded-full overflow-hidden">
          <div
            className="h-full rounded-full transition-all duration-500"
            style={{
              width: `${osi_score * 100}%`,
              backgroundColor: classConfig.color,
            }}
          />
        </div>
      </div>

      {/* Core Satellite Features Grid */}
      <div className="grid grid-cols-2 gap-2.5 mb-4">
        {/* NDVI */}
        <div className="bg-[#0a0f1e]/60 border border-[#1f2937]/50 rounded-lg p-2.5 flex items-center space-x-2">
          <Leaf className="w-4 h-4 text-emerald-400 shrink-0" />
          <div>
            <p className="text-[10px] text-gray-500 uppercase font-sans">NDVI (Vegetation)</p>
            <p className="text-xs font-mono font-semibold text-white">
              {ndvi.toFixed(3)}
            </p>
          </div>
        </div>

        {/* LST */}
        <div className="bg-[#0a0f1e]/60 border border-[#1f2937]/50 rounded-lg p-2.5 flex items-center space-x-2">
          <Thermometer className="w-4 h-4 text-amber-400 shrink-0" />
          <div>
            <p className="text-[10px] text-gray-500 uppercase font-sans">LST (Land Temp)</p>
            <p className="text-xs font-mono font-semibold text-white">
              {formatTemperature(lst, true)}
            </p>
          </div>
        </div>

        {/* PM2.5 */}
        <div className="bg-[#0a0f1e]/60 border border-[#1f2937]/50 rounded-lg p-2.5 flex items-center space-x-2">
          <Wind className="w-4 h-4 text-sky-400 shrink-0" />
          <div>
            <p className="text-[10px] text-gray-500 uppercase font-sans">PM2.5 (Air)</p>
            <p className="text-xs font-mono font-semibold text-white">
              {formatPM25(pm25, true)}
            </p>
          </div>
        </div>

        {/* NO2 */}
        <div className="bg-[#0a0f1e]/60 border border-[#1f2937]/50 rounded-lg p-2.5 flex items-center space-x-2">
          <ShieldAlert className="w-4 h-4 text-rose-400 shrink-0" />
          <div>
            <p className="text-[10px] text-gray-500 uppercase font-sans">NO₂ (Gas)</p>
            <p className="text-xs font-mono font-semibold text-white">
              {formatNO2(no2, true)}
            </p>
          </div>
        </div>
      </div>

      {/* Additional Features List */}
      <div className="border-t border-[#1f2937] pt-3 text-xs space-y-1.5 mb-4">
        <div className="flex justify-between">
          <span className="text-gray-500 font-sans">Population Density:</span>
          <span className="text-gray-300 font-mono">{formatPopDensity(pop_density)}</span>
        </div>
        <div className="flex justify-between">
          <span className="text-gray-500 font-sans">Green Cover %:</span>
          <span className="text-gray-300 font-mono">{formatPercent(green_cover, false)}</span>
        </div>
        <div className="flex justify-between">
          <span className="text-gray-500 font-sans">Built-up Area %:</span>
          <span className="text-gray-300 font-mono">{formatPercent(built_up_area, false)}</span>
        </div>
        <div className="flex justify-between">
          <span className="text-gray-500 font-sans">Distance to Park:</span>
          <span className="text-gray-300 font-mono">{formatDistance(distance_to_park)}</span>
        </div>
      </div>

      {/* AI Mitigation Strategy Section */}
      <div className="border-t border-[#1f2937] pt-3 mb-4">
        <h4 className="text-[10px] font-bold font-display uppercase tracking-widest text-gray-400 mb-2.5">
          AI Mitigation Interventions
        </h4>
        <div className="space-y-2">
          {getMitigationRecommendations(zone).map((rec) => {
            const IconComponent = {
              leaf: Leaf,
              thermometer: Thermometer,
              wind: Wind,
              shieldAlert: ShieldAlert,
            }[rec.icon] || Leaf;

            return (
              <div
                key={rec.id}
                className="bg-[#0a0f1e]/40 border border-[#1f2937]/50 rounded-lg p-2.5 flex flex-col space-y-2 hover:border-emerald-500/20 transition-all duration-300"
              >
                <div className="flex items-start space-x-2">
                  <IconComponent className="w-4 h-4 text-emerald-400 shrink-0 mt-0.5" />
                  <div className="space-y-0.5">
                    <h5 className="text-[11px] font-bold text-white leading-tight">
                      {rec.title}
                    </h5>
                    <p className="text-[9px] text-gray-400 leading-normal">
                      {rec.description}
                    </p>
                  </div>
                </div>
                <div className="flex items-center justify-between pt-1.5 border-t border-[#1f2937]/20 text-[9px]">
                  <span className="text-emerald-400 font-mono font-medium">
                    {rec.impactText}
                  </span>
                  <button
                    onClick={() => onPredictSimilar(rec.simulatedFeatures)}
                    className="px-2 py-0.5 bg-emerald-500/10 hover:bg-emerald-500 hover:text-slate-950 text-emerald-400 rounded text-[9px] font-bold uppercase transition-all duration-200"
                  >
                    {rec.actionLabel}
                  </button>
                </div>
              </div>
            );
          })}
        </div>
      </div>

      {/* Actions */}
      <button
        onClick={() => onPredictSimilar(zone)}
        className="w-full flex items-center justify-center space-x-2 bg-[#0a0f1e] hover:bg-[#1f2937] border border-[#1f2937] active:scale-[0.98] text-gray-300 hover:text-white text-xs font-bold py-2 px-3 rounded-lg transition-all duration-200"
      >
        <Cpu className="w-4 h-4" />
        <span>Predict Similar Zone</span>
      </button>
    </div>
  );
};


ZoneCard.propTypes = {
  zone: PropTypes.shape({
    zone_id: PropTypes.number.isRequired,
    name: PropTypes.string.isRequired,
    osi_score: PropTypes.number.isRequired,
    ndvi: PropTypes.number.isRequired,
    lst: PropTypes.number.isRequired,
    pm25: PropTypes.number.isRequired,
    no2: PropTypes.number.isRequired,
    pop_density: PropTypes.number,
    green_cover: PropTypes.number,
    built_up_area: PropTypes.number,
    distance_to_park: PropTypes.number,
  }),
  onPredictSimilar: PropTypes.func.isRequired,
};

export default ZoneCard;
