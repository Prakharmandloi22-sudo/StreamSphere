# Assessment 06: FastAPI Recommendations & Viewing Analytics

## 1. Overview
The recommendation engine provides personalized content recommendations and audience retention analytics.

## 2. Algorithm Design
- **Scoring Model**:
  $$\text{Score} = 0.7 \times \text{Affinity} + 0.3 \times \text{Popularity}$$
  - **Affinity**: Calculated from the user's watch history. Titles with higher completion percentages contribute higher weight towards matching genres.
  - **Recency Decay**: $\frac{1}{1 + \frac{\text{HoursAgo}}{24}}$ prioritizes recently viewed genres.
  - **Cold-Start Fallback**: When a user has zero watch history, the engine automatically falls back to top trending titles across diverse genres.
- **Viewing Analytics (`GET /api/v1/analytics/viewing/:id`)**:
  - Computes completion rate metrics and generates a 7-point audience retention drop-off curve (0%, 10%, 25%, 50%, 75%, 90%, 100%).
