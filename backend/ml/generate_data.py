"""
===============================================================================
Smart Student Performance Predictor - Synthetic Data Generator
===============================================================================

TEACHING CONCEPT: Synthetic Data & Realistic Feature Interactions
-------------------------------------------------------------------------------
In real-world machine learning, raw linear relationships (e.g., target = 2*x1 + 3*x2)
rarely exist. Real human performance exhibits:
1. Non-linear relationships (e.g., diminishing returns on study hours).
2. Interaction effects (e.g., studying 6 hours consistently beats studying 12 hours once).
3. Penalties & thresholds (e.g., severe sleep deprivation < 5 hours degrades performance).
4. Realistic noise & unobserved factors (e.g., mood on exam day, difficulty variation).

This script generates a dataset of 6,000 students adhering to these domain principles.
"""

import os
import numpy as np
import pandas as pd


def generate_student_dataset(n_samples: int = 6000, seed: int = 42) -> pd.DataFrame:
    """
    Generates a realistic synthetic dataset for student final exam score prediction.

    Parameters:
        n_samples (int): Number of student records to generate (default 6000).
        seed (int): Random seed for reproducibility.

    Returns:
        pd.DataFrame: Dataframe containing features and target 'final_score'.
    """
    np.random.seed(seed)

    # 1. Primary Feature Generation with realistic distributions
    hours_studied = np.random.gamma(shape=3.5, scale=1.5, size=n_samples)
    hours_studied = np.clip(hours_studied, 0.0, 16.0)

    attendance = np.random.beta(a=5.0, b=1.5, size=n_samples) * 100.0
    attendance = np.clip(attendance, 25.0, 100.0)

    previous_score = np.random.normal(loc=70.0, scale=14.0, size=n_samples)
    previous_score = np.clip(previous_score, 20.0, 100.0)

    sleep_hours = np.random.normal(loc=7.2, scale=1.3, size=n_samples)
    sleep_hours = np.clip(sleep_hours, 3.0, 12.0)

    assignments_completed = np.random.binomial(n=10, p=0.82, size=n_samples)

    screen_time = np.random.gamma(shape=2.5, scale=1.4, size=n_samples)
    screen_time = np.clip(screen_time, 0.5, 16.0)

    exercise_frequency = np.random.binomial(n=7, p=0.45, size=n_samples)

    study_consistency = np.random.choice(
        np.arange(1, 11),
        size=n_samples,
        p=[0.05, 0.07, 0.10, 0.12, 0.15, 0.18, 0.15, 0.10, 0.05, 0.03]
    )

    mock_test_noise = np.random.normal(loc=0.0, scale=6.0, size=n_samples)
    mock_test_score = 0.6 * previous_score + 1.8 * hours_studied + mock_test_noise
    mock_test_score = np.clip(mock_test_score, 15.0, 100.0)

    # 2. Non-linear Target Computation (Realistic Domain Formula)
    base_score = 0.28 * previous_score + 0.24 * mock_test_score
    study_effect = 7.5 * np.log1p(hours_studied)
    consistency_interaction = 0.35 * hours_studied * (study_consistency / 10.0)

    attendance_effect = np.where(
        attendance >= 80.0,
        0.15 * attendance,
        np.where(attendance >= 60.0, 0.10 * attendance, 0.05 * attendance - 5.0)
    )

    # Calculate sleep effect cleanly avoiding fractional power on negative numbers
    sleep_deprivation = np.maximum(0.0, 6.0 - sleep_hours)
    sleep_oversleep = np.maximum(0.0, sleep_hours - 9.0)
    sleep_effect = (
        -2.5 * (sleep_deprivation ** 1.3)
        + np.where((sleep_hours >= 6.0) & (sleep_hours <= 9.0), 2.0 * (1.0 - abs(sleep_hours - 7.5) / 2.0), 0.0)
        - 0.8 * sleep_oversleep
    )

    assignment_effect = 0.9 * assignments_completed

    screen_excess = np.maximum(0.0, screen_time - 4.0)
    screen_penalty = -0.7 * (screen_excess ** 1.1)

    exercise_effect = 0.6 * exercise_frequency

    raw_final_score = (
        base_score
        + study_effect
        + consistency_interaction
        + attendance_effect
        + sleep_effect
        + assignment_effect
        + screen_penalty
        + exercise_effect
    )

    gaussian_noise = np.random.normal(loc=0.0, scale=3.5, size=n_samples)
    final_score = raw_final_score + gaussian_noise

    outlier_indices = np.random.choice(n_samples, size=int(n_samples * 0.015), replace=False)
    final_score[outlier_indices] += np.random.choice([-18.0, 15.0], size=len(outlier_indices))

    final_score = np.clip(final_score, 0.0, 100.0)

    df = pd.DataFrame({
        "hours_studied": np.round(hours_studied, 1),
        "attendance": np.round(attendance, 1),
        "previous_score": np.round(previous_score, 1),
        "sleep_hours": np.round(sleep_hours, 1),
        "assignments_completed": assignments_completed,
        "screen_time": np.round(screen_time, 1),
        "exercise_frequency": exercise_frequency,
        "study_consistency": study_consistency,
        "mock_test_score": np.round(mock_test_score, 1),
        "final_score": np.round(final_score, 1),
    })

    return df


if __name__ == "__main__":
    output_dir = os.path.join(os.path.dirname(__file__), "..", "data")
    os.makedirs(output_dir, exist_ok=True)
    output_path = os.path.join(output_dir, "student_data.csv")

    print("Generating synthetic student dataset...")
    df_students = generate_student_dataset(n_samples=6000, seed=42)
    df_students.to_csv(output_path, index=False)
    print(f"Dataset successfully generated with {len(df_students)} records at: {output_path}")
