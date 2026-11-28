# Changelog

All notable changes to the StreamSphere platform will be documented in this file.

The format is based on [Keep a Changelog](https://keepachangelog.com/en/1.0.0/),
and this project adheres to [Semantic Versioning](https://semver.org/spec/v2.0.0.html).

## [1.0.0] - 2026-11-28

### Added
- **Assessment 01 (Frontend)**: Next.js 14 App Router OTT interface with hero banner, browse rows, live search, categories, playlist modal, and custom HTML5 video player.
- **Assessment 02 (Backend APIs)**: Comprehensive REST APIs in Node.js/Express with input validation, correlation IDs, consistent error envelopes, and pagination.
- **Assessment 03 (Media Database)**: PostgreSQL production DDL with 15 core entities, triggers, foreign keys, cascade rules, and compound indexes.
- **Assessment 04 (Streaming Security)**: Short-lived HMAC-SHA256 signed playback tokens, RBAC middleware covering 5 distinct user roles, and subscription tier enforcement.
- **Assessment 05 (Python Media Processing)**: FastAPI microservice with container validation, ffprobe metadata extraction, thumbnail generation, and multi-bitrate HLS profile orchestration.
- **Assessment 06 (Recommendations & Analytics)**: Personalized ranking engine combining watch completion percentage, recency decay, and genre affinity, with cold-start fallback.
- **Assessment 07 (Playback Session Engine)**: Real-time heartbeat progress synchronization, concurrent stream enforcement (HTTP 429), and session timeout cleanup.
- **Assessment 08 (Media Integrations)**: Presigned storage upload URLs, CDN URL signer with expiry checks, mock Stripe sandbox webhook with HMAC verification, and email notifier.
- **Assessment 09 (Docker Infrastructure)**: Multi-container `docker-compose.yml` with healthchecks, persistent volumes, and Alpine base images.
- **Assessment 10 (Git Media Workflow)**: Monorepo setup, semantic versioning, schema migration scripts, and protected branch definitions.
- **Assessment 11 (Streaming CI/CD)**: GitHub Actions workflow testing backend, Python service, frontend build, and Docker configuration.
- **Assessment 12 (Streaming Testing)**: 31 automated Jest unit/integration tests and 9 Pytest tests verifying failure paths and edge cases.
- **Assessment 13 (API Documentation)**: OpenAPI 3.0 specification (`/api-docs`), interactive Swagger UI, and Postman collection.
- **Assessment 14 (Streaming Deployment)**: NGINX reverse proxy configuration with HLS caching headers, rate limiting, and automated database backup/restore scripts.
- **Assessment 15 (Incident Simulations)**: 5 automated runbook scripts covering transcoding failures, mid-playback drops, entitlement mismatches, latency spikes, and storage outages.
- **Capstone Challenge**: Real-time server-side subscription validation during playback heartbeat that instantly terminates unauthorized or expired streams.
