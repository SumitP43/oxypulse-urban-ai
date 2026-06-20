import { useState, useEffect, useCallback } from "react";
import axios from "axios";
import { mockGeoJSON } from "../data/mockZones";

const API_URL = import.meta.env.VITE_API_URL || "http://localhost:8000";

/**
 * Custom React hook to fetch GeoJSON zone data from the backend.
 * Gracefully falls back to mock GeoJSON data in the event of API failure.
 * 
 * @returns {object} { zones, loading, error, isFallback, refetch }
 */
export const useZoneData = () => {
  const [zones, setZones] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  const [isFallback, setIsFallback] = useState(false);

  const fetchZones = useCallback(async () => {
    setLoading(true);
    setError(null);
    try {
      const response = await axios.get(`${API_URL}/zones`);
      if (response.data && response.data.features) {
        setZones(response.data);
        setIsFallback(false);
      } else {
        throw new Error("Invalid GeoJSON format returned from server");
      }
    } catch (err) {
      console.warn("Failed to fetch zone data from backend API. Falling back to local mock data.", err);
      setError(err.message || "Failed to contact backend API");
      setZones(mockGeoJSON);
      setIsFallback(true);
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    fetchZones();
  }, [fetchZones]);

  return {
    zones,
    loading,
    error,
    isFallback,
    refetch: fetchZones
  };
};

export default useZoneData;
