from fastapi import APIRouter
from app.schemas import ZoneFeatureCollection, ZoneFeature, ZoneGeometry, ZoneProperties
from app.classifier import classify_osi
from typing import List, Dict, Any

router = APIRouter(
    prefix="/zones",
    tags=["Zones"]
)

# Coordinates and names for 50 representative zones in Delhi
DEHLI_ZONES_CONFIG = [
    # 1. INDUSTRIAL ZONES (10) - High stress, low green, high LST, high PM2.5/NO2
    {"id": 1, "name": "Okhla Industrial Area Ph-III", "type": "industrial", "lat": 28.5358, "lng": 77.2721},
    {"id": 2, "name": "Mayapuri Industrial Area", "type": "industrial", "lat": 28.6295, "lng": 77.1302},
    {"id": 3, "name": "Wazirpur Industrial Area", "type": "industrial", "lat": 28.6976, "lng": 77.1658},
    {"id": 4, "name": "Naraina Industrial Area", "type": "industrial", "lat": 28.6189, "lng": 77.1388},
    {"id": 5, "name": "Kirti Nagar Industrial Block", "type": "industrial", "lat": 28.6475, "lng": 77.1472},
    {"id": 6, "name": "Bawana Industrial Zone", "type": "industrial", "lat": 28.7981, "lng": 77.0425},
    {"id": 7, "name": "Narela Industrial Estate", "type": "industrial", "lat": 28.8472, "lng": 77.0945},
    {"id": 8, "name": "Patparganj Industrial Area", "type": "industrial", "lat": 28.6291, "lng": 77.3025},
    {"id": 9, "name": "Jahangirpuri Industrial Sector", "type": "industrial", "lat": 28.7289, "lng": 77.1610},
    {"id": 10, "name": "Anand Parbat Industrial Area", "type": "industrial", "lat": 28.6601, "lng": 77.1852},

    # 2. PARKS AND FORESTS (10) - Low stress, high green, low LST, low PM2.5/NO2
    {"id": 11, "name": "Lodhi Gardens", "type": "park", "lat": 28.5933, "lng": 77.2198},
    {"id": 12, "name": "Nehru Park Chanakyapuri", "type": "park", "lat": 28.5912, "lng": 77.1950},
    {"id": 13, "name": "Sanjay Van Forest", "type": "park", "lat": 28.5292, "lng": 77.1672},
    {"id": 14, "name": "Amrit Udyan (Mughal Gardens)", "type": "park", "lat": 28.6148, "lng": 77.1990},
    {"id": 15, "name": "Jahanpanah City Forest", "type": "park", "lat": 28.5250, "lng": 77.2300},
    {"id": 16, "name": "Deer Park Safdarjung", "type": "park", "lat": 28.5595, "lng": 77.1945},
    {"id": 17, "name": "Central Park Connaught Place", "type": "park", "lat": 28.6304, "lng": 77.2177},
    {"id": 18, "name": "Buddha Jayanti Park", "type": "park", "lat": 28.6130, "lng": 77.1630},
    {"id": 19, "name": "Yamuna Biodiversity Park", "type": "park", "lat": 28.7394, "lng": 77.2272},
    {"id": 20, "name": "Siri Fort Forest & Park", "type": "park", "lat": 28.5521, "lng": 77.2215},

    # 3. RESIDENTIAL AREAS (20) - Moderate stress, average green, average LST
    {"id": 21, "name": "Dwarka Sector 6", "type": "residential", "lat": 28.5921, "lng": 77.0723},
    {"id": 22, "name": "Rohini Sector 9", "type": "residential", "lat": 28.7154, "lng": 77.1232},
    {"id": 23, "name": "Saket Resident Zone", "type": "residential", "lat": 28.5222, "lng": 77.2089},
    {"id": 24, "name": "Vasant Kunj Sector C", "type": "residential", "lat": 28.5385, "lng": 77.1462},
    {"id": 25, "name": "South Extension Part II", "type": "residential", "lat": 28.5678, "lng": 77.2196},
    {"id": 26, "name": "Greater Kailash I", "type": "residential", "lat": 28.5519, "lng": 77.2345},
    {"id": 27, "name": "Janakpuri C Block", "type": "residential", "lat": 28.6210, "lng": 77.0850},
    {"id": 28, "name": "Pitampura Enclave", "type": "residential", "lat": 28.6990, "lng": 77.1350},
    {"id": 29, "name": "Karol Bagh Residential", "type": "residential", "lat": 28.6475, "lng": 77.1895},
    {"id": 30, "name": "Lajpat Nagar III", "type": "residential", "lat": 28.5695, "lng": 77.2425},
    {"id": 31, "name": "Defence Colony", "type": "residential", "lat": 28.5725, "lng": 77.2250},
    {"id": 32, "name": "Safdarjung Enclave", "type": "residential", "lat": 28.5620, "lng": 77.1990},
    {"id": 33, "name": "RK Puram Sector 4", "type": "residential", "lat": 28.5699, "lng": 77.1720},
    {"id": 34, "name": "Green Park Colony", "type": "residential", "lat": 28.5590, "lng": 77.2060},
    {"id": 35, "name": "Shalimar Bagh East", "type": "residential", "lat": 28.7110, "lng": 77.1550},
    {"id": 36, "name": "Punjabi Bagh West", "type": "residential", "lat": 28.6670, "lng": 77.1320},
    {"id": 37, "name": "Paschim Vihar", "type": "residential", "lat": 28.6690, "lng": 77.0980},
    {"id": 38, "name": "Vikaspuri Block H", "type": "residential", "lat": 28.6360, "lng": 77.0720},
    {"id": 39, "name": "Malviya Nagar", "type": "residential", "lat": 28.5360, "lng": 77.2080},
    {"id": 40, "name": "Alaknanda Apartment Area", "type": "residential", "lat": 28.5255, "lng": 77.2515},

    # 4. COMMERCIAL CBD ZONES (10) - High-moderate to high stress
    {"id": 41, "name": "Connaught Place CBD", "type": "commercial", "lat": 28.6304, "lng": 77.2177},
    {"id": 42, "name": "Nehru Place Business Hub", "type": "commercial", "lat": 28.5492, "lng": 77.2520},
    {"id": 43, "name": "Rajendra Place Complex", "type": "commercial", "lat": 28.6438, "lng": 77.1785},
    {"id": 44, "name": "Laxmi Nagar District Center", "type": "commercial", "lat": 28.6298, "lng": 77.2778},
    {"id": 45, "name": "Bhikaji Cama Place", "type": "commercial", "lat": 28.5684, "lng": 77.1896},
    {"id": 46, "name": "ITO Press & Office Area", "type": "commercial", "lat": 28.6270, "lng": 77.2410},
    {"id": 47, "name": "Khan Market Commercial", "type": "commercial", "lat": 28.6002, "lng": 77.2272},
    {"id": 48, "name": "Chandni Chowk Retail Market", "type": "commercial", "lat": 28.6560, "lng": 77.2300},
    {"id": 49, "name": "Sadar Bazar Wholesale Center", "type": "commercial", "lat": 28.6620, "lng": 77.2150},
    {"id": 50, "name": "Kashmiri Gate Transport Hub", "type": "commercial", "lat": 28.6675, "lng": 77.2285}
]

