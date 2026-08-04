"""
===============================================================================
Smart Student Performance Predictor - ML Model Training Pipeline
===============================================================================

TEACHING CONCEPT: Train/Test Split, Model Comparison & Serialization
-------------------------------------------------------------------------------
1. Train/Test Split: We partition our dataset into 80% training data (to train models)
   and 20% unseen test data (to evaluate generalization).
2. Model Comparison: We evaluate multiple regression algorithms:
   - Linear Regression (Baseline parametric model)
   - Random Forest Regressor (Ensemble bagging of decision trees)
   - Gradient Boosting Regressor (Sequential boosting of decision trees)
   - XGBoost Regressor (Extreme Gradient Boosting with regularization)
3. Metrics:
   - MAE (Mean Absolute Error): Average absolute difference between prediction & actual score.
   - RMSE (Root Mean Squared Error): Square root of mean squared errors (penalizes large errors).
   - R² (R-squared / Coefficient of Determination): Percentage of target variance explained (1.0 is perfect).
4. Best Model Selection & Serialization:
   The top performing pipeline is serialized using Joblib so the production backend
   can load it instantly without retraining.
"""

import json
import os
import sys
from typing import Dict, Any, Tuple

import joblib
import numpy as np
import pandas as pd

from sklearn.ensemble import GradientBoostingRegressor, RandomForestRegressor
from sklearn.linear_model import LinearRegression
from sklearn.metrics import mean_absolute_error, mean_squared_error, r2_score
from sklearn.model_selection import GridSearchCV, train_test_split
from sklearn.pipeline import Pipeline
from xgboost import XGBRegressor

# Import custom preprocessing module
current_dir = os.path.dirname(os.path.abspath(__file__))
sys.path.append(os.path.join(current_dir, ".."))
from ml.generate_data import generate_student_dataset
from ml.preprocessing import FEATURE_COLUMNS, TARGET_COLUMN, get_preprocessor


