# ==========================================
# Stage 1: Build the React Frontend
# ==========================================
FROM node:22-alpine AS frontend-builder

# Set working directory for frontend
WORKDIR /app/frontend

# Copy package files first to cache dependencies
COPY frontend/package.json frontend/package-lock.json* ./
RUN npm install

# Copy the rest of the frontend code
COPY frontend/ ./

# Build the React app (outputs static files to /app/frontend/dist)
RUN npm run build


# ==========================================
# Stage 2: Setup Flask Backend & Serve
# ==========================================
FROM python:3.11-slim

# Set working directory for the final container
WORKDIR /app

# Copy backend requirements and install them
# We also install gunicorn, which is a production-grade WSGI server for Flask
COPY backend/requirements.txt ./
RUN pip install --no-cache-dir -r requirements.txt gunicorn

# Copy the backend Python code
COPY backend/ ./backend/

# Copy the built React app from Stage 1 into a 'dist' folder in the final image
COPY --from=frontend-builder /app/frontend/dist ./dist

# Expose the port the app will run on
EXPOSE 5000

# Set the command to run the application using Gunicorn
# This tells Gunicorn to look inside the backend folder for 'app.py' and run the 'app' variable
CMD ["gunicorn", "--bind", "0.0.0.0:5000", "--chdir", "./backend", "app:app"]