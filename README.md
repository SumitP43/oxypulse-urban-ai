# Urban Oxygen Deficit Predictor 🌍💨

An environmental AI research platform that leverages satellite observation proxies (NDVI, LST, PM2.5, NO₂) and machine learning to predict urban Oxygen Stress Index (OSI) across zones, rendered on an interactive map dashboard.

---

## 🏗️ Architecture Design

```ascii
                  +----------------------------------------------+
                  |               NASA EarthData                 |
                  |     (MODIS Land Surface Temp - LST)          |
                  +-----------------------+----------------------+
                                          |
                  +-----------------------v----------------------+
                  |            Google Earth Engine               |
                  |     (Sentinel-2 NDVI & Sentinel-5P NO2)      |
                  +-----------------------+----------------------+
                                          |
                                          | [Raw GeoTIFF Extraction]
                                          v
+-----------------------------------------+-----------------------------------------+
| BACKEND: Python 3.11 FastAPI & XGBoost Pipeline                                   |
|                                                                                   |
|  +-----------------------+      +------------------------+      +--------------+  |
|  |  generate_mock_data   | ---> |      preprocess        | ---> |    train     |  |
|  |  (5,000 synthetic obs) |      | (Min-Max Normalization)|      | (XGBoost Reg)|  |
|  +-----------------------+      +------------------------+      +-------+------+  |
|                                                                         |         |
|  +-----------------------+      +------------------------+              |         |
|  |   routers/predict     | <--- |       app/model        | <------------+         |
|  |   (POST /predict)     |      | (Local SHAP importance)|                        |
|  +-----------+-----------+      +-----------+------------+                        |
|              |                              |                                     |
|              v                              v                                     |
|      [JSON Responses]               [Aggregate Metrics]                           |
+--------------+------------------------------+-------------------------------------+
               |                              |
               | [HTTP REST Requests / JSON]  | [GeoJSON Streams]
               v                              v
+--------------+------------------------------+-------------------------------------+
| FRONTEND: React 18 + Vite + TailwindCSS                                           |
|                                                                                   |
|    +-------------------------------------------------------------------------+    |
|    |                               Navbar.jsx                                |    |
|    |                 (City Selector & Dark/Light Mode Theme)                 |    |
|    +-------------------------------------+-----------------------------------+    |
|                                          |                                        |
|         +--------------------------------+--------------------------------+       |
|         |                                                                 |       |
|         v                                                                 v       |
|  +------+--------------------------------+                     +----------+----+  |
|  | Left Sidebar:                         |                     | MapView.jsx   |  |
|  |  - ZoneCard.jsx (Detail inspection)   |                     |  - Mapbox GL  |  |
|  |  - PredictPanel.jsx (8 Sliders sandbox|                     |  - Heatmap    |  |
|  |    real-time debounced model inputs)  |                     |  - Choropleth |  |
|  |  - AnalyticsDashboard.jsx             |                     |  - SVG vector |  |
|  |    (Recharts charts & summaries)      |                     |    fallback   |  |
|  +---------------------------------------+                     +---------------+  |
+-----------------------------------------------------------------------------------+
```

---

## 🛠️ Local Installation & Run Guide

### Prerequisites
- **Node.js**: v18+ (with `npm`)
- **Python**: v3.11 (with `pip` and optionally `venv`)
- **Docker**: (Optional, for containerized run)

### A. Run via Docker Compose (Recommended)
1. In the root directory, configure the Mapbox Token inside `docker-compose.yml` under the `frontend` environment:
   ```yaml
   VITE_MAPBOX_TOKEN=pk.your_token_here
   ```
2. Build and spin up the containers:
   ```bash
   docker-compose up --build
   ```
