/**
 * Classifies an Oxygen Stress Index (OSI) score into descriptive labels,
 * custom theme colors, and CSS styling classes for UI rendering.
 * 
 * Score levels:
 *  - 0.00 - 0.29 : Low (Green)
 *  - 0.30 - 0.59 : Moderate (Amber)
 *  - 0.60 - 0.79 : High (Orange)
 *  - 0.80 - 1.00 : Critical (Red)
 * 
 * @param {number} score - The OSI score [0, 1]
 * @returns {object} Classification configuration containing label, colors, and badge classes
 */
export const classifyOSI = (score) => {
  const s = Math.max(0, Math.min(1, score));

  if (s < 0.30) {
    return {
      level: "low",
      label: "Low Stress",
      color: "#22c55e",
      bgClass: "bg-emerald-500/10 text-emerald-400 border-emerald-500/20",
      bgSolidClass: "bg-emerald-500 text-white",
      textClass: "text-emerald-400",
      description: "Healthy zone. High vegetation cover, low pollution."
    };
  } else if (s < 0.60) {
    return {
      level: "moderate",
      label: "Moderate Stress",
      color: "#f59e0b",
      bgClass: "bg-amber-500/10 text-amber-400 border-amber-500/20",
      bgSolidClass: "bg-amber-500 text-slate-900",
      textClass: "text-amber-400",
      description: "Balanced urban environment with moderate vegetation and air quality."
    };
  } else if (s < 0.80) {
    return {
      level: "high",
      label: "High Stress",
      color: "#f97316",
      bgClass: "bg-orange-500/10 text-orange-400 border-orange-500/20",
      bgSolidClass: "bg-orange-500 text-white",
      textClass: "text-orange-400",
      description: "High stress. Heavy built-up area, thermal discomfort, elevated pollution."
    };
  } else {
    return {
      level: "critical",
      label: "Critical Stress",
      color: "#ef4444",
      bgClass: "bg-rose-500/10 text-rose-400 border-rose-500/20",
      bgSolidClass: "bg-rose-500 text-white",
      textClass: "text-rose-400",
      description: "Critical stress. Negligible green cover, severe urban heat, dangerous pollution."
    };
  }
};
export default classifyOSI;
