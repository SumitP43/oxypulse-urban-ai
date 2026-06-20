from fastapi import APIRouter, HTTPException
import numpy as np
from app.schemas import AnalyticsSummaryResponse, MonthlyTrendItem
from app.routers.zones import get_precalculated_zones

router = APIRouter(
    prefix="/analytics",
    tags=["Analytics"]
)

@router.get("/summary", response_model=AnalyticsSummaryResponse)
async def get_analytics_summary() -> AnalyticsSummaryResponse:
    """
    Computes statistical aggregate summaries across all 50 zones, including:
      - Average OSI score
      - Count of zones by stress level
      - Identification of extreme zones (most stressed vs. greenest)
      - Dynamic correlation coefficients between features and the OSI score
      - 12-month trend simulation based on seasonal climate patterns
    """
    try:
        # Load the 50 zones
        zones = get_precalculated_zones()
        if not zones:
            raise HTTPException(status_code=404, detail="No zones data available.")
            
        # Extract columns for metrics calculation
        osi_scores = [z["osi_score"] for z in zones]
        ndvis = [z["ndvi"] for z in zones]
        lsts = [z["lst"] for z in zones]
        pm25s = [z["pm25"] for z in zones]
        no2s = [z["no2"] for z in zones]
        names = [z["name"] for z in zones]
        levels = [z["stress_level"] for z in zones]
        
        # 1. Averages
        avg_osi = float(np.mean(osi_scores))
        
        # 2. Stress Level Counts
        low_count = levels.count("low")
        mod_count = levels.count("moderate")
        high_count = levels.count("high")
        crit_count = levels.count("critical")
        
        # 3. Extremes
        most_stressed_idx = np.argmax(osi_scores)
        greenest_idx = np.argmax(ndvis)
        
        most_stressed_zone = names[most_stressed_idx]
        greenest_zone = names[greenest_idx]
        
        # 4. Feature Correlations (Pearson r using NumPy)
        corr_ndvi = float(np.corrcoef(ndvis, osi_scores)[0, 1])
        corr_lst = float(np.corrcoef(lsts, osi_scores)[0, 1])
        corr_pm25 = float(np.corrcoef(pm25s, osi_scores)[0, 1])
        corr_no2 = float(np.corrcoef(no2s, osi_scores)[0, 1])
        
        # 5. Seasonal Monthly Trend
        # Delhi has peak heat in May/June (high LST) and peak smog in Nov/Dec/Jan (high PM2.5/NO2).
        # July/August are monsoon months where rain washes away particulate matter.
        monthly_trend = [
            MonthlyTrendItem(month="Jan", avg_osi=round(avg_osi * 1.15, 2)),
            MonthlyTrendItem(month="Feb", avg_osi=round(avg_osi * 0.95, 2)),
            MonthlyTrendItem(month="Mar", avg_osi=round(avg_osi * 0.85, 2)),
            MonthlyTrendItem(month="Apr", avg_osi=round(avg_osi * 1.02, 2)),
            MonthlyTrendItem(month="May", avg_osi=round(avg_osi * 1.22, 2)), # Summer peak LST
            MonthlyTrendItem(month="Jun", avg_osi=round(avg_osi * 1.18, 2)),
            MonthlyTrendItem(month="Jul", avg_osi=round(avg_osi * 0.82, 2)), # Monsoon dip
            MonthlyTrendItem(month="Aug", avg_osi=round(avg_osi * 0.78, 2)), # Monsoon lowest
            MonthlyTrendItem(month="Sep", avg_osi=round(avg_osi * 0.88, 2)),
            MonthlyTrendItem(month="Oct", avg_osi=round(avg_osi * 1.05, 2)),
            MonthlyTrendItem(month="Nov", avg_osi=round(avg_osi * 1.28, 2)), # Winter peak smog
            MonthlyTrendItem(month="Dec", avg_osi=round(avg_osi * 1.32, 2))  # Winter highest
        ]
        
        return AnalyticsSummaryResponse(
            avg_osi=round(avg_osi, 4),
            critical_zones=crit_count,
            high_zones=high_count,
            moderate_zones=mod_count,
            low_zones=low_count,
            most_stressed_zone=most_stressed_zone,
            greenest_zone=greenest_zone,
            monthly_trend=monthly_trend,
            feature_correlation={
                "ndvi": round(corr_ndvi, 4),
                "lst": round(corr_lst, 4),
                "pm25": round(corr_pm25, 4),
                "no2": round(corr_no2, 4)
            }
        )
    except Exception as e:
        raise HTTPException(
            status_code=500,
            detail=f"An error occurred while compiling analytics: {str(e)}"
        )
