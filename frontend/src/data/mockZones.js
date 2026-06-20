// 50 Urban zones across Delhi, India with coordinates and realistic characteristics
const DEHLI_ZONES_CONFIG = [
  // Industrial (10)
  { id: 1, name: "Okhla Industrial Area Ph-III", type: "industrial", lat: 28.5358, lng: 77.2721 },
  { id: 2, name: "Mayapuri Industrial Area", type: "industrial", lat: 28.6295, lng: 77.1302 },
  { id: 3, name: "Wazirpur Industrial Area", type: "industrial", lat: 28.6976, lng: 77.1658 },
  { id: 4, name: "Naraina Industrial Area", type: "industrial", lat: 28.6189, lng: 77.1388 },
  { id: 5, name: "Kirti Nagar Industrial Block", type: "industrial", lat: 28.6475, lng: 77.1472 },
  { id: 6, name: "Bawana Industrial Zone", type: "industrial", lat: 28.7981, lng: 77.0425 },
  { id: 7, name: "Narela Industrial Estate", type: "industrial", lat: 28.8472, lng: 77.0945 },
  { id: 8, name: "Patparganj Industrial Area", type: "industrial", lat: 28.6291, lng: 77.3025 },
  { id: 9, name: "Jahangirpuri Industrial Sector", type: "industrial", lat: 28.7289, lng: 77.1610 },
  { id: 10, name: "Anand Parbat Industrial Area", type: "industrial", lat: 28.6601, lng: 77.1852 },

  // Parks & Forests (10)
  { id: 11, name: "Lodhi Gardens", type: "park", lat: 28.5933, lng: 77.2198 },
  { id: 12, name: "Nehru Park Chanakyapuri", type: "park", lat: 28.5912, lng: 77.1950 },
  { id: 13, name: "Sanjay Van Forest", type: "park", lat: 28.5292, lng: 77.1672 },
  { id: 14, name: "Amrit Udyan (Mughal Gardens)", type: "park", lat: 28.6148, lng: 77.1990 },
  { id: 15, name: "Jahanpanah City Forest", type: "park", lat: 28.5250, lng: 77.2300 },
  { id: 16, name: "Deer Park Safdarjung", type: "park", lat: 28.5595, lng: 77.1945 },
  { id: 17, name: "Central Park Connaught Place", type: "park", lat: 28.6304, lng: 77.2177 },
  { id: 18, name: "Buddha Jayanti Park", type: "park", lat: 28.6130, lng: 77.1630 },
  { id: 19, name: "Yamuna Biodiversity Park", type: "park", lat: 28.7394, lng: 77.2272 },
  { id: 20, name: "Siri Fort Forest & Park", type: "park", lat: 28.5521, lng: 77.2215 },

  // Residential (20)
  { id: 21, name: "Dwarka Sector 6", type: "residential", lat: 28.5921, lng: 77.0723 },
  { id: 22, name: "Rohini Sector 9", type: "residential", lat: 28.7154, lng: 77.1232 },
  { id: 23, name: "Saket Resident Zone", type: "residential", lat: 28.5222, lng: 77.2089 },
  { id: 24, name: "Vasant Kunj Sector C", type: "residential", lat: 28.5385, lng: 77.1462 },
  { id: 25, name: "South Extension Part II", type: "residential", lat: 28.5678, lng: 77.2196 },
  { id: 26, name: "Greater Kailash I", type: "residential", lat: 28.5519, lng: 77.2345 },
  { id: 27, name: "Janakpuri C Block", type: "residential", lat: 28.6210, lng: 77.0850 },
  { id: 28, name: "Pitampura Enclave", type: "residential", lat: 28.6990, lng: 77.1350 },
  { id: 29, name: "Karol Bagh Residential", type: "residential", lat: 28.6475, lng: 77.1895 },
  { id: 30, name: "Lajpat Nagar III", type: "residential", lat: 28.5695, lng: 77.2425 },
  { id: 31, name: "Defence Colony", type: "residential", lat: 28.5725, lng: 77.2250 },
  { id: 32, name: "Safdarjung Enclave", type: "residential", lat: 28.5620, lng: 77.1990 },
  { id: 33, name: "RK Puram Sector 4", type: "residential", lat: 28.5699, lng: 77.1720 },
  { id: 34, name: "Green Park Colony", type: "residential", lat: 28.5590, lng: 77.2060 },
  { id: 35, name: "Shalimar Bagh East", type: "residential", lat: 28.7110, lng: 77.1550 },
  { id: 36, name: "Punjabi Bagh West", type: "residential", lat: 28.6670, lng: 77.1320 },
  { id: 37, name: "Paschim Vihar", type: "residential", lat: 28.6690, lng: 77.0980 },
  { id: 38, name: "Vikaspuri Block H", type: "residential", lat: 28.6360, lng: 77.0720 },
  { id: 39, name: "Malviya Nagar", type: "residential", lat: 28.5360, lng: 77.2080 },
  { id: 40, name: "Alaknanda Apartment Area", type: "residential", lat: 28.5255, lng: 77.2515 },

  // Commercial (10)
  { id: 41, name: "Connaught Place CBD", type: "commercial", lat: 28.6304, lng: 77.2177 },
  { id: 42, name: "Nehru Place Business Hub", type: "commercial", lat: 28.5492, lng: 77.2520 },
  { id: 43, name: "Rajendra Place Complex", type: "commercial", lat: 28.6438, lng: 77.1785 },
  { id: 44, name: "Laxmi Nagar District Center", type: "commercial", lat: 28.6298, lng: 77.2778 },
  { id: 45, name: "Bhikaji Cama Place", type: "commercial", lat: 28.5684, lng: 77.1896 },
  { id: 46, name: "ITO Press & Office Area", type: "commercial", lat: 28.6270, lng: 77.2410 },
  { id: 47, name: "Khan Market Commercial", type: "commercial", lat: 28.6002, lng: 77.2272 },
  { id: 48, name: "Chandni Chowk Retail Market", type: "commercial", lat: 28.6560, lng: 77.2300 },
  { id: 49, name: "Sadar Bazar Wholesale Center", type: "commercial", lat: 28.6620, lng: 77.2150 },
  { id: 50, name: "Kashmiri Gate Transport Hub", type: "commercial", lat: 28.6675, lng: 77.2285 }
];

