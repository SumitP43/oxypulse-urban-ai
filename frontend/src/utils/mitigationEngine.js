/**
 * Analyzes the environmental parameters of a zone and returns customized,
 * actionable mitigation recommendations with simulated outputs.
 * 
 * @param {object} zone - The zone properties dictionary containing ndvi, lst, pm25, no2, etc.
 * @returns {Array<object>} List of mitigation recommendations.
 */
export const getMitigationRecommendations = (zone) => {
  if (!zone) return [];

  const recommendations = [];

  const ndvi = Number(zone.ndvi);
  const lst = Number(zone.lst);
  const pm25 = Number(zone.pm25);
  const no2 = Number(zone.no2);

  // 1. Check for Vegetation / NDVI stress (threshold: ndvi < 0.40)
  if (ndvi < 0.40) {
    recommendations.push({
      id: "afforestation",
      title: "Urban Forestry Initiative",
      description: "Deploy a Miyawaki mini-forest project and increase street-level planting to boost local oxygen output and improve soil absorption.",
      icon: "leaf",
      actionLabel: "Simulate Planting",
      impactText: "NDVI +0.25, Green Cover +20%",
      simulatedFeatures: {
        ...zone,
        ndvi: Math.min(1.0, Number((ndvi + 0.25).toFixed(3))),
        green_cover: Math.min(100.0, Number((Number(zone.green_cover || 0) + 20.0).toFixed(1))),
        distance_to_park: Math.max(0.05, Number((Number(zone.distance_to_park || 1.0) * 0.4).toFixed(2))),
      }
    });
  }

  // 2. Check for Land Surface Temperature / Heat stress (threshold: lst > 0.45)
  if (lst > 0.45) {
    recommendations.push({
      id: "cool_roofs",
      title: "Cool Roofs & Albedo Shading",
      description: "Apply high-reflectivity coatings to building roofs and repave parking zones with high-albedo, permeable surfaces to combat the Urban Heat Island effect.",
      icon: "thermometer",
      actionLabel: "Simulate Cool Roofs",
      impactText: "LST -0.20, Built-up Area -8%",
      simulatedFeatures: {
        ...zone,
        lst: Math.max(0.0, Number((lst - 0.20).toFixed(3))),
        built_up_area: Math.max(0.0, Number((Number(zone.built_up_area || 0) - 8.0).toFixed(1)))
      }
    });
  }

  // 3. Check for PM2.5 / Particulate dust stress (threshold: pm25 > 0.45)
  if (pm25 > 0.45) {
    recommendations.push({
      id: "pm_barriers",
      title: "Clean Air Green Buffers",
      description: "Plant multi-layered evergreen hedge barriers along major roads and install mechanical carbon-absorbing filter pillars at central intersections.",
      icon: "wind",
      actionLabel: "Simulate Air Barriers",
      impactText: "PM2.5 -0.25",
      simulatedFeatures: {
        ...zone,
        pm25: Math.max(0.0, Number((pm25 - 0.25).toFixed(3)))
      }
    });
  }

  // 4. Check for NO2 / Traffic gas stress (threshold: no2 > 0.45)
  if (no2 > 0.45) {
    recommendations.push({
      id: "low_emission_zone",
      title: "Low-Emission Transit Zone",
      description: "Enforce vehicular flow restrictions, establish clean transit corridors, and transition public municipal fleets to electric drivetrains.",
      icon: "shieldAlert",
      actionLabel: "Simulate LEZ Traffic",
      impactText: "NO2 -0.22",
      simulatedFeatures: {
        ...zone,
        no2: Math.max(0.0, Number((no2 - 0.22).toFixed(3)))
      }
    });
  }

  // Fallback: If no parameters triggered stress flags, suggest conservation
  if (recommendations.length === 0) {
    recommendations.push({
      id: "conservation",
      title: "Ecological Conservation",
      description: "This zone has excellent environmental indicators. Preserve current status through canopy maintenance and hydration preservation.",
      icon: "leaf",
      actionLabel: "Enhance Canopy",
      impactText: "NDVI +0.05, Green Cover +5%",
      simulatedFeatures: {
        ...zone,
        ndvi: Math.min(1.0, Number((ndvi + 0.05).toFixed(3))),
        green_cover: Math.min(100.0, Number((Number(zone.green_cover || 0) + 5.0).toFixed(1)))
      }
    });
  }

  return recommendations;
};
