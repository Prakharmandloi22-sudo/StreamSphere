# StreamSphere: Video Content, Playback Entitlements & Subscription Platform

[![CI Pipeline](https://github.com/streamsphere/streamsphere/actions/workflows/ci.yml/badge.svg)](https://github.com/streamsphere/streamsphere/actions)
![Node Version](https://img.shields.io/badge/Node.js-v20%2B-green)
![Python Version](https://img.shields.io/badge/Python-3.11%2B-blue)
![Database](https://img.shields.io/badge/PostgreSQL-15-blue)
![Architecture](https://img.shields.io/badge/Architecture-Modular%20Microservices-orange)
![License](https://img.shields.io/badge/License-Proprietary-red)

> **Advanced Technical Skills Evaluation Project (Project 14)**  
> Media & Entertainment / OTT Streaming • 15 Hands-On Mandatory Assessments Completed

---

## 1. Executive Summary & Capabilities

StreamSphere is a production-grade Over-The-Top (OTT) video streaming, playback entitlement, and subscription lifecycle platform modeled on modern entertainment architectures like Netflix, HBO Max, and Disney+. 

### Key Highlights
- **Dynamic Playback Entitlements**: Server-side subscription validation ensuring content tiering (`FREE`, `BASIC`, `STANDARD`, `PREMIUM`) is strictly enforced.
- **Capstone Security**: **Instant mid-stream revocation** when a subscription lapses during playback. Cryptographically signed tokens (HMAC-SHA256) prevent playback link replay and unauthorized hotlinking.
- **Concurrent Screen Limits**: Real-time device concurrency enforcement based on plan tier (e.g., Standard = 2 screens, Premium = 4 screens) with HTTP `429 CONCURRENT_LIMIT_EXCEEDED`.
- **Media Pipeline**: Python FastAPI microservice extracting audio/video track metadata, generating preview thumbnails, and orchestrating multi-bitrate HLS renditions (`480p`, `720p`, `1080p`, `4K`).
- **Personalized Recommendations**: Content-based and collaborative filtering based on user watch progress, completion rates, and genre affinities, with automatic fallback for cold-start viewers.
- **Cinematic OTT UI**: Next.js App Router with custom HTML5 video player, adaptive rendition switcher, seekable timeline, resume progress, playlist manager, and user management.

---

## 2. System Architecture

```mermaid
graph TD
    Client["Browser / Smart TV Client (Next.js 14)"] -->|HTTPS / Port 80, 443| Nginx["NGINX Edge Reverse Proxy & Cache"]
    
    Nginx -->|Static UI / SSR| Frontend["Next.js App Router (Port 3000)"]
    Nginx -->|/api/v1 REST| CoreBackend["Node.js / Express Core API (Port 5000)"]
    Nginx -->|HLS Video Segments| CDN["CDN Stream Origin Cache"]
    
    CoreBackend -->|System of Record| Postgres[("PostgreSQL 15 (DB)")]
    CoreBackend -->|Session State & Blacklist| Redis[("Redis 7 Cache / Queue")]
    CoreBackend -->|RPC / Media Jobs| PythonService["FastAPI Media & Analytics Engine (Port 8000)"]
    
    PythonService -->|FFmpeg / Transcoding| MediaStorage[("Shared Media Storage")]
    CDN -->|Stream Delivery| MediaStorage
```

---

## 3. Pre-Seeded Evaluation Accounts & Roles

To test and review the application without setup delay, the system includes 5 pre-configured roles with password `Password123!`:

| Email | Role | Plan / Permissions | Key Test Focus |
|---|---|---|---|
| `viewer@streamsphere.tv` | **Viewer** | Standard HD Plan (Active, 2 Screens) | Playback authorization, watch progress, playlists |
| `expired@streamsphere.tv` | **Viewer** | Expired Standard Plan | **Assessment 04 & 12**: Blocked from premium/standard, allowed free tier |
| `editor@streamsphere.tv` | **Content Editor** | Authoring & Catalog CRUD | Create media, edit metadata, upload assets |
| `mediaops@streamsphere.tv` | **Media Ops Engineer** | Jobs & Worker Monitor | Inspect transcoding jobs, retry failed renders |
| `support@streamsphere.tv` | **Subscription Support**| User Account Access | View customer subscriptions, reset streams |
| `admin@streamsphere.tv` | **System Administrator**| Full Root Access | Complete dashboard, audit logs, billing webhooks |

---

## 4. Quick Start Guide (Local Setup)

### Prerequisites
- Node.js v20+ and `npm`
- Python 3.11+ (with `fastapi`, `uvicorn`, `pydantic`, `httpx`, `pytest`)
- Docker & Docker Compose (optional for containerized run)

### Running Services Standalone Locally

#### 1. Core Backend (Node.js/Express)
```bash
cd backend
npm install
npm run build
npm test             # Runs all 31 automated test suites
npm start            # Starts on http://localhost:5000
```
- Swagger API Docs: `http://localhost:5000/api-docs`
- Health check: `http://localhost:5000/health`

#### 2. Media & Recommendation Service (Python FastAPI)
```bash
cd media-service
python -m pytest tests -v                 # Runs Python test suite (9 passed)
python benchmarks/benchmark_processing.py # Runs performance benchmarks
uvicorn app.main:app --port 8000          # Starts on http://localhost:8000
```
- Interactive Docs: `http://localhost:8000/docs`

#### 3. Frontend OTT Platform (Next.js 14)
```bash
cd frontend
npm install
npm run build
npm start            # Starts on http://localhost:3000
```
- UI Home: `http://localhost:3000`

---

## 5. Docker Full-Stack Deployment

To run the entire system (Frontend, Core API, Python Media Service, PostgreSQL, Redis, and NGINX) with a single command:

```bash
docker compose up --build
```

Access points:
- Web Application: `http://localhost`
- Core API Gateway: `http://localhost/api/v1`
- Swagger UI: `http://localhost:5000/api-docs`

---

## 6. Verification and Automated Test Evidence

### Complete Backend Test Suite
```bash
cd backend && npm test
```
```
Test Suites: 6 passed, 6 total
Tests:       31 passed, 31 total
Snapshots:   0 total
Time:        11.355 s
```

### Assessment 15 Incident Simulation Runs
```bash
npm --prefix backend run sim
```
```
========================================================================
       STREAMSPHERE: ASSESSMENT 15 INCIDENT SIMULATION SUITE            
========================================================================
>>> [SIMULATION 1] Failed Transcoding Job & Idempotent Worker Recovery: PASSED
>>> [SIMULATION 2] Playback Interruption & Seamless Resume Recovery:     PASSED
>>> [SIMULATION 3 & CAPSTONE] Mid-Stream Entitlement Cutoff:            PASSED
>>> [SIMULATION 4] High CDN/API Latency Spike & Adaptive Quality:        PASSED
>>> [SIMULATION 5] Storage Outage Detection & Edge Origin Failover:      PASSED
========================================================================
```

---

## 7. Mandatory Assessments Index

All 15 assessment handbooks are documented under `docs/assessments/`:

1. [Assessment 01: Streaming Frontend UI](file:///c:/Users/prakh/OneDrive/Desktop/StreamSphere/docs/assessments/ASSESSMENT_01_FRONTEND.md)
2. [Assessment 02: Streaming Backend REST APIs](file:///c:/Users/prakh/OneDrive/Desktop/StreamSphere/docs/assessments/ASSESSMENT_02_BACKEND_APIS.md)
3. [Assessment 03: Media PostgreSQL Database Schema](file:///c:/Users/prakh/OneDrive/Desktop/StreamSphere/docs/assessments/ASSESSMENT_03_DATABASE.md)
4. [Assessment 04: Streaming Security & Entitlements](file:///c:/Users/prakh/OneDrive/Desktop/StreamSphere/docs/assessments/ASSESSMENT_04_SECURITY.md)
5. [Assessment 05: Python Media Processing Microservice](file:///c:/Users/prakh/OneDrive/Desktop/StreamSphere/docs/assessments/ASSESSMENT_05_MEDIA_PROCESSING.md)
6. [Assessment 06: FastAPI Recommendations & Viewing Analytics](file:///c:/Users/prakh/OneDrive/Desktop/StreamSphere/docs/assessments/ASSESSMENT_06_RECOMMENDATIONS.md)
7. [Assessment 07: Playback Session Engine & Concurrency](file:///c:/Users/prakh/OneDrive/Desktop/StreamSphere/docs/assessments/ASSESSMENT_07_PLAYBACK_SESSION.md)
8. [Assessment 08: Media Integrations (Storage, CDN, Stripe Sandbox)](file:///c:/Users/prakh/OneDrive/Desktop/StreamSphere/docs/assessments/ASSESSMENT_08_INTEGRATIONS.md)
9. [Assessment 09: Docker Media Infrastructure](file:///c:/Users/prakh/OneDrive/Desktop/StreamSphere/docs/assessments/ASSESSMENT_09_DOCKER_INFRA.md)
10. [Assessment 10: Git Workflow, Migrations & Security Reviews](file:///c:/Users/prakh/OneDrive/Desktop/StreamSphere/docs/assessments/ASSESSMENT_10_GIT_WORKFLOW.md)
11. [Assessment 11: Streaming CI/CD Pipelines](file:///c:/Users/prakh/OneDrive/Desktop/StreamSphere/docs/assessments/ASSESSMENT_11_CICD.md)
12. [Assessment 12: Streaming Edge Cases & Failure Path Testing](file:///c:/Users/prakh/OneDrive/Desktop/StreamSphere/docs/assessments/ASSESSMENT_12_TESTING.md)
13. [Assessment 13: OpenAPI Specification & Postman Collection](file:///c:/Users/prakh/OneDrive/Desktop/StreamSphere/docs/assessments/ASSESSMENT_13_API_DOCUMENTATION.md)
14. [Assessment 14: Streaming Deployment & Disaster Recovery](file:///c:/Users/prakh/OneDrive/Desktop/StreamSphere/docs/assessments/ASSESSMENT_14_DEPLOYMENT.md)
15. [Assessment 15: Streaming Incident Simulation & Runbooks](file:///c:/Users/prakh/OneDrive/Desktop/StreamSphere/docs/assessments/ASSESSMENT_15_INCIDENT_SIMULATION.md)
