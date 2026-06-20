import numpy as np
import pandas as pd
from typing import Dict, Any, Union

# Define standard raw range bounds for min-max normalization
# These ranges represent realistic bounds for a city like Delhi
LST_MIN, LST_MAX = 15.0, 50.0      # Celsius
PM25_MIN, PM25_MAX = 0.0, 300.0    # ug/m3
NO2_MIN, NO2_MAX = 0.0, 200.0      # umol/m2

def normalize_value(value: float, min_val: float, max_val: float) -> float:
    """Helper to perform min-max normalization to [0, 1]."""
    if max_val == min_val:
        return 0.0
    val_norm = (value - min_val) / (max_val - min_val)
    return float(np.clip(val_norm, 0.0, 1.0))

def denormalize_value(val_norm: float, min_val: float, max_val: float) -> float:
    """Helper to perform min-max denormalization."""
    return float(val_norm * (max_val - min_val) + min_val)

def preprocess_raw_input(raw_data: Dict[str, Any]) -> Dict[str, float]:
    """
    Preprocesses raw environmental measurements into features expected by the ML model.
    Normalizes LST, PM2.5, and NO2, and returns the full dictionary of 8 features.
    
    Expected raw keys:
      - ndvi: 0-1 (no scaling needed)
      - raw_lst: Celsius (15 to 50)
      - raw_pm25: ug/m3 (0 to 300)
      - raw_no2: umol/m2 (0 to 200)
      - pop_density: persons/km2
      - green_cover: % area (0-100)
      - built_up_area: % area (0-100)
      - distance_to_park: km
    """
    processed = {}
    
    # NDVI (already in [0, 1])
    processed['ndvi'] = float(np.clip(raw_data.get('ndvi', 0.3), 0.0, 1.0))
    
    # Normalizing LST
    raw_lst = raw_data.get('lst', raw_data.get('raw_lst', 35.0))
    processed['lst'] = normalize_value(raw_lst, LST_MIN, LST_MAX)
    
    # Normalizing PM2.5
    raw_pm25 = raw_data.get('pm25', raw_data.get('raw_pm25', 100.0))
    processed['pm25'] = normalize_value(raw_pm25, PM25_MIN, PM25_MAX)
    
    # Normalizing NO2
    raw_no2 = raw_data.get('no2', raw_data.get('raw_no2', 50.0))
    processed['no2'] = normalize_value(raw_no2, NO2_MIN, NO2_MAX)
    
    # Other features (no scaling needed)
    processed['pop_density'] = float(raw_data.get('pop_density', 5000.0))
    processed['green_cover'] = float(raw_data.get('green_cover', 20.0))
    processed['built_up_area'] = float(raw_data.get('built_up_area', 60.0))
    processed['distance_to_park'] = float(raw_data.get('distance_to_park', 1.5))
    
    return processed

def prepare_features_df(data: Union[Dict[str, Any], pd.DataFrame]) -> pd.DataFrame:
    """
    Constructs a pandas DataFrame containing the 8 model features in the correct order:
    ['ndvi', 'lst', 'pm25', 'no2', 'pop_density', 'green_cover', 'built_up_area', 'distance_to_park']
    """
    feature_cols = [
        'ndvi', 'lst', 'pm25', 'no2', 
        'pop_density', 'green_cover', 'built_up_area', 'distance_to_park'
    ]
    
    if isinstance(data, dict):
        processed = preprocess_raw_input(data)
        return pd.DataFrame([processed])[feature_cols]
    elif isinstance(data, pd.DataFrame):
        # Assumes data is already scaled / processed. Let's ensure column alignment.
        return data[feature_cols]
    else:
        raise ValueError("Unsupported data format for feature preparation.")
