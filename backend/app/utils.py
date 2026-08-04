"""
===============================================================================
Smart Student Performance Predictor - Utility Functions
===============================================================================
"""

from typing import Dict, Any, Tuple


def categorize_score(score: float) -> str:
    """
    Categorizes predicted student exam score into four performance tiers:
    - 0 to 39: Poor
    - 40 to 59: Average
    - 60 to 79: Good
    - 80 to 100: Excellent
    """
    if score < 40.0:
        return "Poor"
    elif score < 60.0:
        return "Average"
    elif score < 80.0:
        return "Good"
    else:
        return "Excellent"


def compute_feature_comparison(
    user_inputs: Dict[str, Any], feature_means: Dict[str, float]
) -> Dict[str, Dict[str, float]]:
    """
    Builds a comparison dictionary between the student's input features and
    the population feature averages from the training dataset.
    """
    comparison = {}
    for feature, val in user_inputs.items():
        avg_val = feature_means.get(feature, 0.0)
        comparison[feature] = {
            "student_value": float(val),
            "average_value": float(avg_val),
            "delta": round(float(val) - float(avg_val), 2),
        }
    return comparison
