"""
===============================================================================
Smart Student Performance Predictor - ML Preprocessing Pipeline
===============================================================================

TEACHING CONCEPT: Data Leakage & Unified Preprocessing Pipelines
-------------------------------------------------------------------------------
A common mistake in production Machine Learning is 'Data Leakage'.
Data leakage occurs when information from outside the training dataset (such as
the mean or standard deviation of the test dataset or production requests)
is accidentally used during training or feature scaling.

To prevent Data Leakage, we construct a Scikit-Learn `ColumnTransformer` that:
1. Fits scaling statistics (mean, std) ONLY on the training split (`fit_transform`).
2. Applies those exact saved parameters to test or production data (`transform`).
3. Is bundled together with the ML model inside a Scikit-learn `Pipeline` object
   so serialization (`joblib.dump`) captures both preprocessing and model logic together.
"""

from typing import List
from sklearn.compose import ColumnTransformer
from sklearn.preprocessing import StandardScaler

# Define exact feature list expected by model
FEATURE_COLUMNS: List[str] = [
    "hours_studied",
    "attendance",
    "previous_score",
    "sleep_hours",
    "assignments_completed",
    "screen_time",
    "exercise_frequency",
    "study_consistency",
    "mock_test_score",
]

TARGET_COLUMN: str = "final_score"


def get_preprocessor() -> ColumnTransformer:
    """
    Creates and returns a Scikit-learn ColumnTransformer for standard feature scaling.

    Returns:
        ColumnTransformer: Preprocessing object configuring standard scaling across features.
    """
    preprocessor = ColumnTransformer(
        transformers=[
            (
                "num_scaler",
                StandardScaler(),
                FEATURE_COLUMNS,
            )
        ],
        remainder="drop",  # Drop any unexpected columns
    )
    return preprocessor
