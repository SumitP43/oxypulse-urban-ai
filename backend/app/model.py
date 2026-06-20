import os
import xgboost as xgb
import numpy as np
import pandas as pd
from typing import Dict, Any, Tuple

# Resolve paths dynamically
APP_DIR = os.path.dirname(os.path.abspath(__file__))
BACKEND_DIR = os.path.dirname(APP_DIR)
MODEL_PATH = os.path.join(BACKEND_DIR, "ml", "osi_model.json")

# Global reference for the model
_model = None

def load_model() -> xgb.XGBRegressor:
    """Loads the trained XGBoost model from disk. Caches it globally."""
    global _model
    if _model is not None:
        return _model

    if not os.path.exists(MODEL_PATH):
        print(f"WARNING: Model file not found at {MODEL_PATH}.")
        print("Predictions will fall back to the analytical formula.")
        return None

    try:
        model = xgb.XGBRegressor()
        model.load_model(MODEL_PATH)
        _model = model
        print(f"Successfully loaded XGBoost model from {MODEL_PATH}")
        return _model
    except Exception as e:
        print(f"ERROR: Failed to load model from {MODEL_PATH}: {e}")
        print("Falling back to analytical calculation.")
        return None

def predict_osi(features: Dict[str, float]) -> Tuple[float, float, Dict[str, float]]:
    """
    Predicts the Oxygen Stress Index (OSI) using the loaded XGBoost model
    or falls back to the analytical formula.
    
    Returns:
      - osi_score: float [0, 1]
      - confidence: float [0, 1]
      - feature_importance: dict of feature contributions
    """
    model = load_model()
    
    # 8 standard features in training order
    feature_cols = [
        'ndvi', 'lst', 'pm25', 'no2', 
        'pop_density', 'green_cover', 'built_up_area', 'distance_to_park'
    ]
    
    # Extract values in correct order
    feature_values = [features[col] for col in feature_cols]
    
    if model is not None:
        try:
            # Create DataFrame with correct columns for XGBoost
            df_input = pd.DataFrame([feature_values], columns=feature_cols)
            y_pred = model.predict(df_input)
            osi_score = float(np.clip(y_pred[0], 0.0, 1.0))
            
            # Retrieve global feature importances from the model
            global_importances = model.feature_importances_
            
            # Local importance: weight the feature values by their global importances
            # and normalize them to sum to 1.0 (excluding ndvi's inversion since it represents stress)
            raw_contribs = {}
            for i, col in enumerate(feature_cols):
                val = feature_values[i]
                # For ndvi, a lower value means HIGHER stress, so we use (1 - ndvi) for contribution
                val_mod = (1.0 - val) if col == 'ndvi' else val
                
                # Scale feature value by its model weight
                raw_contribs[col] = float(val_mod * global_importances[i])
                
            total_contrib = sum(raw_contribs.values())
            if total_contrib > 0:
                local_importance = {k: v / total_contrib for k, v in raw_contribs.items()}
            else:
                local_importance = {col: 1.0 / len(feature_cols) for col in feature_cols}
                
            confidence = 0.95  # Model is successfully loaded and predicts
            
            return osi_score, confidence, local_importance
            
        except Exception as e:
            print(f"Prediction failed, falling back to formula. Error: {e}")
            
    # Fallback Analytical Formula:
    # OSI = 0.30*(1 - NDVI) + 0.25*LST_norm + 0.25*PM25_norm + 0.20*NO2_norm
    ndvi = features['ndvi']
    lst = features['lst']
    pm25 = features['pm25']
    no2 = features['no2']
    
    osi_score = 0.30 * (1.0 - ndvi) + 0.25 * lst + 0.25 * pm25 + 0.20 * no2
    osi_score = float(np.clip(osi_score, 0.0, 1.0))
    
    # Analytical feature importance mapping based on formula weights
    analytical_weights = {
        'ndvi': 0.30, 'lst': 0.25, 'pm25': 0.25, 'no2': 0.20,
        'pop_density': 0.0, 'green_cover': 0.0, 'built_up_area': 0.0, 'distance_to_park': 0.0
    }
    
    # Calculate local contributions
    raw_contribs = {}
    for col in feature_cols:
        val = features[col]
        weight = analytical_weights[col]
        val_mod = (1.0 - val) if col == 'ndvi' else val
        raw_contribs[col] = float(val_mod * weight)
        
    total_contrib = sum(raw_contribs.values())
    if total_contrib > 0:
        local_importance = {k: v / total_contrib for k, v in raw_contribs.items()}
    else:
        # Avoid divide by zero
        local_importance = {
            'ndvi': 0.30, 'lst': 0.25, 'pm25': 0.25, 'no2': 0.20,
            'pop_density': 0.0, 'green_cover': 0.0, 'built_up_area': 0.0, 'distance_to_park': 0.0
        }
        
    confidence = 0.80  # Lower confidence due to fallback
    
    return osi_score, confidence, local_importance

# Trigger load on module import
load_model()
