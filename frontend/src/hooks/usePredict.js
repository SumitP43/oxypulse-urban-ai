import { useState, useCallback } from "react";
import axios from "axios";
import { classifyOSI } from "../utils/osiClassifier";

const API_URL = import.meta.env.VITE_API_URL || "http://localhost:8000";

/**
 * Custom React hook to request real-time OSI predictions from the backend.
 * Gracefully falls back to local calculations if the API service is unavailable.
 * 
 * @returns {object} { prediction, loading, error, predict, isFallback }
 */
export const usePredict = () => {
  const [prediction, setPrediction] = useState(null);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState(null);
  const [isFallback, setIsFallback] = useState(false);

  const predict = useCallback(async (features) => {
    setLoading(true);
    setError(null);
    try {
      // API call to predict
      const response = await axios.post(`${API_URL}/predict`, {
        ndvi: Number(features.ndvi),
        lst: Number(features.lst),
        pm25: Number(features.pm25),
        no2: Number(features.no2),
        pop_density: Number(features.pop_density),
        green_cover: Number(features.green_cover),
        built_up_area: Number(features.built_up_area),
        distance_to_park: Number(features.distance_to_park)
      });
      
      if (response.data && response.data.osi_score !== undefined) {
        setPrediction(response.data);
        setIsFallback(false);
        setLoading(false);
        return response.data;
      } else {
        throw new Error("Invalid response format from prediction API");
      }
    } catch (err) {
      console.warn("Prediction API failed, using local analytical model fallback.", err);
      setIsFallback(true);
      setError(err.message || "Failed to contact prediction server");

      // Local analytical model fallback calculation
      const ndvi = Number(features.ndvi);
      const lst = Number(features.lst);
      const pm25 = Number(features.pm25);
      const no2 = Number(features.no2);

      // OSI formula: 0.30*(1 - NDVI) + 0.25*LST_norm + 0.25*PM25_norm + 0.20*NO2_norm
      const osiScore = 0.30 * (1.0 - ndvi) + 0.25 * lst + 0.25 * pm25 + 0.20 * no2;
      const finalOsi = Math.max(0.0, Math.min(1.0, osiScore));

      const classification = classifyOSI(finalOsi);

      // Simple relative contribution weights for local mock feature importance
      const rawWeights = {
        ndvi: 0.30 * (1.0 - ndvi),
        lst: 0.25 * lst,
        pm25: 0.25 * pm25,
        no2: 0.20 * no2,
        pop_density: 0.0,
        green_cover: 0.0,
        built_up_area: 0.0,
        distance_to_park: 0.0
      };
      
      const sumWeights = Object.values(rawWeights).reduce((a, b) => a + b, 0);
      const localImportance = {};
      Object.keys(rawWeights).forEach(key => {
        localImportance[key] = sumWeights > 0 ? rawWeights[key] / sumWeights : 1 / 8;
      });

      const fallbackResult = {
        osi_score: Number(finalOsi.toFixed(4)),
        stress_level: classification.level,
        confidence: 0.80, // fallback mode confidence
        feature_importance: localImportance
      };

      // Simulate a small network delay for a better UX feel
      await new Promise(resolve => setTimeout(resolve, 150));
      setPrediction(fallbackResult);
      setLoading(false);
      return fallbackResult;
    }
  }, []);

  return {
    prediction,
    loading,
    error,
    predict,
    isFallback
  };
};

export default usePredict;
