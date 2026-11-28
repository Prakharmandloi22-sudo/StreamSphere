# Assessment 12: Streaming Edge Cases & Failure Path Testing

## 1. Overview
Assessment 12 verifies 7 critical streaming edge cases and failure paths via automated tests (`backend/tests/assessment12_edge_cases.test.ts`):
1. **Expired Subscription**: Verified that users with expired subscriptions are rejected with HTTP 403 `SUBSCRIPTION_EXPIRED`.
2. **Token Replay / Expired TTL**: Verified that tokens past their 300s TTL are rejected with HTTP 403 `TOKEN_EXPIRED`.
3. **Concurrent Screen Limit**: Verified that attempting to open streams exceeding plan limits returns HTTP 429 `CONCURRENT_LIMIT_EXCEEDED`.
4. **Duplicate Job Idempotency**: Verified that duplicate processing jobs with identical idempotency keys return the existing job without re-queuing duplicate work.
5. **Progress Sync Precision**: Verified that viewing progress records accurate timestamps and automatically marks completed when progress exceeds 90%.
6. **Role Permission Boundaries**: Verified that viewer accounts cannot access administrative metrics or mutate catalog items (HTTP 403 `FORBIDDEN`).
7. **Mid-Playback Revocation**: Verified instant stream termination during heartbeat if subscription is invalidated.

All 31 tests pass cleanly.
