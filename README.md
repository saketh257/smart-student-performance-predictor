# Smart Student Performance Predictor

[![FastAPI](https://img.shields.io/badge/Backend-FastAPI-009688.svg?style=flat-square&logo=fastapi)](https://fastapi.tiangolo.com/)
[![React](https://img.shields.io/badge/Frontend-React_18-61DAFB.svg?style=flat-square&logo=react)](https://react.dev/)
[![Scikit-Learn](https://img.shields.io/badge/ML-Scikit--Learn-F7931E.svg?style=flat-square&logo=scikit-learn)](https://scikit-learn.org/)
[![XGBoost](https://img.shields.io/badge/ML-XGBoost-111111.svg?style=flat-square&logo=xgboost)](https://xgboost.readthedocs.io/)
[![Docker](https://img.shields.io/badge/Container-Docker-2496ED.svg?style=flat-square&logo=docker)](https://www.docker.com/)

A production-ready, full-stack Machine Learning application that predicts student final exam performance (0–100) using interactive features (study hours, attendance, sleep, screen time, mock test score, etc.). Built with strict separation between React frontend UI, FastAPI REST backend, and Scikit-Learn/XGBoost ML pipelines.

---

## 1. System Architecture

```
User Browser
   │
   ▼
React 18 + Vite + Tailwind Frontend (Port 3000 / Nginx)
   │
   ▼  REST API (HTTP POST / GET, JSON)
FastAPI Backend (Port 8000 / Uvicorn)
   ├── Pydantic Input Schemas & Range Validation
   ├── Global Exception Handlers
   └── In-Memory Inference Engine
         │
         └── Pre-loaded Joblib Sklearn/XGBoost Pipeline
```

* **Separation of Concerns:** The frontend never directly loads ML models. All predictions are routed via the FastAPI REST API.
* **Separation of Training & Inference:** Model training (`python ml/train.py`) executes as a standalone offline pipeline. Production inference reuses the pre-compiled `.joblib` pipeline loaded into memory on server boot.

---

## 2. Technology Stack

* **Frontend:** React 18, Vite, Tailwind CSS, Axios, Recharts, Lucide Icons.
* **Backend:** Python 3.12, FastAPI, Uvicorn, Pydantic v2, Pandas, NumPy.
* **Machine Learning:** Scikit-Learn, XGBoost, Joblib.
* **DevOps & Containerization:** Docker, Docker Compose, Nginx, Pytest, Render.

---

## 3. Machine Learning Pipeline

### Input Features & Target
* **Target:** `final_score` (0.0 to 100.0)

| Feature | Data Type | Range | Description |
| :--- | :--- | :--- | :--- |
| `hours_studied` | Float | 0.0 – 16.0 | Daily study hours (diminishing returns > 9 hrs) |
| `attendance` | Float | 0.0 – 100.0 | Class attendance percentage |
| `previous_score` | Float | 0.0 – 100.0 | Score on previous exam |
| `sleep_hours` | Float | 0.0 – 14.0 | Average nightly sleep (penalty for < 6 hrs) |
| `assignments_completed` | Integer | 0 – 10 | Completed course modules out of 10 |
| `screen_time` | Float | 0.0 – 18.0 | Non-academic daily screen hours |
| `exercise_frequency` | Integer | 0 – 7 | Physical exercise days per week |
| `study_consistency` | Integer | 1 – 10 | Self-rated consistency rating |
| `mock_test_score` | Float | 0.0 – 100.0 | Practice mock exam performance |

### Model Comparison Results (Test Set: 1,200 Students)

| Algorithm | MAE (Lower Best) | RMSE (Lower Best) | R² Score (Higher Best) | Status |
| :--- | :---: | :---: | :---: | :---: |
| **Linear Regression** | 3.506 | 4.522 | 0.8191 | Baseline |
| **Random Forest Regressor** | 3.421 | 4.468 | 0.8233 | Evaluated |
| **Gradient Boosting Regressor** | 3.144 | 4.155 | 0.8472 | Evaluated |
| **XGBoost Regressor** | **3.081** | **4.102** | **0.8511** | **WINNER (Selected)** |

---

## 4. API Endpoints Documentation

### `GET /`
Return basic API status.
```json
{
  "name": "Student Performance Prediction API",
  "status": "running",
  "docs_url": "/docs"
}
```

---

### `GET /health`
Server health check verifying model loading.
```json
{
  "status": "healthy",
  "model_loaded": true,
  "version": "1.0.0"
}
```

---

### `GET /api/model-info`
Returns candidate comparison metrics, winning model info, and feature importances.

---

### `POST /api/predict`
Executes ML inference on student input attributes.

#### Example Request JSON:
```json
{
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
```

#### Example Response JSON:
```json
{
  "predicted_score": 84.2,
  "category": "Excellent",
  "difference_from_average": 20.2,
  "model_mae": 3.081,
  "model_r2": 0.8511,
  "model_name": "XGBoost Regressor",
  "feature_comparison": {
    "hours_studied": {
      "student_value": 6.5,
      "average_value": 5.28,
      "delta": 1.22
    }
  }
}
```

---

## 5. Local Development Setup

### Backend Setup
```bash
cd backend

# Create & activate virtual environment
python3 -m venv .venv
source .venv/bin/activate  # On Windows: .venv\Scripts\activate

# Install dependencies
pip install -r requirements.txt

# Generate synthetic dataset (6,000 students)
python ml/generate_data.py

# Train & compare ML models (Saves winning XGBoost pipeline to models/student_performance_model.joblib)
python ml/train.py

# Run Pytest suite
pytest tests/test_api.py

# Start FastAPI server
uvicorn app.main:app --reload --port 8000
```
FastAPI Docs will be live at: [http://localhost:8000/docs](http://localhost:8000/docs)

### Frontend Setup
```bash
cd frontend

# Install Node dependencies
npm install

# Start Vite development server
npm run dev
```
React Dashboard will be live at: [http://localhost:3000](http://localhost:3000)

---

## 6. Running with Docker & Docker Compose

Launch the complete application (Frontend + Backend) with a single command:

```bash
docker compose up --build
```

Access services at:
* **React Frontend:** [http://localhost:3000](http://localhost:3000)
* **FastAPI Backend:** [http://localhost:8000](http://localhost:8000)
* **API Documentation:** [http://localhost:8000/docs](http://localhost:8000/docs)

---

## 7. Render Cloud Deployment

To deploy this repository to Render:

1. Push your repository to GitHub.
2. Log into **Render** and click **New +** -> **Blueprint**.
3. Connect your GitHub repository containing `render.yaml`.
4. Render will automatically deploy two linked services:
   * **`student-predictor-backend`**: Docker Web Service running FastAPI.
   * **`student-predictor-frontend`**: Docker Web Service running React/Nginx.
5. Set environment variable `FRONTEND_URL` on the backend to point to the deployed frontend URL, and `VITE_API_URL` on the frontend to point to the backend URL.

---

## 8. Core Concepts & Educational Notes

* **Frontend vs Backend:** The frontend handles UI rendering and user inputs. The backend handles business logic, schema validation, and ML model execution.
* **Training vs Inference:** Model training is computationally heavy and happens offline. Production inference uses the saved model file (`joblib`) to answer predictions in milliseconds.
* **CORS (Cross-Origin Resource Sharing):** Security feature restricting browser client applications from accessing APIs hosted on different domains/ports unless explicitly permitted.
* **Pydantic Range Bounds:** Guards against garbage inputs (e.g. `hours_studied: 99`) before ML model execution.
* **Regression Metrics:**
  * **MAE (Mean Absolute Error):** Average score error in actual exam points (e.g. ±3.08 points).
  * **RMSE (Root Mean Squared Error):** Penalizes larger prediction errors more heavily.
  * **R² (R-squared):** Explains the proportion of variance captured by the model (85.1%).
