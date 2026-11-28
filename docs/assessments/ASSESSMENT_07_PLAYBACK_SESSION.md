# Assessment 07: Playback Session Engine & Concurrency Limits

## 1. Overview
The playback session engine manages the real-time lifecycle of video playback, enforcing plan-based screen limits and heartbeat synchronization.

## 2. Concurrency Enforcement
Each subscription tier permits a defined number of concurrent screens:
- **Basic SD**: 1 concurrent stream
- **Standard HD**: 2 concurrent streams
- **Premium 4K**: 4 concurrent streams

When a user attempts to open a stream exceeding their plan allowance, the server rejects the request with HTTP **429 Too Many Requests**:
```json
{
  "success": false,
  "error": {
    "code": "CONCURRENT_LIMIT_EXCEEDED",
    "message": "Concurrent stream limit exceeded. Your plan allows 2 concurrent stream(s)."
  }
}
```

## 3. Dynamic Heartbeat & Mid-Stream Revocation (Capstone)
Clients issue a heartbeat every 15-30 seconds with their signed playback token and current timestamp.
During each heartbeat:
1. The server validates the cryptographic signature and token TTL.
2. The server queries the database for the user's current subscription status.
3. If the subscription has lapsed, been canceled, or been refunded, the server immediately sets `session.status = REVOKED` and responds with HTTP 403 `PLAYBACK_TERMINATED`.
4. The client video player halts immediately and prompts the user to renew.