def get_precalculated_zones() -> List[Dict[str, Any]]:
    """
    Programmatically populates the 50 Delhi zones with realistic environmental attributes
    and computes their OSI scores.
    """
    zones_data = []
    
    for zone in DEHLI_ZONES_CONFIG:
        z_type = zone["type"]
        z_id = zone["id"]
        
        # Determine features based on zone type to reflect realistic environmental profiles
        if z_type == "industrial":
            ndvi = 0.12 + (z_id % 7) * 0.015
            lst = 0.72 + (z_id % 5) * 0.04
            pm25 = 0.75 + (z_id % 6) * 0.03
            no2 = 0.70 + (z_id % 4) * 0.05
            pop_density = 12000.0 + (z_id % 9) * 800.0
            green_cover = 4.0 + (z_id % 5) * 1.5
            built_up_area = 78.0 + (z_id % 7) * 2.0
            distance_to_park = 2.5 + (z_id % 4) * 0.5
            
        elif z_type == "park":
            ndvi = 0.78 + (z_id % 6) * 0.025
            lst = 0.15 + (z_id % 4) * 0.03
            pm25 = 0.18 + (z_id % 5) * 0.02
            no2 = 0.12 + (z_id % 4) * 0.02
            pop_density = 400.0 + (z_id % 8) * 100.0
            green_cover = 75.0 + (z_id % 5) * 3.5
            built_up_area = 6.0 + (z_id % 6) * 1.5
            distance_to_park = 0.02 + (z_id % 5) * 0.02
            
        elif z_type == "residential":
            ndvi = 0.38 + (z_id % 9) * 0.02
            lst = 0.42 + (z_id % 7) * 0.025
            pm25 = 0.45 + (z_id % 6) * 0.035
            no2 = 0.35 + (z_id % 5) * 0.04
            pop_density = 6500.0 + (z_id % 12) * 500.0
            green_cover = 22.0 + (z_id % 8) * 2.0
            built_up_area = 55.0 + (z_id % 10) * 2.5
            distance_to_park = 0.6 + (z_id % 7) * 0.15
            
        else:  # commercial
            ndvi = 0.22 + (z_id % 5) * 0.025
            lst = 0.62 + (z_id % 6) * 0.03
            pm25 = 0.60 + (z_id % 4) * 0.04
            no2 = 0.65 + (z_id % 5) * 0.03
            pop_density = 9000.0 + (z_id % 7) * 1000.0
            green_cover = 11.0 + (z_id % 4) * 2.0
            built_up_area = 72.0 + (z_id % 8) * 1.5
            distance_to_park = 1.2 + (z_id % 5) * 0.3

        # Compute OSI (clean formula)
        # OSI = 0.30*(1 - NDVI) + 0.25*LST + 0.25*PM25 + 0.20*NO2
        osi_score = 0.30 * (1.0 - ndvi) + 0.25 * lst + 0.25 * pm25 + 0.20 * no2
        osi_score = float(max(0.0, min(1.0, osi_score)))
        
        classification = classify_osi(osi_score)
        
        zones_data.append({
            "zone_id": zone["id"],
            "name": zone["name"],
            "lat": zone["lat"],
            "lng": zone["lng"],
            "osi_score": round(osi_score, 4),
            "stress_level": classification["level"],
            "ndvi": round(ndvi, 3),
            "lst": round(lst, 3),
            "pm25": round(pm25, 3),
            "no2": round(no2, 3),
            "pop_density": pop_density,
            "green_cover": green_cover,
            "built_up_area": built_up_area,
            "distance_to_park": distance_to_park
        })
        
    return zones_data

