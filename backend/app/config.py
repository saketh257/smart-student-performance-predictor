"""
===============================================================================
Smart Student Performance Predictor - Application Configuration
===============================================================================

TEACHING CONCEPT: Environment Variable Driven Settings
-------------------------------------------------------------------------------
In production deployments (like Render or Docker containers), settings like
server port, CORS allowed origins, and file paths change between environments.
Using `os.getenv` with sensible defaults allows local development to work out of the box
while supporting zero-downtime deployment reconfiguration.
"""

import os
from typing import List

# Server Port (Render injects PORT dynamically)
PORT: int = int(os.getenv("PORT", "8000"))

# Allowed Origins for CORS (Cross-Origin Resource Sharing)
FRONTEND_URL: str = os.getenv("FRONTEND_URL", "http://localhost:3000")

def get_cors_origins() -> List[str]:
    """Returns list of allowed frontend origin URLs for CORS security."""
    origins = [
        "http://localhost:3000",
        "http://localhost:5173",
        "http://127.0.0.1:3000",
        "http://127.0.0.1:5173",
    ]
    if FRONTEND_URL and FRONTEND_URL not in origins:
        origins.append(FRONTEND_URL)
    return origins

# Paths to ML Artifacts
BASE_DIR = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
MODEL_PATH = os.path.join(BASE_DIR, "models", "student_performance_model.joblib")
METRICS_PATH = os.path.join(BASE_DIR, "models", "model_metrics.json")
