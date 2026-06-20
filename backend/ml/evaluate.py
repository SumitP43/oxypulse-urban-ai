import os
import pandas as pd
import numpy as np
import xgboost as xgb
from sklearn.model_selection import train_test_split
from sklearn.metrics import r2_score, mean_absolute_error, confusion_matrix, classification_report

def get_stress_level(osi: float) -> str:
    """Classifies the OSI score into a descriptive category."""
    if osi < 0.30:
        return "low"
    elif osi < 0.60:
        return "moderate"
    elif osi < 0.80:
        return "high"
    else:
        return "critical"

def evaluate_model() -> None:
    """
    Loads features and trained model, makes predictions, and prints metrics:
    R2, MAE, feature importances, and classification metrics on discretized OSI.
    """
    # 1. Load data
    data_path = os.path.join("backend", "data", "processed", "urban_features.csv")
    if not os.path.exists(data_path):
        raise FileNotFoundError(f"Processed dataset not found. Please run generate_mock_data.py first.")
        
    df = pd.read_csv(data_path)
    
    # 2. Extract features and target
    feature_cols = [
        'ndvi', 'lst', 'pm25', 'no2', 
        'pop_density', 'green_cover', 'built_up_area', 'distance_to_park'
    ]
    target_col = 'osi'
    
    X = df[feature_cols]
    y = df[target_col]
    
    # 3. Train/Test split (use same seed as training)
    _, X_test, _, y_test = train_test_split(X, y, test_size=0.2, random_state=42)
    
    # 4. Load model
    model_path = os.path.join("backend", "ml", "osi_model.json")
    if not os.path.exists(model_path):
        raise FileNotFoundError(f"Trained model not found at {model_path}. Please run train.py first.")
        
    model = xgb.XGBRegressor()
    model.load_model(model_path)
    
    # 5. Predict
    y_pred = model.predict(X_test)
    y_pred = np.clip(y_pred, 0.0, 1.0)
    
    # 6. Regression metrics
    r2 = r2_score(y_test, y_pred)
    mae = mean_absolute_error(y_test, y_pred)
    
    print("=" * 60)
    print("MODEL EVALUATION RESULTS")
    print("=" * 60)
    print(f"R² Score:  {r2:.5f} (Target: > 0.88)")
    print(f"MAE:       {mae:.5f} (Target: < 0.04)")
    
    # Assert performance targets
    assert r2 > 0.88, f"Failed: R² score of {r2:.4f} is below the 0.88 threshold!"
    assert mae < 0.04, f"Failed: MAE of {mae:.4f} is above the 0.04 threshold!"
    print("SUCCESS: Performance targets met!")
    
    # 7. Classification metrics (Discretized OSI)
    y_test_levels = [get_stress_level(val) for val in y_test]
    y_pred_levels = [get_stress_level(val) for val in y_pred]
    
    categories = ["low", "moderate", "high", "critical"]
    print("\nClassification Report (Discretized OSI):")
    print(classification_report(y_test_levels, y_pred_levels, labels=categories))
    
    print("Confusion Matrix:")
    cm = confusion_matrix(y_test_levels, y_pred_levels, labels=categories)
    cm_df = pd.DataFrame(cm, index=[f"True {c}" for c in categories], columns=[f"Pred {c}" for c in categories])
    print(cm_df)
    
    # 8. Feature Importances
    importances = model.feature_importances_
    feat_imp = pd.Series(importances, index=feature_cols).sort_values(ascending=False)
    print("\nFeature Importances:")
    for feat, imp in feat_imp.items():
        print(f"  {feat:<18}: {imp:.4f}")
    print("=" * 60)

if __name__ == "__main__":
    evaluate_model()