def generate_zone_geojson() -> ZoneFeatureCollection:
    """Creates a GeoJSON FeatureCollection of 50 Delhi zones with square polygon coordinates."""
    zones_list = get_precalculated_zones()
    features = []
    
    # Grid cell / bounding box radius (approx. 700m around the center)
    box_size = 0.007 
    
    for zone in zones_list:
        lat = zone["lat"]
        lng = zone["lng"]
        
        # Build 5-point closed square polygon loop
        # Coordinates: [lng, lat]
        polygon_coordinates = [[
            [lng - box_size, lat - box_size],
            [lng + box_size, lat - box_size],
            [lng + box_size, lat + box_size],
            [lng - box_size, lat + box_size],
            [lng - box_size, lat - box_size]
        ]]
        
        geometry = ZoneGeometry(
            type="Polygon",
            coordinates=polygon_coordinates
        )
        
        properties = ZoneProperties(
            zone_id=zone["zone_id"],
            name=zone["name"],
            osi_score=zone["osi_score"],
            stress_level=zone["stress_level"],
            ndvi=zone["ndvi"],
            lst=zone["lst"],
            pm25=zone["pm25"],
            no2=zone["no2"],
            pop_density=zone["pop_density"],
            green_cover=zone["green_cover"],
            built_up_area=zone["built_up_area"],
            distance_to_park=zone["distance_to_park"],
            lat=zone["lat"],
            lng=zone["lng"]
        )
        
        features.append(ZoneFeature(
            type="Feature",
            geometry=geometry,
            properties=properties
        ))
        
    return ZoneFeatureCollection(type="FeatureCollection", features=features)

@router.get("", response_model=ZoneFeatureCollection)
async def get_all_zones() -> ZoneFeatureCollection:
    """Returns the GeoJSON FeatureCollection for all 50 Delhi urban zones."""
    return generate_zone_geojson()
