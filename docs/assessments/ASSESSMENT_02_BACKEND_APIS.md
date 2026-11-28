# Assessment 02: Streaming Backend REST APIs

## 1. Overview
The core backend is implemented using **Node.js**, **Express.js**, and **TypeScript**, following a modular layered service architecture (`controllers/`, `services/`, `middleware/`, `routes/`, `utils/`).

## 2. API Endpoints
- **Authentication**:
  - `POST /api/v1/auth/register`: User registration with bcrypt password hashing.
  - `POST /api/v1/auth/login`: Login issuing short-lived JWT access token & rotating refresh token.
  - `POST /api/v1/auth/refresh`: Token refresh with automatic token rotation.
  - `POST /api/v1/auth/logout`: Revokes refresh token in database.
  - `GET /api/v1/auth/me`: Authenticated user profile and subscription entitlements.
- **Catalog & Metadata**:
  - `GET /api/v1/catalog`: Paginated content catalog with filtering by type, tier, genre, and search keywords.
  - `GET /api/v1/catalog/featured`: Returns curated rows for the home view.
  - `GET /api/v1/catalog/:idOrSlug`: Returns media metadata, renditions, and thumbnails.
  - `POST /api/v1/catalog`: Admin/Editor endpoint to publish new media.
  - `PUT /api/v1/catalog/:id`: Update existing media item.
  - `DELETE /api/v1/catalog/:id`: Delete media item and cascade renditions.
- **Playback & Entitlements**:
  - `POST /api/v1/playback/authorize`: Evaluates user subscription against content tier and plan concurrency limits, returning a cryptographically signed playback token.
  - `POST /api/v1/playback/heartbeat`: Periodic progress sync and mid-stream entitlement check.
  - `POST /api/v1/playback/terminate`: Explicit session teardown.
- **Subscriptions & Billing**:
  - `GET /api/v1/subscriptions/plans`: List active subscription tiers (`basic`, `standard`, `premium`).
  - `GET /api/v1/subscriptions/my-subscription`: User's current plan and billing dates.
  - `POST /api/v1/subscriptions/upgrade`: Instant plan upgrade with audit logging.
  - `POST /api/v1/subscriptions/cancel`: Marks subscription for cancellation at period end.
  - `POST /api/v1/subscriptions/webhook`: Sandbox webhook endpoint verifying HMAC signatures.

## 3. Response Standard & Error Handling
All responses follow a consistent envelope:
```json
{
  "success": true,
  "data": { ... },
  "meta": {
    "timestamp": "2026-11-28T21:52:00.000Z",
    "requestId": "uuid-v4-correlation-id"
  }
}
```
Stack traces and internal details are stripped in production environments.
