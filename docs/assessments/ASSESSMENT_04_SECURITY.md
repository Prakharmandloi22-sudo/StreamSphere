# Assessment 04: Streaming Security & Entitlements

## 1. Overview
StreamSphere implements multi-layered security across authentication, authorization, token signing, and content protection.

## 2. Key Security Mechanisms
- **Cryptographic Playback Tokens**:
  - Generated using HMAC-SHA256 with a 256-bit server secret key.
  - Encodes `sessionId:userId:mediaItemId:deviceId:maxResolution:expiresAt`.
  - Enforces a 300-second (5 minute) Time-To-Live (TTL).
  - Validated by both the core backend and CDN edge endpoints.
- **Role-Based Access Control (RBAC)**:
  - Role hierarchy enforced via `requireRole` middleware.
  - `CONTENT_EDITOR`: Can create and update media metadata.
  - `MEDIA_OPS`: Can inspect transcoding queues and trigger retries.
  - `SUBSCRIPTION_SUPPORT`: Can view customer billing states and manage sessions.
  - `ADMIN`: Unrestricted platform access.
- **Protection Against Token Replay**:
  - Tokens are bound to a specific registered `deviceId` and `sessionId`.
  - Replay attempts with expired or altered tokens are rejected with HTTP 403 `TOKEN_EXPIRED` or `INVALID_TOKEN`.
- **Server-Side Enforcement**:
  - Entitlements are evaluated exclusively on the server; the frontend client cannot bypass restrictions.
