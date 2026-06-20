from fastapi import APIRouter, HTTPException
from app.schemas import ZoneInput, PredictionResponse
from app.model import predict_osi
from app.classifier import classify_osi

router = APIRouter(
    prefix="/predict",
    tags=["Prediction"]
)

@router.post("", response_model=PredictionResponse)
async def predict_zone_osi(payload: ZoneInput) -> PredictionResponse:
    """
    Receives urban environmental features, runs them through the XGBoost model 
    (or falls back to the analytical formula), classifies the stress severity level,
    and returns the predicted OSI, stress level classification, confidence, 
    and feature importance.
    """
    try:
        # Convert input Pydantic model to a standard dictionary
        features = payload.model_dump()
        
        # Predict OSI score and get local feature importances
        osi_score, confidence, local_importance = predict_osi(features)
        
        # Classify stress level
        classification = classify_osi(osi_score)
        
        return PredictionResponse(
            osi_score=osi_score,
            stress_level=classification["level"],
            confidence=confidence,
            feature_importance=local_importance
        )
    except Exception as e:
        raise HTTPException(
            status_code=500,
            detail=f"An error occurred during prediction: {str(e)}"
        )
