from fastapi import FastAPI
from fastapi.middleware.cors import CORSMiddleware
from .api.routes import router as api_router

app = FastAPI(
    title="StreamSphere Python Media Processing & Recommendation Engine",
    version="1.0.0",
    description="Microservice providing Video Metadata Extraction, Multi-Bitrate HLS Transcoding Orchestration, Thumbnail Generation, and Personalized Recommendation Analytics."
)

app.add_middleware(
    CORSMiddleware,
    allow_origins=["*"],
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)

@app.get("/health")
def health_check():
    return {
        "status": "healthy",
        "service": "StreamSphere Python Media & Recommendation Service",
        "version": "1.0.0"
    }

app.include_router(api_router, prefix="/api/v1")
