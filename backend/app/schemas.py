"""
===============================================================================
Smart Student Performance Predictor - Pydantic Schemas
===============================================================================

TEACHING CONCEPT: Pydantic & Data Validation
-------------------------------------------------------------------------------
Pydantic provides automatic schema enforcement and data validation for REST APIs.
When a client POSTs JSON data:
1. Pydantic ensures every required key is present.
2. Pydantic validates data types (converts strings to floats if possible).
3. Pydantic enforces range bounds (`ge` = greater than or equal, `le` = less than or equal).
4. If validation fails, FastAPI automatically returns HTTP 422 Unprocessable Entity
   with specific error messages before any ML code executes.
"""

from typing import Dict, Any, List, Optional
from pydantic import BaseModel, Field


class StudentInputSchema(BaseModel):
    """Schema for incoming prediction requests with validated feature bounds."""

    hours_studied: float = Field(
        ...,
        ge=0.0,
        le=16.0,
        description="Hours studied per day (0 to 16)",
        json_schema_extra={"example": 5.5}
    )
    attendance: float = Field(
        ...,
        ge=0.0,
        le=100.0,
        description="Attendance percentage (0 to 100)",
        json_schema_extra={"example": 88.0}
    )
    previous_score: float = Field(
        ...,
        ge=0.0,
        le=100.0,
        description="Previous exam score (0 to 100)",
        json_schema_extra={"example": 76.0}
    )
    sleep_hours: float = Field(
        ...,
        ge=0.0,
        le=14.0,
        description="Average daily sleep in hours (0 to 14)",
        json_schema_extra={"example": 7.5}
    )
    assignments_completed: int = Field(
        ...,
        ge=0,
        le=10,
        description="Assignments completed out of 10",
        json_schema_extra={"example": 9}
    )
    screen_time: float = Field(
        ...,
        ge=0.0,
        le=18.0,
        description="Non-academic daily screen time in hours (0 to 18)",
        json_schema_extra={"example": 3.5}
    )
    exercise_frequency: int = Field(
        ...,
        ge=0,
        le=7,
        description="Exercise frequency in days per week (0 to 7)",
        json_schema_extra={"example": 4}
    )
    study_consistency: int = Field(
        ...,
        ge=1,
        le=10,
        description="Self-rated study consistency score (1 to 10)",
        json_schema_extra={"example": 8}
    )
    mock_test_score: float = Field(
        ...,
        ge=0.0,
        le=100.0,
        description="Practice mock exam score (0 to 100)",
        json_schema_extra={"example": 82.0}
    )


class PredictionResponseSchema(BaseModel):
    """Schema for prediction response returned to frontend client."""

    predicted_score: float = Field(..., description="Predicted final score (0 - 100)")
    category: str = Field(..., description="Performance Tier (Poor, Average, Good, Excellent)")
    difference_from_average: float = Field(..., description="Score difference vs average student benchmark")
    model_mae: float = Field(..., description="Mean Absolute Error of winning model")
    model_r2: float = Field(..., description="R-squared metric of winning model")
    model_name: str = Field(..., description="Winning machine learning model algorithm name")
    feature_comparison: Dict[str, Dict[str, float]] = Field(
        ...,
        description="Comparison of student feature values against population averages"
    )


class HealthResponseSchema(BaseModel):
    """Schema for server health status."""

    status: str
    model_loaded: bool
    version: str = "1.0.0"


class RootInfoResponseSchema(BaseModel):
    """Schema for root API endpoint info."""

    name: str
    status: str
    docs_url: str = "/docs"


class ModelInfoResponseSchema(BaseModel):
    """Schema for model evaluation metrics and information."""

    winning_model_name: str
    test_metrics: Dict[str, Any]
    all_candidate_metrics: Dict[str, Dict[str, Any]]
    feature_importances: Dict[str, float]
    dataset_benchmarks: Dict[str, Any]
    feature_names: List[str]
