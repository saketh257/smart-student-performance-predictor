"""
===============================================================================
Smart Student Performance Predictor - FastAPI Main Application
===============================================================================

TEACHING CONCEPT: FastAPI Lifespan, Middleware & Exception Handling
-------------------------------------------------------------------------------
1. Lifespan Event Handler: Loads the ML model into memory on startup when the server boots.
2. CORS (Cross-Origin Resource Sharing): Browser security feature preventing unauthorized websites
   from querying our API. Configured to allow the React development server & production URLs.
3. Structured Error Handling: Catches unhandled exceptions or validation errors and returns
   standardized, user-friendly JSON responses without exposing raw Python tracebacks.
"""

from contextlib import asynccontextmanager
from fastapi import FastAPI, HTTPException, status
from fastapi.middleware.cors import CORSMiddleware
from fastapi.responses import JSONResponse

from app.config import get_cors_origins
from app.prediction import get_model_manager
from app.schemas import (
    HealthResponseSchema,
    ModelInfoResponseSchema,
    PredictionResponseSchema,
    RootInfoResponseSchema,
    StudentInputSchema,
)


@asynccontextmanager
async def lifespan(app: FastAPI):
    """
    Lifespan context manager that runs code before application startup
    and after shutdown.
    """
    print("[FastAPI Lifespan] Initializing application startup...")
    model_mgr = get_model_manager()
    success = model_mgr.load_artifacts()
    if not success:
        print("[FastAPI Lifespan Warning] ML model artifacts could not be loaded on startup.")
    yield
    print("[FastAPI Lifespan] Shutting down application...")


# Initialize FastAPI app instance
app = FastAPI(
    title="Smart Student Performance Predictor API",
    description="REST API serving ML predictions for student final exam scores.",
    version="1.0.0",
    lifespan=lifespan,
)

# Configure CORS Middleware
origins = get_cors_origins()
app.add_middleware(
    CORSMiddleware,
    allow_origins=origins,
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)


@app.exception_handler(Exception)
async def global_exception_handler(request, exc):
    """Global fallback exception handler to hide raw tracebacks from frontend clients."""
    print(f"[Unhandled Server Exception] {str(exc)}")
    return JSONResponse(
        status_code=status.HTTP_500_INTERNAL_SERVER_ERROR,
        content={"detail": "Prediction could not be generated. Internal server error."},
    )


@app.get("/", response_model=RootInfoResponseSchema)
async def root():
    """Basic API metadata endpoint."""
    return RootInfoResponseSchema(
        name="Student Performance Prediction API",
        status="running",
        docs_url="/docs",
    )


@app.get("/health", response_model=HealthResponseSchema)
async def health_check():
    """Health check endpoint used by Render / Docker containers to verify server status."""
    model_mgr = get_model_manager()
    return HealthResponseSchema(
        status="healthy",
        model_loaded=model_mgr.is_loaded,
        version="1.0.0",
    )


@app.get("/api/model-info", response_model=ModelInfoResponseSchema)
async def get_model_info():
    """Returns evaluation metrics, candidate model comparison table, and feature importances."""
    model_mgr = get_model_manager()
    if not model_mgr.is_loaded:
        raise HTTPException(
            status_code=status.HTTP_503_SERVICE_UNAVAILABLE,
            detail="Machine Learning model metrics are currently unavailable.",
        )
    return ModelInfoResponseSchema(**model_mgr.metrics)


@app.post("/api/predict", response_model=PredictionResponseSchema)
async def predict_student_performance(input_data: StudentInputSchema):
    """
    Accepts student features, runs ML inference, and returns predicted score & metrics.
    """
    model_mgr = get_model_manager()
    if not model_mgr.is_loaded:
        raise HTTPException(
            status_code=status.HTTP_503_SERVICE_UNAVAILABLE,
            detail="Machine Learning model is not loaded.",
        )
    try:
        response = model_mgr.predict(input_data)
        return response
    except Exception as e:
        print(f"[Prediction Error] {str(e)}")
        raise HTTPException(
            status_code=status.HTTP_500_INTERNAL_SERVER_ERROR,
            detail="Failed to generate prediction.",
        )
