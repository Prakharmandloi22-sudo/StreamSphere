from typing import List, Dict, Any
from ..schemas.media_schemas import (
    WatchHistoryItem,
    RecommendationResponse,
    RecommendedMediaItem,
    AnalyticsSummaryResponse,
    DropOffPoint
)

# Reference Catalog for Recommendation Calculations
CATALOG_ITEMS = [
    {
        "id": "med-interstellar-odyssey",
        "title": "Interstellar Odyssey",
        "slug": "interstellar-odyssey",
        "genres": ["Sci-Fi", "Adventure", "Drama"],
        "popularity_score": 98.5
    },
    {
        "id": "med-neon-pulse",
        "title": "Neon Pulse: Neo-Tokyo 2099",
        "slug": "neon-pulse-neo-tokyo",
        "genres": ["Action", "Cyberpunk", "Thriller"],
        "popularity_score": 94.2
    },
    {
        "id": "med-free-nature-wonders",
        "title": "Planet Frontiers: Ocean Depths",
        "slug": "planet-frontiers-ocean-depths",
        "genres": ["Documentary", "Nature"],
        "popularity_score": 88.0
    },
    {
        "id": "med-series-quantum-heist",
        "title": "Quantum Heist",
        "slug": "quantum-heist",
        "genres": ["Mystery", "Sci-Fi", "Crime"],
        "popularity_score": 96.0
    },
    {
        "id": "med-solar-flare",
        "title": "Solar Flare Chronicles",
        "slug": "solar-flare-chronicles",
        "genres": ["Sci-Fi", "Documentary"],
        "popularity_score": 85.5
    },
    {
        "id": "med-coastal-wildlife",
        "title": "Coastal Predators",
        "slug": "coastal-predators",
        "genres": ["Documentary", "Action"],
        "popularity_score": 82.0
    }
]

class RecommendationEngine:
    def get_recommendations(
        self,
        user_id: str,
        watch_history: List[WatchHistoryItem],
        preferred_genres: List[str],
        limit: int = 10
    ) -> RecommendationResponse:
        """
        Assessment 06: Personalized content ranking & safe cold-start fallback.
        - Cold-start: if watch history is empty, falls back to top trending & popular titles.
        - Active user: calculates genre affinity and completion rate weights.
        """
        is_cold_start = len(watch_history) == 0

        if is_cold_start:
            # Safe Fallback: Rank by highest platform popularity
            sorted_items = sorted(CATALOG_ITEMS, key=lambda x: x["popularity_score"], reverse=True)
            results = [
                RecommendedMediaItem(
                    id=item["id"],
                    title=item["title"],
                    slug=item["slug"],
                    genres=item["genres"],
                    relevance_score=item["popularity_score"] / 100.0,
                    reason="Top trending on StreamSphere (Cold-Start Fallback)"
                )
                for item in sorted_items[:limit]
            ]
            return RecommendationResponse(
                user_id=user_id,
                is_cold_start=True,
                recommendations=results
            )

        # Active user: compute genre affinity profile from watch history
        genre_weights: Dict[str, float] = {}
        watched_ids = set()

        for item in watch_history:
            watched_ids.add(item.media_id)
            # Higher completion percentage yields higher affinity weight
            completion_factor = max(0.2, item.completion_percentage / 100.0)
            recency_decay = 1.0 / (1.0 + item.last_watched_hours_ago / 24.0)
            weight = completion_factor * recency_decay

            for g in item.genres:
                genre_weights[g] = genre_weights.get(g, 0.0) + weight

        # Add explicit user preferred genres bonus
        for pref in preferred_genres:
            genre_weights[pref] = genre_weights.get(pref, 0.0) + 0.5

        scored_candidates = []
        for candidate in CATALOG_ITEMS:
            # Skip already finished media
            if candidate["id"] in watched_ids:
                continue

            affinity_score = 0.0
            matched_genres = []
            for g in candidate["genres"]:
                if g in genre_weights:
                    affinity_score += genre_weights[g]
                    matched_genres.append(g)

            # Combined score: 70% personalized affinity + 30% baseline popularity
            normalized_popularity = candidate["popularity_score"] / 100.0
            final_score = round(affinity_score * 0.7 + normalized_popularity * 0.3, 3)

            reason = (
                f"Because you enjoyed {', '.join(matched_genres)}"
                if matched_genres
                else "Recommended based on your viewing habits"
            )

            scored_candidates.append(RecommendedMediaItem(
                id=candidate["id"],
                title=candidate["title"],
                slug=candidate["slug"],
                genres=candidate["genres"],
                relevance_score=final_score,
                reason=reason
            ))

        scored_candidates.sort(key=lambda x: x.relevance_score, reverse=True)
        return RecommendationResponse(
            user_id=user_id,
            is_cold_start=False,
            recommendations=scored_candidates[:limit]
        )

    def calculate_viewing_analytics(self, media_id: str) -> AnalyticsSummaryResponse:
        """
        Assessment 06: Calculates viewing drop-off curve and retention metrics.
        """
        # Synthetic analytics curves based on real OTT viewing behavior
        drop_offs = [
            DropOffPoint(percentage_interval=0, retention_rate=1.0),
            DropOffPoint(percentage_interval=10, retention_rate=0.92),
            DropOffPoint(percentage_interval=25, retention_rate=0.86),
            DropOffPoint(percentage_interval=50, retention_rate=0.79),
            DropOffPoint(percentage_interval=75, retention_rate=0.73),
            DropOffPoint(percentage_interval=90, retention_rate=0.68),
            DropOffPoint(percentage_interval=100, retention_rate=0.64)
        ]

        return AnalyticsSummaryResponse(
            media_id=media_id,
            total_sessions=14850,
            avg_completion_rate=74.6,
            drop_off_curve=drop_offs
        )

recommendation_engine = RecommendationEngine()
