# Assessment 03: Media Database Schema & Constraints

## 1. Overview
The database layer is designed for **PostgreSQL 14+** using declarative Prisma schemas (`backend/prisma/schema.prisma`) and production-grade raw DDL migrations (`backend/prisma/schema.sql`).

## 2. Core Entities & Constraints
1. `users`: User identity, hashed passwords, account statuses, and roles (`VIEWER`, `CONTENT_EDITOR`, `MEDIA_OPS`, `SUBSCRIPTION_SUPPORT`, `ADMIN`).
2. `refresh_tokens`: Revocable token store with sha256 hashes and expiry dates.
3. `subscription_plans`: Plan definitions (`basic`, `standard`, `premium`), screen concurrency limits, and max allowed resolutions.
4. `subscriptions`: User subscription state with period bounds and foreign key cascade rules.
5. `media_items`: Master catalog table with unique slugs, content tiers (`FREE`, `BASIC`, `STANDARD`, `PREMIUM`), and status (`DRAFT`, `PUBLISHED`).
6. `media_assets`: Raw uploaded master files with checksums and technical container parameters.
7. `media_renditions`: Multi-bitrate HLS rendition profiles (`360p` through `4K`) with composite unique constraints on `(media_item_id, quality)`.
8. `thumbnails`: Image assets tagged with timestamps, dimensions, and poster/backdrop flags.
9. `processing_jobs`: Transcoding tasks with `idempotency_key` unique constraints and retry attempt counters.
10. `devices`: User device fingerprinting tracking active streaming clients.
11. `playback_sessions`: Authoritative streaming sessions tracking signed tokens, assigned devices, expiration times, and revocation reasons.
12. `viewing_progress`: User watch positions and completion percentages with compound index `(user_id, watched_at DESC)`.
13. `playlists` & `playlist_items`: Custom collections with explicit ordering.
14. `audit_logs`: Append-only audit records for security actions.

## 3. Concurrency & Performance Decisions
- **Triggers**: Database triggers automatically maintain `updated_at` timestamps on row modification.
- **Indexes**: Compound indexes on `(status, content_tier)` and `(user_id, status)` ensure single-digit millisecond query performance.
- **Integrity**: CHECK constraints enforce positive file sizes, valid date bounds (`expires_at > started_at`), and percentage intervals (`0 <= completion_percentage <= 100`).
