"""
===============================================================================
Smart Student Performance Predictor - Prediction Engine
===============================================================================

TEACHING CONCEPT: Fast Inference & In-Memory Model Cache
-------------------------------------------------------------------------------
Loading a machine learning model from disk (`joblib.load`) takes time and CPU resources.
If we loaded the model inside the POST /api/predict request handler:
1. Every API request would suffer high latency (100ms+ disk I/O delay).
2. Server CPU usage would spike dangerously under concurrent load.

Instead, we load the model ONCE when FastAPI starts up, storing the pipeline instance
in a singleton manager. Each API request reuses this pre-loaded pipeline in milliseconds.
"""

import json
import os
import joblib
import pandas as pd
from typing import Dict, Any, Optional

from app.config import MODEL_PATH, METRICS_PATH
from app.schemas import StudentInputSchema, PredictionResponseSchema
from app.utils import categorize_score, compute_feature_comparison


class ModelManager:
    """Singleton class maintaining the loaded model pipeline and metadata in memory."""

    _instance: Optional["ModelManager"] = None

    def __init__(self):
        self.pipeline = None
        self.metrics: Dict[str, Any] = {}
        self.is_loaded: bool = False

    @classmethod
    def get_instance(cls) -> "ModelManager":
        if cls._instance is None:
            cls._instance = ModelManager()
        return cls._instance

    def load_artifacts(self) -> bool:
        """Loads serialized model pipeline and metrics JSON from disk into memory."""
        try:
            if not os.path.exists(MODEL_PATH):
                print(f"[ModelManager Warning] Model file not found at: {MODEL_PATH}")
                return False

            if not os.path.exists(METRICS_PATH):
                print(f"[ModelManager Warning] Metrics file not found at: {METRICS_PATH}")
                return False

            self.pipeline = joblib.load(MODEL_PATH)
            with open(METRICS_PATH, "r") as f:
                self.metrics = json.load(f)

            self.is_loaded = True
            print(f"[ModelManager Success] Model loaded successfully: {self.metrics.get('winning_model_name')}")
            return True
        except Exception as e:
            print(f"[ModelManager Error] Failed to load model artifacts: {str(e)}")
            self.is_loaded = False
            return False

    def predict(self, input_data: StudentInputSchema) -> PredictionResponseSchema:
        """
        Executes prediction pipeline on validated student input payload.
        """
        if not self.is_loaded or self.pipeline is None:
            raise RuntimeError("ML model is not loaded in memory.")

        # Convert Pydantic object to Pandas DataFrame matching feature names
        input_dict = input_data.model_dump()
        df_input = pd.DataFrame([input_dict])

        # Run inference through preprocessor + estimator pipeline
        raw_prediction = float(self.pipeline.predict(df_input)[0])

        # Clip predicted score to valid 0-100 exam range and round to 1 decimal place
        predicted_score = round(max(0.0, min(100.0, raw_prediction)), 1)

        # Categorize performance tier
        category = categorize_score(predicted_score)

        # Population benchmark comparison
        benchmarks = self.metrics.get("dataset_benchmarks", {})
        population_target_mean = benchmarks.get("target_mean", 64.0)
        diff_from_avg = round(predicted_score - population_target_mean, 1)

        feature_means = benchmarks.get("feature_means", {})
        feature_comp = compute_feature_comparison(input_dict, feature_means)

        test_metrics = self.metrics.get("test_metrics", {})
        model_mae = test_metrics.get("mae", 3.0)
        model_r2 = test_metrics.get("r2", 0.85)
        model_name = self.metrics.get("winning_model_name", "XGBoost Regressor")

        return PredictionResponseSchema(
            predicted_score=predicted_score,
            category=category,
            difference_from_average=diff_from_avg,
            model_mae=model_mae,
            model_r2=model_r2,
            model_name=model_name,
            feature_comparison=feature_comp,
        )


# Global accessor function
def get_model_manager() -> ModelManager:
    return ModelManager.get_instance()
