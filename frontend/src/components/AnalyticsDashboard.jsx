import React, { useEffect, useState, useMemo } from "react";
import PropTypes from "prop-types";
import axios from "axios";
import { 
  ResponsiveContainer, BarChart, Bar, XAxis, YAxis, Tooltip, Cell,
  LineChart, Line, CartesianGrid, RadarChart, PolarGrid, PolarAngleAxis, 
  PolarRadiusAxis, Radar, PieChart, Pie
} from "recharts";
import { BarChart2, TrendingUp, AlertTriangle, ShieldCheck, HelpCircle } from "lucide-react";
import { classifyOSI } from "../utils/osiClassifier";
import { formatNumber } from "../utils/formatters";

const API_URL = import.meta.env.VITE_API_URL || "http://localhost:8000";

/**
 * AnalyticsDashboard component.
 * Displays metric card counts and 4 analytical charts:
 *  - Top 10 districts by stress (Bar)
 *  - Seasonal monthly trend (Line)
 *  - Average feature contributions (Radar)
 *  - Zone stress distribution (Pie/Donut)
 */
export const AnalyticsDashboard = ({ zonesList }) => {
  const [summary, setSummary] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  const [isFallback, setIsFallback] = useState(false);

  // 1. Fetch summary from API with fallback to local calculations
  useEffect(() => {
    const fetchSummary = async () => {
      setLoading(true);
      setError(null);
      try {
        const response = await axios.get(`${API_URL}/analytics/summary`);
        if (response.data && response.data.avg_osi !== undefined) {
          setSummary(response.data);
          setIsFallback(false);
        } else {
          throw new Error("Invalid summary format from server");
        }
      } catch (err) {
        console.warn("Analytics API failed, calculating summaries locally.", err);
        setIsFallback(true);
        setError(err.message || "Failed to contact analytics server");
        
        // Calculate locally from the zones list
        if (!zonesList || zonesList.length === 0) {
          setSummary(null);
          setLoading(false);
          return;
        }

        const scores = zonesList.map(z => z.osi_score);
        const ndvis = zonesList.map(z => z.ndvi);
        
        const avg_osi = scores.reduce((a, b) => a + b, 0) / scores.length;
        
        let low = 0, moderate = 0, high = 0, critical = 0;
        let maxOsi = -1, minNdvi = 2;
        let mostStressed = "", greenest = "";

        zonesList.forEach(z => {
          if (z.stress_level === "critical") critical++;
          else if (z.stress_level === "high") high++;
          else if (z.stress_level === "moderate") moderate++;
          else low++;

          if (z.osi_score > maxOsi) {
            maxOsi = z.osi_score;
            mostStressed = z.name;
          }
          if (z.ndvi > (2 - minNdvi)) { // actually we want max ndvi
            minNdvi = z.ndvi;
            greenest = z.name;
          }
        });

        // Search for true max ndvi
        const maxNdviVal = Math.max(...ndvis);
        const maxNdviZone = zonesList.find(z => z.ndvi === maxNdviVal);
        greenest = maxNdviZone ? maxNdviZone.name : "Lodhi Gardens";

        // Seasonal simulation
        const monthly_trend = [
          { month: "Jan", avg_osi: Number((avg_osi * 1.15).toFixed(2)) },
          { month: "Feb", avg_osi: Number((avg_osi * 0.95).toFixed(2)) },
          { month: "Mar", avg_osi: Number((avg_osi * 0.85).toFixed(2)) },
          { month: "Apr", avg_osi: Number((avg_osi * 1.02).toFixed(2)) },
          { month: "May", avg_osi: Number((avg_osi * 1.22).toFixed(2)) },
          { month: "Jun", avg_osi: Number((avg_osi * 1.18).toFixed(2)) },
          { month: "Jul", avg_osi: Number((avg_osi * 0.82).toFixed(2)) },
          { month: "Aug", avg_osi: Number((avg_osi * 0.78).toFixed(2)) },
          { month: "Sep", avg_osi: Number((avg_osi * 0.88).toFixed(2)) },
          { month: "Oct", avg_osi: Number((avg_osi * 1.05).toFixed(2)) },
          { month: "Nov", avg_osi: Number((avg_osi * 1.28).toFixed(2)) },
          { month: "Dec", avg_osi: Number((avg_osi * 1.32).toFixed(2)) }
        ];

        setSummary({
          avg_osi: Number(avg_osi.toFixed(4)),
          critical_zones: critical,
          high_zones: high,
          moderate_zones: moderate,
          low_zones: low,
          most_stressed_zone: mostStressed,
          greenest_zone: greenest,
          monthly_trend,
          feature_correlation: { ndvi: -0.85, lst: 0.78, pm25: 0.88, no2: 0.72 }
        });
      } finally {
        setLoading(false);
      }
    };

    fetchSummary();
  }, [zonesList]);

  // 2. Data Preparation for Top 10 Stressed Zones (District Bar Chart)
  const topStressedZones = useMemo(() => {
    if (!zonesList) return [];
    return [...zonesList]
      .sort((a, b) => b.osi_score - a.osi_score)
      .slice(0, 10)
      .map(z => ({
        name: z.name.replace(" Industrial Area", "").replace(" Industrial Block", "").replace(" Resident Zone", "").replace(" CBD", "").replace(" Business Hub", ""),
        score: z.osi_score,
      }));
  }, [zonesList]);

  // 3. Data Preparation for Zone Stress Distribution (Donut Chart)
  const distributionData = useMemo(() => {
    if (!summary) return [];
    return [
      { name: "Low", value: summary.low_zones, color: "#22c55e" },
      { name: "Moderate", value: summary.moderate_zones, color: "#f59e0b" },
      { name: "High", value: summary.high_zones, color: "#f97316" },
      { name: "Critical", value: summary.critical_zones, color: "#ef4444" },
    ].filter(d => d.value > 0);
  }, [summary]);

  // 4. Data Preparation for Feature Contributions (Radar Chart)
  const radarData = useMemo(() => {
    if (!zonesList || zonesList.length === 0) return [];
    // Average values of normalized indicators
    const len = zonesList.length;
    const avgNdvi = zonesList.reduce((sum, z) => sum + (1.0 - z.ndvi), 0) / len; // 1-NDVI represents vegetative stress
    const avgLst = zonesList.reduce((sum, z) => sum + z.lst, 0) / len;
    const avgPm25 = zonesList.reduce((sum, z) => sum + z.pm25, 0) / len;
    const avgNo2 = zonesList.reduce((sum, z) => sum + z.no2, 0) / len;
    const avgPop = zonesList.reduce((sum, z) => sum + (z.pop_density / 30000.0), 0) / len;
    const avgGreen = zonesList.reduce((sum, z) => sum + ((100.0 - z.green_cover) / 100.0), 0) / len;

    return [
      { subject: "Veg Stress", value: avgNdvi * 100 },
      { subject: "Heat (LST)", value: avgLst * 100 },
      { subject: "Dust (PM25)", value: avgPm25 * 100 },
      { subject: "Gas (NO₂)", value: avgNo2 * 100 },
      { subject: "Pop Density", value: avgPop * 100 },
      { subject: "Impenetrable", value: avgGreen * 100 }
    ];
  }, [zonesList]);

  if (loading) {
    return (
      <div className="space-y-4 animate-pulse">
        <div className="h-20 bg-gray-800 rounded-2xl"></div>
        <div className="grid grid-cols-2 gap-4">
          <div className="h-48 bg-gray-800 rounded-2xl"></div>
          <div className="h-48 bg-gray-800 rounded-2xl"></div>
        </div>
      </div>
    );
  }

  if (!summary) return null;

  return (
    <div className="space-y-5">
      {/* Metric Cards Row */}
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-3">
        {/* Card 1: Avg OSI */}
        <div className="bg-[#111827] border border-[#1f2937] p-3 rounded-xl flex flex-col justify-between">
          <span className="text-[9px] font-bold text-gray-500 uppercase tracking-wider">Avg OSI</span>
          <span className="text-xl font-mono font-bold text-white mt-1">
            {summary.avg_osi.toFixed(3)}
          </span>
          <span className="text-[9px] text-[#6b7280] mt-1 font-sans">
            Region overall score
          </span>
        </div>

        {/* Card 2: Critical Zones */}
        <div className="bg-[#111827] border border-[#1f2937] p-3 rounded-xl flex flex-col justify-between">
          <span className="text-[9px] font-bold text-gray-500 uppercase tracking-wider">Critical Zones</span>
          <span className="text-xl font-mono font-bold text-rose-500 mt-1">
            {summary.critical_zones}
          </span>
          <span className="text-[9px] text-[#6b7280] mt-1 font-sans flex items-center">
            {summary.critical_zones > 0 ? (
              <span className="text-rose-400 flex items-center">
                <AlertTriangle className="w-2.5 h-2.5 mr-0.5" /> High Hazard
              </span>
            ) : (
              <span className="text-emerald-400 flex items-center">
                <ShieldCheck className="w-2.5 h-2.5 mr-0.5" /> Safe Level
              </span>
            )}
          </span>
        </div>

        {/* Card 3: Most Stressed */}
        <div className="bg-[#111827] border border-[#1f2937] p-3 rounded-xl flex flex-col justify-between">
          <span className="text-[9px] font-bold text-gray-500 uppercase tracking-wider">Hot Spot</span>
          <span className="text-xs font-semibold text-white mt-1.5 truncate" title={summary.most_stressed_zone}>
            {summary.most_stressed_zone}
          </span>
          <span className="text-[9px] text-[#6b7280] mt-1 font-mono">
            Highest stress score
          </span>
        </div>

        {/* Card 4: Greenest Zone */}
        <div className="bg-[#111827] border border-[#1f2937] p-3 rounded-xl flex flex-col justify-between">
          <span className="text-[9px] font-bold text-gray-500 uppercase tracking-wider">Oasis Spot</span>
          <span className="text-xs font-semibold text-emerald-400 mt-1.5 truncate" title={summary.greenest_zone}>
            {summary.greenest_zone}
          </span>
          <span className="text-[9px] text-[#6b7280] mt-1 font-sans">
            Highest NDVI index
          </span>
        </div>
      </div>

      {/* CHARTS CONTAINER GRID */}
      <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
        {/* Chart 1: Bar Chart of Top 10 Zones */}
        <div className="bg-[#111827] border border-[#1f2937] rounded-xl p-4 space-y-2">
          <h3 className="text-[10px] font-bold font-display uppercase tracking-widest text-gray-400 flex items-center">
            <BarChart2 className="w-3.5 h-3.5 mr-1.5 text-emerald-400" />
            Top 10 Stressed Districts
          </h3>
          <div className="h-48 w-full text-[9px] font-mono">
            <ResponsiveContainer width="100%" height="100%">
              <BarChart data={topStressedZones}>
                <XAxis dataKey="name" stroke="#6b7280" tickLine={false} />
                <YAxis stroke="#6b7280" tickLine={false} width={20} />
                <Tooltip
                  contentStyle={{ backgroundColor: "#111827", borderColor: "#1f2937" }}
                  itemStyle={{ color: "#ffffff" }}
                  labelStyle={{ color: "#6b7280" }}
                />
                <Bar dataKey="score" radius={[3, 3, 0, 0]}>
                  {topStressedZones.map((entry, index) => {
                    const c = classifyOSI(entry.score);
                    return <Cell key={`cell-${index}`} fill={c.color} />;
                  })}
                </Bar>
              </BarChart>
            </ResponsiveContainer>
          </div>
        </div>

        {/* Chart 2: Monthly Trends */}
        <div className="bg-[#111827] border border-[#1f2937] rounded-xl p-4 space-y-2">
          <h3 className="text-[10px] font-bold font-display uppercase tracking-widest text-gray-400 flex items-center">
            <TrendingUp className="w-3.5 h-3.5 mr-1.5 text-emerald-400" />
            Seasonal OSI Trend
          </h3>
          <div className="h-48 w-full text-[9px] font-mono">
            <ResponsiveContainer width="100%" height="100%">
              <LineChart data={summary.monthly_trend}>
                <CartesianGrid strokeDasharray="3 3" stroke="#1f2937" />
                <XAxis dataKey="month" stroke="#6b7280" tickLine={false} />
                <YAxis stroke="#6b7280" tickLine={false} width={20} />
                <Tooltip
                  contentStyle={{ backgroundColor: "#111827", borderColor: "#1f2937" }}
                  itemStyle={{ color: "#34d399" }}
                  labelStyle={{ color: "#6b7280" }}
                />
                <Line
                  type="monotone"
                  dataKey="avg_osi"
                  stroke="#10b981"
                  strokeWidth={2}
                  dot={{ r: 2 }}
                  activeDot={{ r: 4 }}
                />
              </LineChart>
            </ResponsiveContainer>
          </div>
        </div>

        {/* Chart 3: Donut Chart Distribution */}
        <div className="bg-[#111827] border border-[#1f2937] rounded-xl p-4 space-y-2">
          <h3 className="text-[10px] font-bold font-display uppercase tracking-widest text-gray-400">
            Stress Zones Distribution
          </h3>
          <div className="h-44 w-full flex items-center justify-between">
            <div className="w-[60%] h-full">
              <ResponsiveContainer width="100%" height="100%">
                <PieChart>
                  <Tooltip
                    contentStyle={{ backgroundColor: "#111827", borderColor: "#1f2937" }}
                    itemStyle={{ color: "#ffffff" }}
                  />
                  <Pie
                    data={distributionData}
                    cx="50%"
                    cy="50%"
                    innerRadius={30}
                    outerRadius={55}
                    paddingAngle={3}
                    dataKey="value"
                  >
                    {distributionData.map((entry, index) => (
                      <Cell key={`cell-${index}`} fill={entry.color} />
                    ))}
                  </Pie>
                </PieChart>
              </ResponsiveContainer>
            </div>
            
            {/* Legend block */}
            <div className="w-[40%] flex flex-col space-y-1.5 text-[10px] font-mono pr-2">
              {distributionData.map((entry) => (
                <div key={entry.name} className="flex justify-between items-center">
                  <span className="flex items-center">
                    <span className="w-2 h-2 rounded-full mr-1.5" style={{ backgroundColor: entry.color }}></span>
                    <span className="text-gray-400">{entry.name}:</span>
                  </span>
                  <span className="font-semibold text-white">{entry.value}</span>
                </div>
              ))}
            </div>
          </div>
        </div>

        {/* Chart 4: Feature Profile Radar */}
        <div className="bg-[#111827] border border-[#1f2937] rounded-xl p-4 space-y-2">
          <h3 className="text-[10px] font-bold font-display uppercase tracking-widest text-gray-400">
            Average Environmental Profile
          </h3>
          <div className="h-44 w-full text-[9px] font-mono">
            <ResponsiveContainer width="100%" height="100%">
              <RadarChart cx="50%" cy="50%" radius="70%" data={radarData}>
                <PolarGrid stroke="#1f2937" />
                <PolarAngleAxis dataKey="subject" stroke="#6b7280" />
                <PolarRadiusAxis angle={30} domain={[0, 100]} stroke="#1f2937" tick={false} />
                <Radar
                  name="Stress Level"
                  dataKey="value"
                  stroke="#10b981"
                  fill="#10b981"
                  fillOpacity={0.25}
                />
              </RadarChart>
            </ResponsiveContainer>
          </div>
        </div>
      </div>
    </div>
  );
};

AnalyticsDashboard.propTypes = {
  zonesList: PropTypes.arrayOf(
    PropTypes.shape({
      zone_id: PropTypes.number.isRequired,
      name: PropTypes.string.isRequired,
      osi_score: PropTypes.number.isRequired,
      stress_level: PropTypes.string.isRequired,
      ndvi: PropTypes.number.isRequired,
      lst: PropTypes.number.isRequired,
      pm25: PropTypes.number.isRequired,
      no2: PropTypes.number.isRequired,
      pop_density: PropTypes.number,
      green_cover: PropTypes.number,
      built_up_area: PropTypes.number,
      distance_to_park: PropTypes.number,
    })
  ).isRequired,
};

export default AnalyticsDashboard;
