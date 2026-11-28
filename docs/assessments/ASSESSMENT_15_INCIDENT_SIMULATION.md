# Assessment 15: Streaming Incident Simulations & Runbooks

## 1. Overview
Assessment 15 demonstrates 5 automated incident simulations and diagnostic recovery runbooks executed via:
```bash
npm --prefix backend run sim
```

## 2. Incident Scenarios & Demonstrated Results
1. **Failed Transcoding Job Recovery**:
   - *Failure*: Worker fails due to corrupted video frame (`FFmpeg segmentation fault`).
   - *Recovery*: Incident runbook isolates the job and issues an idempotent worker retry, incrementing the attempt count to 2/3.
2. **Playback Interruption & Session Resumption**:
   - *Failure*: Client experiences network disconnection for 45 seconds.
   - *Recovery*: Client reconnects and requests resume; server returns previous position (`145s`) for seamless continuation.
3. **Entitlement Mismatch & Mid-Stream Cutoff (Capstone)**:
   - *Failure*: Subscription expires mid-playback while user is streaming.
   - *Recovery*: Periodic heartbeat detects the status change, revokes the token, and returns `canContinue: false`, causing the client player to immediately halt.
4. **High CDN/API Latency Spike**:
   - *Failure*: Network latency spikes to 3100ms (> 2000ms SLA).
   - *Recovery*: Client-side circuit breaker switches from 1080p to 480p rendition to prevent buffer exhaustion.
5. **Media Storage Outage & Failover**:
   - *Failure*: Primary storage bucket returns HTTP 503.
   - *Recovery*: Edge proxy routes traffic to hot standby secondary replica without client downtime.
