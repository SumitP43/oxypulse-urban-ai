import os
import uvicorn
from fastapi import FastAPI
from fastapi.middleware.cors import CORSMiddleware
from app.routers import predict, zones, analytics
from app.model import load_model

app = FastAPI(
    title="Urban Oxygen Deficit Predictor API",
    description="FastAPI service for environmental AI research modeling oxygen stress and air quality.",
    version="1.0.0"
)

# Configure CORS Middleware
# Allows frontend development server (usually http://localhost:5173 or localhost:3000) to communicate
app.add_middleware(
    CORSMiddleware,
    allow_origins=["*"],  # Adjust this in production to match your Vercel deployment URL
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)

# Register routers
app.include_router(predict.router)
app.include_router(zones.router)
app.include_router(analytics.router)

@app.get("/health")
async def health_check():
    """
    Service health check endpoint.
    Checks whether the FastAPI app is running and if the ML model is successfully loaded.
    """
    model = load_model()
    return {
        "status": "ok",
        "model_loaded": model is not None,
        "environment": os.getenv("ENV", "development")
    }

@app.get("/")
async def root():
    """Root redirect endpoint showing metadata."""
    return {
        "app": "Urban Oxygen Deficit Predictor API",
        "version": "1.0.0",
        "docs_url": "/docs",
        "health_url": "/health"
    }

if __name__ == "__main__":
    # Start the server programmatically if run directly
    uvicorn.run("main:app", host="0.0.0.0", port=8000, reload=True)
