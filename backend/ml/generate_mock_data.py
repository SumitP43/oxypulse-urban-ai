import os
import numpy as np
import pandas as pd

def generate_data(num_samples: int = 5000, seed: int = 42) -> None:
    """
    Generates synthetic urban environmental feature data with realistic correlations
    and computes the target Oxygen Stress Index (OSI) with added Gaussian noise.
    
    The generated dataset is saved to backend/data/processed/urban_features.csv.
    """
    np.random.seed(seed)
    
    # 1. Generate base indicators
    # Built-up area percentage (0 to 100%)
    built_up_area = np.random.uniform(10, 95, num_samples)
    
    # Green cover percentage (tends to be lower where built-up area is higher)
    green_cover_mean = 100.0 - built_up_area
    green_cover_noise = np.random.normal(0, 10, num_samples)
    green_cover = np.clip(green_cover_mean + green_cover_noise, 2, 95)
    
    # NDVI (highly correlated with green cover, range 0 to 1)
    ndvi_mean = green_cover / 100.0
    ndvi_noise = np.random.normal(0, 0.08, num_samples)
    ndvi = np.clip(ndvi_mean + ndvi_noise, 0.05, 0.95)
    
    # Population density (persons/km2, higher in built-up areas)
    pop_density_base = built_up_area * 250
    pop_density_noise = np.random.normal(0, 1500, num_samples)
    pop_density = np.clip(pop_density_base + pop_density_noise, 200, 30000)
    
    # Distance to park (km, higher when built_up is high and green cover is low)
    dist_base = (built_up_area / 100.0) * 5.0 - (green_cover / 100.0) * 2.0
    dist_noise = np.random.normal(0, 0.5, num_samples)
    distance_to_park = np.clip(dist_base + dist_noise, 0.05, 10.0)
    
    # 2. Generate normalized core components of OSI (LST, PM2.5, NO2)
    # LST (Land Surface Temp, normalized [0, 1]. Correlates positively with built-up area and population density)
    lst_base = 0.4 * (built_up_area / 100.0) + 0.3 * (1 - ndvi) + 0.1 * (pop_density / 30000.0)
    lst_noise = np.random.normal(0, 0.05, num_samples)
    lst = np.clip(lst_base + lst_noise, 0.0, 1.0)
    
    # PM2.5 (normalized [0, 1]. Correlates positively with population density and built-up area, negatively with NDVI)
    pm25_base = 0.5 * (pop_density / 30000.0) + 0.3 * (built_up_area / 100.0) + 0.1 * (1 - ndvi)
    pm25_noise = np.random.normal(0, 0.06, num_samples)
    pm25 = np.clip(pm25_base + pm25_noise, 0.0, 1.0)
    
    # NO2 (normalized [0, 1]. Correlates positively with built-up area and pop density)
    no2_base = 0.6 * (built_up_area / 100.0) + 0.3 * (pop_density / 30000.0)
    no2_noise = np.random.normal(0, 0.05, num_samples)
    no2 = np.clip(no2_base + no2_noise, 0.0, 1.0)
    
    # 3. Calculate target variable: Oxygen Stress Index (OSI)
    # OSI = 0.30*(1 - NDVI) + 0.25*LST_norm + 0.25*PM25_norm + 0.20*NO2_norm
    osi_clean = 0.30 * (1.0 - ndvi) + 0.25 * lst + 0.25 * pm25 + 0.20 * no2
    
    # Add slight Gaussian noise to simulate satellite uncertainty / measurement error
    target_noise = np.random.normal(0, 0.02, num_samples)
    osi = np.clip(osi_clean + target_noise, 0.0, 1.0)
    
    # Create DataFrame
    df = pd.DataFrame({
        'ndvi': ndvi,
        'lst': lst,
        'pm25': pm25,
        'no2': no2,
        'pop_density': pop_density,
        'green_cover': green_cover,
        'built_up_area': built_up_area,
        'distance_to_park': distance_to_park,
        'osi': osi
    })
    
    # Ensure directory exists
    out_dir = os.path.join("backend", "data", "processed")
    os.makedirs(out_dir, exist_ok=True)
    
    out_path = os.path.join(out_dir, "urban_features.csv")
    df.to_csv(out_path, index=False)
    print(f"Successfully generated {num_samples} samples and saved to {out_path}")
    print(f"Data statistics:\n{df.describe().transpose()[['mean', 'std', 'min', 'max']]}")

if __name__ == "__main__":
    generate_data()
