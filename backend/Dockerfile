# ===============================================================================
# Smart Student Performance Predictor - Backend Dockerfile
# ===============================================================================
# TEACHING CONCEPT: Docker Containerization for Python FastAPI
# -------------------------------------------------------------------------------
# 1. Base Image: `python:3.12-slim` provides a lightweight Linux distribution.
# 2. Dependency Layer Caching: Copy `requirements.txt` and run `pip install` first.
#    This prevents re-downloading PyPI packages every time source code changes.
# 3. Dynamic Port Binding: Render injects `$PORT` dynamically at runtime.
#    Uvicorn binds to `0.0.0.0` and uses shell execution form `sh -c` to expand `$PORT`.

FROM python:3.12-slim

WORKDIR /app

# Prevent Python from writing .pyc files and buffer outputs
ENV PYTHONDONTWRITEBYTECODE=1
ENV PYTHONUNBUFFERED=1

# Install system build dependencies if necessary
RUN apt-get update && apt-get install -y --no-install-recommends \
    build-essential \
    && rm -rf /var/lib/apt/lists/*

# Copy requirements file first for caching
COPY requirements.txt ./

RUN pip install --no-cache-dir -r requirements.txt

# Copy application source code and trained ML artifacts
COPY . ./

# Default port fallback (overridden by Render $PORT)
ENV PORT=8000

EXPOSE ${PORT}

# Shell form CMD ensures $PORT environment variable expansion works dynamically
CMD sh -c "uvicorn app.main:app --host 0.0.0.0 --port ${PORT}"
