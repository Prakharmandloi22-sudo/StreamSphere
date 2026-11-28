import pytest
from fastapi.testclient import TestClient
from app.main import app

client = TestClient(app)

def test_health():
    res = client.get("/health")
    assert res.status_code == 200
    assert res.json()["status"] == "healthy"

def test_file_validation_success():
    res = client.post("/api/v1/media/validate", json={
        "file_path": "sample_video.mp4",
        "original_filename": "master_4k.mp4",
        "file_size_bytes": 104857600
    })
    assert res.status_code == 200
    data = res.json()
    assert data["valid"] is True
    assert data["mime_type"] == "video/mp4"

def test_file_validation_invalid_extension():
    res = client.post("/api/v1/media/validate", json={
        "file_path": "malicious.exe",
        "original_filename": "trojan.exe",
        "file_size_bytes": 50000
    })
    assert res.status_code == 200
    data = res.json()
    assert data["valid"] is False
    assert "Unsupported file format" in data["error"]

def test_metadata_extraction():
    res = client.post("/api/v1/media/metadata", json={
        "file_path": "/storage/raw/interstellar.mp4"
    })
    assert res.status_code == 200
    data = res.json()
    assert data["duration_seconds"] > 0
    assert data["video_codec"] == "h264"
    assert data["width"] >= 1920

def test_thumbnail_generation():
    res = client.post("/api/v1/media/thumbnails", json={
        "file_path": "/storage/raw/interstellar.mp4",
        "timestamps_seconds": [0.0, 120.0, 300.0],
        "width": 640,
        "height": 360
    })
    assert res.status_code == 200
    data = res.json()
    assert data["total_generated"] == 3
    assert len(data["thumbnails"]) == 3

def test_transcoding_job_process():
    res = client.post("/api/v1/jobs/process", json={
        "job_id": "job-test-01",
        "asset_id": "ast-test-01",
        "storage_path": "/storage/raw/movie.mp4",
        "qualities": ["480p", "720p", "1080p"]
    })
    assert res.status_code == 200
    data = res.json()
    assert data["status"] == "COMPLETED"
    assert data["progress_percent"] == 100
    assert len(data["renditions"]) == 3
    assert "master.m3u8" in data["master_playlist_url"]

def test_recommendations_cold_start():
    # New user with no watch history
    res = client.post("/api/v1/recommendations", json={
        "user_id": "new-viewer-456",
        "watch_history": [],
        "preferred_genres": []
    })
    assert res.status_code == 200
    data = res.json()
    assert data["is_cold_start"] is True
    assert len(data["recommendations"]) > 0
    assert "Cold-Start Fallback" in data["recommendations"][0]["reason"]

def test_recommendations_personalized():
    # User who watched Sci-Fi
    res = client.post("/api/v1/recommendations", json={
        "user_id": "sci-fi-fan-789",
        "watch_history": [
            {
                "media_id": "med-interstellar-odyssey",
                "title": "Interstellar Odyssey",
                "genres": ["Sci-Fi", "Adventure"],
                "completion_percentage": 95.0,
                "last_watched_hours_ago": 1.5
            }
        ],
        "preferred_genres": ["Sci-Fi"]
    })
    assert res.status_code == 200
    data = res.json()
    assert data["is_cold_start"] is False
    assert len(data["recommendations"]) > 0
    # Top recommended items should include Sci-Fi
    assert any("Sci-Fi" in item["genres"] for item in data["recommendations"])

def test_viewing_analytics():
    res = client.get("/api/v1/analytics/viewing/med-interstellar-odyssey")
    assert res.status_code == 200
    data = res.json()
    assert data["total_sessions"] > 0
    assert data["avg_completion_rate"] > 0
    assert len(data["drop_off_curve"]) > 0