def run_training_pipeline() -> Tuple[Any, Dict[str, Any]]:
    """
    Executes data loading, preprocessing, model training, tuning, evaluation,
    and serialization.
    """
    data_dir = os.path.join(current_dir, "..", "data")
    data_path = os.path.join(data_dir, "student_data.csv")

    # Step 1: Data Loading / Generation
    if not os.path.exists(data_path):
        print(f"Dataset not found at {data_path}. Generating dataset...")
        os.makedirs(data_dir, exist_ok=True)
        df = generate_student_dataset(n_samples=6000, seed=42)
        df.to_csv(data_path, index=False)
    else:
        print(f"Loading dataset from {data_path}...")
        df = pd.read_csv(data_path)

    X = df[FEATURE_COLUMNS]
    y = df[TARGET_COLUMN]

    # Step 2: Reproducible Train / Test Split
    X_train, X_test, y_train, y_test = train_test_split(
        X, y, test_size=0.20, random_state=42
    )

    print(f"Data split: {len(X_train)} training samples, {len(X_test)} test samples.")

    # Step 3: Define Models and Hyperparameter Tuning Grids
    # Wrap preprocessor + estimator inside a unified Scikit-Learn Pipeline
    candidate_configs = {
        "Linear Regression": {
            "pipeline": Pipeline([
                ("preprocessor", get_preprocessor()),
                ("regressor", LinearRegression())
            ]),
            "param_grid": {}  # Standard Linear Regression has no hyperparams to tune
        },
        "Random Forest Regressor": {
            "pipeline": Pipeline([
                ("preprocessor", get_preprocessor()),
                ("regressor", RandomForestRegressor(random_state=42))
            ]),
            "param_grid": {
                "regressor__n_estimators": [100, 150],
                "regressor__max_depth": [8, 12, 16],
                "regressor__min_samples_split": [2, 5]
            }
        },
        "Gradient Boosting Regressor": {
            "pipeline": Pipeline([
                ("preprocessor", get_preprocessor()),
                ("regressor", GradientBoostingRegressor(random_state=42))
            ]),
            "param_grid": {
                "regressor__n_estimators": [100, 150],
                "regressor__learning_rate": [0.05, 0.1],
                "regressor__max_depth": [3, 5]
            }
        },
        "XGBoost Regressor": {
            "pipeline": Pipeline([
                ("preprocessor", get_preprocessor()),
                ("regressor", XGBRegressor(random_state=42, objective="reg:squarederror"))
            ]),
            "param_grid": {
                "regressor__n_estimators": [100, 150],
                "regressor__learning_rate": [0.05, 0.1],
                "regressor__max_depth": [3, 5],
                "regressor__subsample": [0.8, 1.0]
            }
        }
    }

    results = {}
    best_overall_score = float("inf")  # Seeking lowest RMSE
    best_model_name = None
    best_pipeline = None

    print("\nStarting Model Comparison & Hyperparameter Tuning...")
    print("=" * 65)

    for model_name, config in candidate_configs.items():
        print(f"\nTraining & Tuning: {model_name}...")
        grid_search = GridSearchCV(
            estimator=config["pipeline"],
            param_grid=config["param_grid"],
            cv=3,
            scoring="neg_root_mean_squared_error",
            n_jobs=-1,
            verbose=0
        )
        grid_search.fit(X_train, y_train)

        best_fitted_pipeline = grid_search.best_estimator_

        # Evaluate on unseen test dataset
        y_pred = best_fitted_pipeline.predict(X_test)
        
        # Calculate metrics
        mae = float(mean_absolute_error(y_test, y_pred))
        rmse = float(np.sqrt(mean_squared_error(y_test, y_pred)))
        r2 = float(r2_score(y_test, y_pred))

        results[model_name] = {
            "mae": round(mae, 3),
            "rmse": round(rmse, 3),
            "r2": round(r2, 4),
            "best_params": grid_search.best_params_
        }

        print(f"  Result -> MAE: {mae:.3f} | RMSE: {rmse:.3f} | R²: {r2:.4f}")

        # Track overall winning model (based on RMSE)
        if rmse < best_overall_score:
            best_overall_score = rmse
            best_model_name = model_name
            best_pipeline = best_fitted_pipeline

    print("\n" + "=" * 65)
    print(f"WINNING MODEL: {best_model_name}")
    print(f"  MAE:  {results[best_model_name]['mae']}")
    print(f"  RMSE: {results[best_model_name]['rmse']}")
    print(f"  R²:   {results[best_model_name]['r2']}")
    print("=" * 65)

    # Step 4: Extract Feature Importances from winning model
    winning_regressor = best_pipeline.named_steps["regressor"]
    feature_importances = {}

    if hasattr(winning_regressor, "feature_importances_"):
        importances = winning_regressor.feature_importances_
        for feat, imp in zip(FEATURE_COLUMNS, importances):
            feature_importances[feat] = round(float(imp), 4)
    elif hasattr(winning_regressor, "coef_"):
        coefs = np.abs(winning_regressor.coef_)
        total_coef = sum(coefs) if sum(coefs) > 0 else 1.0
        normalized_coefs = coefs / total_coef
        for feat, imp in zip(FEATURE_COLUMNS, normalized_coefs):
            feature_importances[feat] = round(float(imp), 4)

    # Sort feature importances descending
    sorted_importances = dict(
        sorted(feature_importances.items(), key=lambda item: item[1], reverse=True)
    )

    # Calculate dataset statistics for population benchmarking
    feature_means = {col: round(float(X[col].mean()), 2) for col in FEATURE_COLUMNS}
    target_mean = round(float(y.mean()), 2)
    target_std = round(float(y.std()), 2)

    # Assemble comprehensive metrics metadata
    metadata = {
        "winning_model_name": best_model_name,
        "test_metrics": results[best_model_name],
        "all_candidate_metrics": results,
        "feature_importances": sorted_importances,
        "dataset_benchmarks": {
            "total_samples": len(df),
            "feature_means": feature_means,
            "target_mean": target_mean,
            "target_std": target_std,
        },
        "feature_names": FEATURE_COLUMNS,
    }

    # Step 5: Save Model Artifacts
    models_dir = os.path.join(current_dir, "..", "models")
    os.makedirs(models_dir, exist_ok=True)

    model_file_path = os.path.join(models_dir, "student_performance_model.joblib")
    metrics_file_path = os.path.join(models_dir, "model_metrics.json")

    # Serialize complete pipeline
    joblib.dump(best_pipeline, model_file_path)
    print(f"\nSaved trained model pipeline to: {model_file_path}")

    # Save metrics JSON
    with open(metrics_file_path, "w") as f:
        json.dump(metadata, f, indent=2)
    print(f"Saved model metrics metadata to: {metrics_file_path}")

    return best_pipeline, metadata


if __name__ == "__main__":
    run_training_pipeline()
