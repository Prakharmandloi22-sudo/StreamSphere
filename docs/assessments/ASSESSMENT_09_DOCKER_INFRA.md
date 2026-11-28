# Assessment 09: Docker Media Infrastructure

## 1. Overview
The platform is fully containerized across 6 services:
- `frontend`: Next.js production build (Node 20 Alpine).
- `backend`: Express REST API (Node 20 Alpine).
- `media-service`: Python 3.11 with FFmpeg and healthchecks.
- `postgres`: PostgreSQL 15 Alpine with persistent volume and schema initialization.
- `redis`: Redis 7 Alpine cache and session store.
- `nginx`: Alpine reverse proxy with HLS caching policies.

## 2. Docker Compose
Launch the complete stack with:
```bash
docker compose up -d
```
All services incorporate healthchecks and restart policies.
