from pydantic import BaseModel, Field
from typing import List, Optional, Dict, Any

class MediaValidationRequest(BaseModel):
    file_path: str
    original_filename: str
    expected_mime_type: Optional[str] = None
    file_size_bytes: int

class MediaValidationResponse(BaseModel):
    valid: bool
    mime_type: str
    container_format: str
    magic_bytes_verified: bool
    error: Optional[str] = None

class MetadataExtractionRequest(BaseModel):
    file_path: str
    checksum_sha256: Optional[str] = None

class StreamTrackInfo(BaseModel):
    codec: str
    channels: Optional[int] = None
    sample_rate: Optional[int] = None
    width: Optional[int] = None
    height: Optional[int] = None
    fps: Optional[float] = None
    bitrate_kbps: Optional[int] = None

class MetadataExtractionResponse(BaseModel):
    duration_seconds: float
    width: int
    height: int
    aspect_ratio: str
    video_codec: str
    audio_codec: str
    bitrate_kbps: int
    fps: float
    streams: List[StreamTrackInfo]

class ThumbnailGenerationRequest(BaseModel):
    file_path: str
    timestamps_seconds: List[float] = Field(default_factory=lambda: [0.0, 60.0, 180.0])
    width: int = 640
    height: int = 360

class GeneratedThumbnail(BaseModel):
    timestamp_seconds: float
    width: int
    height: int
    output_path: str
    url: str

class ThumbnailGenerationResponse(BaseModel):
    thumbnails: List[GeneratedThumbnail]
    total_generated: int

class JobProcessRequest(BaseModel):
    job_id: str
    asset_id: str
    storage_path: str
    qualities: List[str] = Field(default_factory=lambda: ["480p", "720p", "1080p"])
    idempotency_key: Optional[str] = None

class RenditionResult(BaseModel):
    quality: str
    resolution: str
    bitrate_kbps: int
    storage_path: str
    hls_manifest_url: str

class JobProcessResponse(BaseModel):
    job_id: str
    asset_id: str
    status: str
    progress_percent: int
    renditions: List[RenditionResult]
    master_playlist_url: str
    error: Optional[str] = None

# Recommendation & Analytics Schemas (Assessment 06)
class WatchHistoryItem(BaseModel):
    media_id: str
    title: str
    genres: List[str]
    completion_percentage: float
    last_watched_hours_ago: float

class RecommendationRequest(BaseModel):
    user_id: str
    watch_history: List[WatchHistoryItem] = Field(default_factory=list)
    preferred_genres: List[str] = Field(default_factory=list)
    limit: int = 10

class RecommendedMediaItem(BaseModel):
    id: str
    title: str
    slug: str
    genres: List[str]
    relevance_score: float
    reason: str

class RecommendationResponse(BaseModel):
    user_id: str
    is_cold_start: bool
    recommendations: List[RecommendedMediaItem]

class AnalyticsViewingEvent(BaseModel):
    user_id: str
    media_id: str
    session_id: str
    timestamp: float
    position_seconds: float
    duration_seconds: float

class DropOffPoint(BaseModel):
    percentage_interval: int
    retention_rate: float

class AnalyticsSummaryResponse(BaseModel):
    media_id: str
    total_sessions: int
    avg_completion_rate: float
    drop_off_curve: List[DropOffPoint]