export const getPrecalculatedMockZones = () => {
  return DEHLI_ZONES_CONFIG.map(zone => {
    const { id, type } = zone;
    let ndvi, lst, pm25, no2, popDensity, greenCover, builtUpArea, distanceToPark;

    if (type === "industrial") {
      ndvi = 0.12 + (id % 7) * 0.015;
      lst = 0.72 + (id % 5) * 0.04;
      pm25 = 0.75 + (id % 6) * 0.03;
      no2 = 0.70 + (id % 4) * 0.05;
      popDensity = 12000 + (id % 9) * 800;
      greenCover = 4.0 + (id % 5) * 1.5;
      builtUpArea = 78.0 + (id % 7) * 2.0;
      distanceToPark = 2.5 + (id % 4) * 0.5;
    } else if (type === "park") {
      ndvi = 0.78 + (id % 6) * 0.025;
      lst = 0.15 + (id % 4) * 0.03;
      pm25 = 0.18 + (id % 5) * 0.02;
      no2 = 0.12 + (id % 4) * 0.02;
      popDensity = 400 + (id % 8) * 100;
      greenCover = 75.0 + (id % 5) * 3.5;
      builtUpArea = 6.0 + (id % 6) * 1.5;
      distanceToPark = 0.02 + (id % 5) * 0.02;
    } else if (type === "residential") {
      ndvi = 0.38 + (id % 9) * 0.02;
      lst = 0.42 + (id % 7) * 0.025;
      pm25 = 0.45 + (id % 6) * 0.035;
      no2 = 0.35 + (id % 5) * 0.04;
      popDensity = 6500 + (id % 12) * 500;
      greenCover = 22.0 + (id % 8) * 2.0;
      builtUpArea = 55.0 + (id % 10) * 2.5;
      distanceToPark = 0.6 + (id % 7) * 0.15;
    } else { // commercial
      ndvi = 0.22 + (id % 5) * 0.025;
      lst = 0.62 + (id % 6) * 0.03;
      pm25 = 0.60 + (id % 4) * 0.04;
      no2 = 0.65 + (id % 5) * 0.03;
      popDensity = 9000 + (id % 7) * 1000;
      greenCover = 11.0 + (id % 4) * 2.0;
      builtUpArea = 72.0 + (id % 8) * 1.5;
      distanceToPark = 1.2 + (id % 5) * 0.3;
    }

    // Compute OSI
    const osi_score = 0.30 * (1.0 - ndvi) + 0.25 * lst + 0.25 * pm25 + 0.20 * no2;
    const final_osi = Math.max(0.0, Math.min(1.0, osi_score));

    // Stress levels
    let stress_level = "low";
    if (final_osi >= 0.80) stress_level = "critical";
    else if (final_osi >= 0.60) stress_level = "high";
    else if (final_osi >= 0.30) stress_level = "moderate";

    return {
      zone_id: id,
      name: zone.name,
      lat: zone.lat,
      lng: zone.lng,
      osi_score: Number(final_osi.toFixed(4)),
      stress_level,
      ndvi: Number(ndvi.toFixed(3)),
      lst: Number(lst.toFixed(3)),
      pm25: Number(pm25.toFixed(3)),
      no2: Number(no2.toFixed(3)),
      pop_density: popDensity,
      green_cover: greenCover,
      built_up_area: builtUpArea,
      distance_to_park: distanceToPark
    };
  });
};

export const generateMockGeoJSON = () => {
  const list = getPrecalculatedMockZones();
  const boxSize = 0.007; // approx 700m bounding box

  const features = list.map(zone => {
    const { lat, lng } = zone;
    const polygonCoordinates = [[
      [lng - boxSize, lat - boxSize],
      [lng + boxSize, lat - boxSize],
      [lng + boxSize, lat + boxSize],
      [lng - boxSize, lat + boxSize],
      [lng - boxSize, lat - boxSize]
    ]];

    return {
      type: "Feature",
      geometry: {
        type: "Polygon",
        coordinates: polygonCoordinates
      },
      properties: { ...zone }
    };
  });

  return {
    type: "FeatureCollection",
    features
  };
};

export const mockGeoJSON = generateMockGeoJSON();
export const mockZonesList = getPrecalculatedMockZones();
