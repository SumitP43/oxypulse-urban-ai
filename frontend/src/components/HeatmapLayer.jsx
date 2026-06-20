import { useEffect } from "react";
import PropTypes from "prop-types";

/**
 * Declarative component for adding/updating Mapbox GL sources and layers.
 * Manages both density Heatmap and spatial Choropleth layers based on OSI score.
 */
export const HeatmapLayer = ({ map, data, viewMode, opacity = 0.85 }) => {
  useEffect(() => {
    if (!map || !data) return;

    const sourceId = "zones-source";
    const heatmapLayerId = "zones-heatmap";
    const choroplethLayerId = "zones-fill";
    const outlineLayerId = "zones-outline";

    // Wait until map style is loaded
    const addLayers = () => {
      // 1. Add Source if not present
      if (!map.getSource(sourceId)) {
        map.addSource(sourceId, {
          type: "geojson",
          data: data,
        });
      } else {
        map.getSource(sourceId).setData(data);
      }

      // 2. Add Heatmap Layer if not present
      if (!map.getLayer(heatmapLayerId)) {
        map.addLayer({
          id: heatmapLayerId,
          type: "heatmap",
          source: sourceId,
          maxzoom: 15,
          paint: {
            // Increase heatmap weight based on the Oxygen Stress Index
            "heatmap-weight": [
              "interpolate",
              ["linear"],
              ["get", "osi_score"],
              0, 0,
              1, 1
            ],
            // Heatmap intensity: scales with zoom levels
            "heatmap-intensity": [
              "interpolate",
              ["linear"],
              ["zoom"],
              0, 1,
              15, 3
            ],
            // Color ramp: blue/green (0) -> yellow (0.5) -> orange (0.8) -> red (1.0)
            "heatmap-color": [
              "interpolate",
              ["linear"],
              ["heatmap-density"],
              0, "rgba(0, 0, 255, 0)",
              0.2, "rgba(34, 197, 94, 0.6)",   // green (#22c55e)
              0.5, "rgba(245, 158, 11, 0.75)",  // amber (#f59e0b)
              0.8, "rgba(249, 115, 22, 0.85)",  // orange (#f97316)
              1.0, "rgba(239, 68, 68, 0.95)"    // red (#ef4444)
            ],
            // Heatmap radius: increases with zoom levels
            "heatmap-radius": [
              "interpolate",
              ["linear"],
              ["zoom"],
              0, 10,
              9, 20,
              15, 50
            ],
            // Global layer opacity
            "heatmap-opacity": opacity,
          },
        });
      }

      // 3. Add Choropleth Fill Layer if not present
      if (!map.getLayer(choroplethLayerId)) {
        map.addLayer({
          id: choroplethLayerId,
          type: "fill",
          source: sourceId,
          paint: {
            "fill-color": [
              "interpolate",
              ["linear"],
              ["get", "osi_score"],
              0.0, "#22c55e",  // green
              0.3, "#f59e0b",  // amber
              0.6, "#f97316",  // orange
              0.8, "#ef4444"   // red
            ],
            "fill-opacity": [
              "case",
              ["boolean", ["feature-state", "hover"], false],
              0.8,
              0.55
            ],
          },
        });
      }

      // 4. Add Outline Layer if not present
      if (!map.getLayer(outlineLayerId)) {
        map.addLayer({
          id: outlineLayerId,
          type: "line",
          source: sourceId,
          layout: {},
          paint: {
            "line-color": [
              "case",
              ["boolean", ["feature-state", "hover"], false],
              "#ffffff",
              "rgba(31, 41, 55, 0.5)"
            ],
            "line-width": [
              "case",
              ["boolean", ["feature-state", "hover"], false],
              2,
              1
            ],
          },
        });
      }

      // 5. Synchronize visibility based on viewMode
      if (viewMode === "heatmap") {
        map.setLayoutProperty(heatmapLayerId, "visibility", "visible");
        map.setLayoutProperty(choroplethLayerId, "visibility", "none");
        map.setLayoutProperty(outlineLayerId, "visibility", "none");
      } else {
        map.setLayoutProperty(heatmapLayerId, "visibility", "none");
        map.setLayoutProperty(choroplethLayerId, "visibility", "visible");
        map.setLayoutProperty(outlineLayerId, "visibility", "visible");
      }
    };

    // If map style is already loaded, add immediately, else listen to load event
    if (map.isStyleLoaded()) {
      addLayers();
    } else {
      map.once("style.load", addLayers);
    }

    // Clean up layers and sources on unmount (or when viewMode changes)
    return () => {
      // We don't remove the source/layers on fast renders to avoid blinking,
      // but let's toggle visibility instantly if style is still there.
      if (map.getStyle()) {
        if (map.getLayer(heatmapLayerId)) {
          if (viewMode === "heatmap") {
            map.setLayoutProperty(heatmapLayerId, "visibility", "visible");
            map.setLayoutProperty(choroplethLayerId, "visibility", "none");
            map.setLayoutProperty(outlineLayerId, "visibility", "none");
          } else {
            map.setLayoutProperty(heatmapLayerId, "visibility", "none");
            map.setLayoutProperty(choroplethLayerId, "visibility", "visible");
            map.setLayoutProperty(outlineLayerId, "visibility", "visible");
          }
        }
      }
    };
  }, [map, data, viewMode, opacity]);

  return null;
};

HeatmapLayer.propTypes = {
  map: PropTypes.object,
  data: PropTypes.object,
  viewMode: PropTypes.oneOf(["heatmap", "choropleth"]).isRequired,
  opacity: PropTypes.number,
};

export default HeatmapLayer;
