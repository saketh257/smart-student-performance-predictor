# ===============================================================================
# Smart Student Performance Predictor - Multi-Stage Frontend Dockerfile
# ===============================================================================
# TEACHING CONCEPT: Multi-Stage Docker Build
# -------------------------------------------------------------------------------
# Stage 1 (Builder): Uses Node.js to install dependencies and run `vite build`.
# Stage 2 (Production Server): Uses a lightweight Nginx Alpine image (~25MB) to serve
# static HTML/JS/CSS assets. Node.js is discarded, keeping the final container tiny & secure.

# --- Stage 1: Build environment ---
FROM node:20-alpine AS builder

WORKDIR /app

# Copy package descriptors first to leverage Docker layer caching
COPY package*.json ./

RUN npm ci

# Copy application source code
COPY . .

# Accept VITE_API_URL during build phase (defaults to relative or env)
ARG VITE_API_URL
ENV VITE_API_URL=${VITE_API_URL}

RUN npm run build

# --- Stage 2: Production Nginx Server ---
FROM nginx:alpine

# Copy custom Nginx configuration for SPA routing
COPY nginx.conf /etc/nginx/conf.d/default.conf

# Copy compiled static assets from builder stage
COPY --from=builder /app/dist /usr/share/nginx/html

EXPOSE 80

CMD ["nginx", "-g", "daemon off;"]
