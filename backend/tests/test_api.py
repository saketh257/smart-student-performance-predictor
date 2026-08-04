"""
===============================================================================
Smart Student Performance Predictor - Backend Pytest Test Suite
===============================================================================

TEACHING CONCEPT: Automated API Integration Testing & Lifespan Context
-------------------------------------------------------------------------------
FastAPI uses asynchronous lifespan events to load heavy resources (like ML models)
on server startup. When running unit tests with TestClient, wrapping TestClient in a
pytest context fixture ensures the lifespan startup & shutdown handlers execute properly.
"""

import os
import sys
import pytest
from fastapi.testclient import TestClient

# Ensure app package is importable
current_dir = os.path.dirname(os.path.abspath(__file__))
sys.path.append(os.path.join(current_dir, ".."))

from app.main import app


@pytest.fixture
def client():
    """Pytest fixture providing TestClient initialized within FastAPI lifespan context."""
    with TestClient(app) as test_client:
        yield test_client


def test_root_endpoint(client):
    """Test that GET / returns API basic information."""
    response = client.get("/")
    assert response.status_code == 200
    data = response.json()
    assert data["name"] == "Student Performance Prediction API"
    assert data["status"] == "running"


def test_health_endpoint(client):
    """Test health check endpoint."""
    response = client.get("/health")
    assert response.status_code == 200
    data = response.json()
    assert data["status"] == "healthy"
    assert "model_loaded" in data
    assert data["model_loaded"] is True


def test_model_info_endpoint(client):
    """Test model metrics and candidate comparison endpoint."""
    response = client.get("/api/model-info")
    assert response.status_code == 200
    data = response.json()
    assert "winning_model_name" in data
    assert "test_metrics" in data
    assert "feature_importances" in data
    assert "dataset_benchmarks" in data


def test_valid_prediction(client):
    """Test POST /api/predict with valid payload."""
    payload = {
        "hours_studied": 6.5,
        "attendance": 90.0,
        "previous_score": 82.0,
        "sleep_hours": 7.5,
        "assignments_completed": 9,
        "screen_time": 3.0,
        "exercise_frequency": 4,
        "study_consistency": 8,
        "mock_test_score": 85.0
    }
    response = client.post("/api/predict", json=payload)
    assert response.status_code == 200
    data = response.json()
    assert "predicted_score" in data
    assert 0.0 <= data["predicted_score"] <= 100.0
    assert data["category"] in ["Poor", "Average", "Good", "Excellent"]
    assert "difference_from_average" in data
    assert "model_mae" in data
    assert "model_r2" in data
    assert "model_name" in data
    assert "feature_comparison" in data


def test_prediction_out_of_range_values(client):
    """Test POST /api/predict with out-of-range inputs (should fail Pydantic validation)."""
    invalid_payload = {
        "hours_studied": 25.0,  # Max allowed is 16.0
        "attendance": 90.0,
        "previous_score": 82.0,
        "sleep_hours": 7.5,
        "assignments_completed": 9,
        "screen_time": 3.0,
        "exercise_frequency": 4,
        "study_consistency": 8,
        "mock_test_score": 85.0
    }
    response = client.post("/api/predict", json=invalid_payload)
    assert response.status_code == 422  # Unprocessable entity due to schema bounds


def test_prediction_missing_fields(client):
    """Test POST /api/predict with missing required fields."""
    incomplete_payload = {
        "hours_studied": 6.5,
        "attendance": 90.0,
    }
    response = client.post("/api/predict", json=incomplete_payload)
    assert response.status_code == 422
