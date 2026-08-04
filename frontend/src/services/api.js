/**
 * ===============================================================================
 * Smart Student Performance Predictor - API Service Layer
 * ===============================================================================
 *
 * TEACHING CONCEPT: API Abstraction & Axios Client
 * -------------------------------------------------------------------------------
 * Avoid scattering raw `fetch` or hardcoded URL strings inside React UI components.
 * 1. Base URL is configurable via environment variable (`VITE_API_URL`).
 * 2. Requests are centralized through a configured Axios instance.
 * 3. Network and HTTP errors (422 bounds error, 500 server crash) are caught and
 *    transformed into clean, user-friendly messages.
 */

import axios from 'axios';

// Get API base URL from Vite environment variables or fallback to local backend
const API_BASE_URL = import.meta.env.VITE_API_URL || 'http://localhost:8000';

const apiClient = axios.create({
  baseURL: API_BASE_URL,
  headers: {
    'Content-Type': 'application/json',
  },
  timeout: 10000, // 10 seconds timeout
});

/**
 * Checks server health status and ML model availability.
 */
export const checkHealth = async () => {
  try {
    const response = await apiClient.get('/health');
    return response.data;
  } catch (error) {
    console.error('[API Health Error]', error);
    return {
      status: 'offline',
      model_loaded: false,
      error: 'Backend API is currently unreachable.'
    };
  }
};

/**
 * Fetches trained machine learning model metrics and feature importance.
 */
export const getModelInfo = async () => {
  try {
    const response = await apiClient.get('/api/model-info');
    return response.data;
  } catch (error) {
    console.error('[API Model Info Error]', error);
    throw new Error(
      error.response?.data?.detail || 'Failed to load machine learning model metadata.'
    );
  }
};

/**
 * Sends validated student features to FastAPI backend and returns prediction JSON.
 */
export const predictPerformance = async (studentPayload) => {
  try {
    const response = await apiClient.post('/api/predict', studentPayload);
    return response.data;
  } catch (error) {
    console.error('[API Predict Error]', error);
    
    if (error.response) {
      // Server responded with an HTTP status code outside 2xx range
      const detail = error.response.data?.detail;
      if (Array.isArray(detail)) {
        // Pydantic validation error array
        const msg = detail.map(err => `${err.loc[err.loc.length - 1]}: ${err.msg}`).join(', ');
        throw new Error(`Validation Error: ${msg}`);
      }
      throw new Error(detail || 'Failed to generate prediction from backend.');
    } else if (error.request) {
      // Network error / backend down
      throw new Error('Unable to connect to backend server. Please check your connection.');
    } else {
      throw new Error('An unexpected error occurred while sending prediction request.');
    }
  }
};
