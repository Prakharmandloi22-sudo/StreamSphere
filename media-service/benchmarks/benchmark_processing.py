import time
import sys
import os

# Ensure media-service root is in sys.path
sys.path.insert(0, os.path.abspath(os.path.join(os.path.dirname(__file__), '..')))

from app.services.media_processor import media_processor
from app.services.recommendation_engine import recommendation_engine

def run_benchmark():
    iterations = 100
    print(f"===========================================================")
    print(f"  StreamSphere Media Processing Performance Benchmark")
    print(f"  Iterations: {iterations}")
    print(f"===========================================================")

    # 1. Benchmark File Validation
    start = time.perf_counter()
    for _ in range(iterations):
        media_processor.validate_file("sample.mp4", "sample.mp4", 1024 * 1024 * 500)
    validation_dur = (time.perf_counter() - start) * 1000 / iterations
    print(f"  [1] File Validation:          {validation_dur:.3f} ms / op")

    # 2. Benchmark Metadata Extraction
    start = time.perf_counter()
    for _ in range(iterations):
        media_processor.extract_metadata("sample.mp4")
    metadata_dur = (time.perf_counter() - start) * 1000 / iterations
    print(f"  [2] Metadata Extraction:      {metadata_dur:.3f} ms / op")

    # 3. Benchmark Thumbnail Generation
    start = time.perf_counter()
    for _ in range(iterations):
        media_processor.generate_thumbnails("sample.mp4", [0.0, 30.0, 60.0, 90.0], 640, 360)
    thumb_dur = (time.perf_counter() - start) * 1000 / iterations
    print(f"  [3] Thumbnail Plan (4x):      {thumb_dur:.3f} ms / op")

    # 4. Benchmark Recommendations (Active User with History)
    from app.schemas.media_schemas import WatchHistoryItem
    history = [
        WatchHistoryItem(
            media_id="med-interstellar-odyssey",
            title="Interstellar Odyssey",
            genres=["Sci-Fi", "Adventure"],
            completion_percentage=85.0,
            last_watched_hours_ago=2.0
        )
    ]
    start = time.perf_counter()
    for _ in range(iterations):
        recommendation_engine.get_recommendations("usr-viewer-01", history, ["Sci-Fi"], 5)
    rec_dur = (time.perf_counter() - start) * 1000 / iterations
    print(f"  [4] Recommendation Ranking:   {rec_dur:.3f} ms / op")

    print(f"===========================================================")
    print(f"  Benchmark Completed Successfully")
    print(f"===========================================================")

if __name__ == "__main__":
    run_benchmark()