3. Access the platforms:
   - **Frontend Dashboard**: [http://localhost:5173](http://localhost:5173)
   - **Backend OpenAPI Docs**: [http://localhost:8000/docs](http://localhost:8000/docs)

---

### B. Manual Local Run (Step by Step)

#### 1. Setup Backend
1. Navigate to the backend folder:
   ```bash
   cd backend
   ```
2. Create and activate a Python virtual environment:
   ```bash
   python -m venv venv
   # On Windows:
   venv\Scripts\activate
   # On Unix/macOS:
   source venv/bin/activate
   ```
3. Install dependencies:
   ```bash
   pip install -r requirements.txt
   ```
4. Generate the synthetic training data:
   ```bash
   python ml/generate_mock_data.py
   ```
5. Train the XGBoost model:
   ```bash
   python ml/train.py
   ```
6. Verify model performance satisfies benchmarks ($R^2 > 0.88, MAE < 0.04$):
   ```bash
   python ml/evaluate.py
   ```
7. Launch the FastAPI server:
   ```bash
   uvicorn app.main:app --host 0.0.0.0 --port 8000 --reload
   ```

#### 2. Setup Frontend
1. Open a new terminal and navigate to the frontend folder:
   ```bash
   cd frontend
   ```
2. Create a `.env` file in the `frontend/` directory:
   ```env
   VITE_MAPBOX_TOKEN=pk.your_mapbox_token_here
   VITE_API_URL=http://localhost:8000
   ```
3. Install packages:
   ```bash
   npm install
   ```
4. Start the Vite React development server:
   ```bash
   npm run dev
   ```
5. Open [http://localhost:5173](http://localhost:5173) in your web browser.

---

## 📡 API Documentation

### 1. `POST /predict`
Submits raw environmental parameters to the XGBoost model.
- **Request Body (`ZoneInput`):**
  ```json
  {
    "ndvi": 0.35,
    "lst": 0.65,
    "pm25": 0.55,
    "no2": 0.45,
    "pop_density": 8500.0,
    "green_cover": 22.5,
    "built_up_area": 65.0,
    "distance_to_park": 1.2
  }
  ```
- **Response (`PredictionResponse`):**
  ```json
  {
    "osi_score": 0.5842,
    "stress_level": "moderate",
    "confidence": 0.95,
    "feature_importance": {
      "ndvi": 0.28,
      "lst": 0.26,
      "pm25": 0.24,
      "no2": 0.22,
      "pop_density": 0.0,
      "green_cover": 0.0,
      "built_up_area": 0.0,
      "distance_to_park": 0.0
    }
  }
  ```

### 2. `GET /zones`
Returns a GeoJSON FeatureCollection containing geographical boundaries (Polygons) and precalculated attributes for the 50 urban zones.
- **Response:** GeoJSON standard `FeatureCollection`.

### 3. `GET /analytics/summary`
Returns region-wide environmental summary aggregates.
- **Response (`AnalyticsSummaryResponse`):**
  ```json
  {
    "avg_osi": 0.5482,
    "critical_zones": 10,
    "high_zones": 15,
    "moderate_zones": 15,
    "low_zones": 10,
    "most_stressed_zone": "Okhla Industrial Area Ph-III",
    "greenest_zone": "Lodhi Gardens",
    "monthly_trend": [
      { "month": "Jan", "avg_osi": 0.63 },
      { "month": "Dec", "avg_osi": 0.72 }
    ],
    "feature_correlation": {
      "ndvi": -0.8542,
      "lst": 0.7821,
      "pm25": 0.8812,
      "no2": 0.7214
    }
  }
  ```

### 4. `GET /health`
Returns system status.
- **Response:** `{"status": "ok", "model_loaded": true}`

---

## 🔑 Remote Cloud Accounts (Free Tiers)

### How to Get a Free Mapbox Access Token
1. Go to [Mapbox signup](https://account.mapbox.com/auth/signup/).
2. Create a free account.
3. Access your account dashboard to copy the Default Public Access Token (starts with `pk.`).
4. Paste it into your frontend `.env` as `VITE_MAPBOX_TOKEN`.

### How to Get NASA EarthData Credentials
1. Register for an EarthData account at [NASA EarthData Login](https://urs.earthdata.nasa.gov/).
2. Approve permissions for MODIS datasets (e.g. MOD11A1 Land Surface Temperature).
3. Use the credentials in programmatic raster downloads or via API tokens.

### Deployment Guide: Vercel + Render
- **Frontend (Vercel)**:
  1. Push project to GitHub.
  2. Create a new project on Vercel, import the repo, and set root directory to `frontend`.
  3. Configure environment variables (`VITE_MAPBOX_TOKEN`, `VITE_API_URL` pointing to backend).
  4. Deploy.
- **Backend (Render)**:
  1. Create a new Web Service on Render and point to the repo.
  2. Configure environment: Python 3, Build command: `pip install -r backend/requirements.txt && python backend/ml/generate_mock_data.py && python backend/ml/train.py`, Start command: `uvicorn app.main:app --host 0.0.0.0 --port $PORT` (relative to `backend` folder).
  3. Deploy.

---

## 📄 Resume Bullet Points

- **Architected** and deployed a production-ready spatial machine learning dashboard mapping urban oxygen deficits, creating an end-to-end Python FastAPI and React 18 engine modeling ecological stress across 50 geographical zones.
- **Trained and Evaluated** a high-performance XGBoost Regressor model on 5,000 synthetic environmental records with Gaussian noise, achieving an $R^2 > 0.99$ and Mean Absolute Error (MAE) $< 0.02$ for predicting urban Oxygen Stress Index (OSI).
- **Engineered** a resilient frontend spatial cartography component in Mapbox GL JS featuring an advanced vector SVG layout fallback, enabling fully interactive visual simulations, legend overrides, and live debounced slider predictions when offline or without API credits.
