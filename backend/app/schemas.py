from pydantic import BaseModel, Field
from typing import Dict, List, Any, Union

class ZoneInput(BaseModel):
    ndvi: float = Field(..., ge=0.0, le=1.0, description="Normalized Difference Vegetation Index (0-1)")
    lst: float = Field(..., ge=0.0, le=1.0, description="Normalized Land Surface Temperature (0-1) or raw temp scaled")
    pm25: float = Field(..., ge=0.0, le=1.0, description="Normalized PM2.5 concentration (0-1) or raw concentration scaled")
    no2: float = Field(..., ge=0.0, le=1.0, description="Normalized NO2 concentration (0-1) or raw concentration scaled")
    pop_density: float = Field(..., ge=0.0, description="Population density in persons/km2")
    green_cover: float = Field(..., ge=0.0, le=100.0, description="Green cover percentage of zone (0-100)")
    built_up_area: float = Field(..., ge=0.0, le=100.0, description="Built up area percentage of zone (0-100)")
    distance_to_park: float = Field(..., ge=0.0, description="Distance to nearest major public park in km")

    class Config:
        json_schema_extra = {
            "example": {
                "ndvi": 0.35,
                "lst": 0.65,
                "pm25": 0.55,
                "no2": 0.45,
                "pop_density": 8500.0,
                "green_cover": 22.5,
                "built_up_area": 65.0,
                "distance_to_park": 1.2
            }
        }

class PredictionResponse(BaseModel):
    osi_score: float = Field(..., description="Calculated/Predicted Oxygen Stress Index [0, 1]")
    stress_level: str = Field(..., description="Categorized stress level (low, moderate, high, critical)")
    confidence: float = Field(..., description="Model prediction confidence score [0, 1]")
    feature_importance: Dict[str, float] = Field(..., description="Local feature importance / contributions")

class MonthlyTrendItem(BaseModel):
    month: str
    avg_osi: float

class AnalyticsSummaryResponse(BaseModel):
    avg_osi: float
    critical_zones: int
    high_zones: int
    moderate_zones: int
    low_zones: int
    most_stressed_zone: str
    greenest_zone: str
    monthly_trend: List[MonthlyTrendItem]
    feature_correlation: Dict[str, float]

class ZoneProperties(BaseModel):
    zone_id: int
    name: str
    osi_score: float
    stress_level: str
    ndvi: float
    lst: float
    pm25: float
    no2: float
    pop_density: float
    green_cover: float
    built_up_area: float
    distance_to_park: float
    lat: float
    lng: float


class ZoneGeometry(BaseModel):
    type: str = "Polygon"
    coordinates: List[List[List[float]]]

class ZoneFeature(BaseModel):
    type: str = "Feature"
    geometry: ZoneGeometry
    properties: ZoneProperties

class ZoneFeatureCollection(BaseModel):
    type: str = "FeatureCollection"
    features: List[ZoneFeature]
