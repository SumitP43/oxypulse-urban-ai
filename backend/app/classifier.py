from typing import Dict, Any

def classify_osi(score: float) -> Dict[str, str]:
    """
    Classifies the Oxygen Stress Index (OSI) score into categorical stress levels
    and assigns corresponding visual indicators (color hex codes) for dashboard presentation.
    
    OSI Score Boundaries:
      - 0.00 to 0.29 -> "low"      (Color: Green #22c55e)
      - 0.30 to 0.59 -> "moderate" (Color: Amber #f59e0b)
      - 0.60 to 0.79 -> "high"     (Color: Orange #f97316)
      - 0.80 to 1.00 -> "critical" (Color: Red #ef4444)
    """
    # Ensure the score is clipped between 0.0 and 1.0
    score_clipped = max(0.0, min(1.0, score))
    
    if score_clipped < 0.30:
        return {
            "level": "low",
            "color": "#22c55e",
            "description": "Healthy zone. High vegetative cover with low heat and pollution stress."
        }
    elif score_clipped < 0.60:
        return {
            "level": "moderate",
            "color": "#f59e0b",
            "description": "Moderate stress. Balanced urban activity with adequate open spaces."
        }
    elif score_clipped < 0.80:
        return {
            "level": "high",
            "color": "#f97316",
            "description": "High stress. Dense built-up environment with elevated heat island and air pollution levels."
        }
    else:
        return {
            "level": "critical",
            "color": "#ef4444",
            "description": "Critical stress zone. Extremely high pollution, severe urban heat, and negligible green cover."
        }
