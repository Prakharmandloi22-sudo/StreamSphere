# StreamSphere Architecture & System Design Specification

## 1. Domain Decomposition & Service Boundaries

StreamSphere adheres to modular domain-driven boundaries:
1. **Frontend Service (`frontend/`)**: Next.js 14 App Router, TypeScript, Tailwind CSS. Responsible for presentation, client-side caching, player event loop, and authenticated routing.
2. **Core Business API (`backend/`)**: Node.js, Express, TypeScript, Prisma/PostgreSQL, Redis. Authoritative owner of:
   - User identities and role-based access control (RBAC).
   - Subscription plans and billing state transitions.
   - Media catalog and metadata registry.
   - Playback session state machine, cryptographic token signing, and concurrent screen limits.
3. **Media & Analytics Engine (`media-service/`)**: Python 3.11, FastAPI, Pydantic, FFmpeg. Bounded responsibility:
   - Video container integrity inspection and magic number verification.
   - Codec, bitrate, and duration metadata extraction.
   - Thumbnail generation and multi-bitrate HLS profile generation.
   - Personalized recommendation ranking and retention analytics.

---

## 2. PostgreSQL Schema & Data Ownership

```mermaid
erDiagram
    users ||--o{ refresh_tokens : has
    users ||--o{ subscriptions : maintains
    users ||--o{ devices : registers
    users ||--o{ playback_sessions : originates
    users ||--o{ viewing_progress : records
    users ||--o{ playlists : owns
    users ||--o{ audit_logs : triggers

    subscription_plans ||--o{ subscriptions : defines

    media_items ||--o{ media_assets : owns
    media_items ||--o{ media_renditions : contains
    media_items ||--o{ thumbnails : has
    media_items ||--o{ playback_sessions : target_of
    media_items ||--o{ viewing_progress : progress_for
    media_items ||--o{ playlist_items : included_in
    media_items ||--o{ processing_jobs : processed_by

    playlists ||--o{ playlist_items : contains
    media_assets ||--o{ media_renditions : transcoded_into
    media_assets ||--o{ processing_jobs : job_target
```

---

## 3. Cryptographic Playback Authorization & Heartbeat Sequence

```mermaid
sequenceDiagram
    autonumber
    actor User as Client Browser / TV
    participant API as Express Core API
    participant DB as PostgreSQL
    participant Worker as Python Media Service
    participant CDN as CDN / Storage

    User->>API: POST /api/v1/playback/authorize (mediaItemId, deviceId)
    API->>DB: Query User Subscription & Status
    alt Expired or Ineligible Plan
        API-->>User: 403 Forbidden (SUBSCRIPTION_EXPIRED / UPGRADE_REQUIRED)
    else Exceeds Plan Concurrency Limit
        API-->>User: 429 Too Many Requests (CONCURRENT_LIMIT_EXCEEDED)
    else Entitled
        API->>API: Generate HMAC-SHA256 Token (TTL: 300s)
        API->>DB: Create Active PlaybackSession
        API-->>User: 200 OK (signedToken, master.m3u8 streamUrl, resumePosition)
    end

    User->>CDN: GET /cdn/stream/:id/master.m3u8?token=...
    CDN->>CDN: Verify HMAC signature and TTL
    CDN-->>User: Return HLS Video Segments

    loop Every 15-30 Seconds Heartbeat
        User->>API: POST /api/v1/playback/heartbeat (token, position, duration)
        API->>DB: Check if subscription was canceled / expired in real-time
        alt Subscription Revoked Mid-Playback (Capstone)
            API->>DB: Set PlaybackSession.status = REVOKED
            API-->>User: 403 Forbidden (PLAYBACK_TERMINATED)
            User->>User: Halt video playback & display cutoff modal
        else Subscription Active
            API->>DB: Save ViewingProgress & Extend Session TTL
            API-->>User: 200 OK (canContinue: true)
        end
    end
```

---

## 4. Concurrency Control and Data Integrity
- **Optimistic Concurrency & Transactions**: Database transactions (`prisma.$transaction`) are utilized for subscription state updates, plan switching, and session creation.
- **Idempotency**: Processing jobs and payment webhooks require an idempotency key (`idempotency_key` column with unique index) preventing duplicate processing.
- **Audit Trails**: Security actions (`PLAYBACK_AUTHORIZED`, `SUBSCRIPTION_UPGRADED`, `SESSION_REVOKED`) are recorded in immutable `audit_logs` records.
