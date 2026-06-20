import os
import pandas as pd
from sklearn.model_selection import train_test_split
import xgboost as xgb

def train_model() -> None:
    """
    Loads features from processed CSV, trains an XGBoost Regressor,
    and saves the model to backend/ml/osi_model.json.
    """
    # 1. Load data
    data_path = os.path.join("backend", "data", "processed", "urban_features.csv")
    if not os.path.exists(data_path):
        raise FileNotFoundError(f"Processed dataset not found at {data_path}. Please run generate_mock_data.py first.")
        
    df = pd.read_csv(data_path)
    
    # 2. Separate features and target
    feature_cols = [
        'ndvi', 'lst', 'pm25', 'no2', 
        'pop_density', 'green_cover', 'built_up_area', 'distance_to_park'
    ]
    target_col = 'osi'
    
    X = df[feature_cols]
    y = df[target_col]
    
    # 3. Train/Test split
    X_train, X_test, y_train, y_test = train_test_split(X, y, test_size=0.2, random_state=42)
    
    print(f"Training set shape: {X_train.shape}")
    print(f"Testing set shape: {X_test.shape}")
    
    # 4. Initialize and train XGBoost Regressor
    # n_estimators = 300, max_depth = 6, learning_rate = 0.05, subsample = 0.8
    model = xgb.XGBRegressor(
        n_estimators=300,
        max_depth=6,
        learning_rate=0.05,
        subsample=0.8,
        random_state=42,
        objective='reg:squarederror'
    )
    
    print("Training XGBoost Regressor...")
    model.fit(
        X_train, y_train,
        eval_set=[(X_test, y_test)],
        verbose=50
    )
    
    # 5. Save the trained model
    model_dir = os.path.join("backend", "ml")
    os.makedirs(model_dir, exist_ok=True)
    model_path = os.path.join(model_dir, "osi_model.json")
    
    model.save_model(model_path)
    print(f"Model successfully saved to {model_path}")

if __name__ == "__main__":
    train_model()
