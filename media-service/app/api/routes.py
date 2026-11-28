from fastapi import APIRouter, HTTPException, Query
from ..schemas.media_schemas import (
    MediaValidationRequest,
    MediaValidationResponse,
    MetadataExtractionRequest,
    MetadataExtractionResponse,
    ThumbnailGenerationRequest,
    ThumbnailGenerationResponse,
    JobProcessRequest,
    JobProcessResponse,
    RecommendationRequest,
    RecommendationResponse,
    AnalyticsSummaryResponse
)
from ..services.media_processor import media_processor
from ..services.recommendation_engine import recommendation_engine

router = APIRouter()

# -------------------------------------------------------------
# Assessment 05: Media Processing Endpoints
# -------------------------------------------------------------

@router.post("/media/validate", response_model=MediaValidationResponse)
def validate_media_file(payload: MediaValidationRequest):
    return media_processor.validate_file(
        file_path=payload.file_path,
        original_filename=payload.original_filename,
        file_size_bytes=payload.file_size_bytes
    )

@router.post("/media/metadata", response_model=MetadataExtractionResponse)
def extract_metadata(payload: MetadataExtractionRequest):
    return media_processor.extract_metadata(payload.file_path)

@router.post("/media/thumbnails", response_model=ThumbnailGenerationResponse)
def generate_thumbnails(payload: ThumbnailGenerationRequest):
    return media_processor.generate_thumbnails(
        file_path=payload.file_path,
        timestamps=payload.timestamps_seconds,
        width=payload.width,
        height=payload.height
    )

@router.post("/jobs/process", response_model=JobProcessResponse)
def process_media_job(payload: JobProcessRequest):
    return media_processor.process_transcoding_job(
        job_id=payload.job_id,
        asset_id=payload.asset_id,
        storage_path=payload.storage_path,
        qualities=payload.qualities
    )

# -------------------------------------------------------------
# Assessment 06: Recommendations & Analytics Endpoints
# -------------------------------------------------------------

@router.post("/recommendations", response_model=RecommendationResponse)
def get_recommendations(payload: RecommendationRequest):
    return recommendation_engine.get_recommendations(
        user_id=payload.user_id,
        watch_history=payload.watch_history,
        preferred_genres=payload.preferred_genres,
        limit=payload.limit
    )

@router.get("/analytics/viewing/{media_id}", response_model=AnalyticsSummaryResponse)
def get_viewing_analytics(media_id: str):
    return recommendation_engine.calculate_viewing_analytics(media_id)
