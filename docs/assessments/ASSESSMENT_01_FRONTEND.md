# Assessment 01: Streaming Frontend UI

## 1. Overview
The StreamSphere frontend is built with **React**, **Next.js 14 (App Router)**, **TypeScript**, and **Tailwind CSS**. It provides a dark-mode cinematic interface tailored for OTT streaming.

## 2. Implemented Screens
- **Discovery Home (`/`)**: Dynamic hero banner with featured content, "Continue Watching" shelf displaying percentage progress bars, and categorized rows ("Trending Now", "Originals", "Free to Stream").
- **Search & Category Browse (`/browse`)**: Live search bar with instant debounced filtering, category chips (Sci-Fi, Action, Drama, Documentary), and content tier filter buttons (`FREE`, `BASIC`, `STANDARD`, `PREMIUM`).
- **Detail Screen / Dialog**: Shows title, duration, age rating, plot synopsis, available multi-bitrate renditions, and episode lists for series.
- **Video Player (`/watch/[id]`)**:
  - Full-screen HTML5 player with custom controls.
  - Quality rendition selector (`Auto`, `480p`, `720p`, `1080p`, `4K`).
  - Automatic 15-second heartbeat synchronization to save viewing progress.
  - **Instant cutoff overlay**: Halts video playback with a clear security modal if the server revokes the session mid-stream.
- **User Playlists (`/playlists`)**: Create playlists, view saved items, quick-play items, or remove titles.
- **Account & Subscription (`/account`)**: Shows user profile, active subscription plan, allowed resolution, concurrent screen allowances, and upgrade/cancel options.
- **Media Ops & Admin Portal (`/admin`)**:
  - Live system metrics (total users, published catalog items, active streams, queued transcoding jobs).
  - Media metadata creation form to publish new titles.
  - Transcoding jobs queue monitor with retry actions.
  - Live security & playback audit log viewer.
  - **1-Click Role Switcher**: Located in the navigation bar to switch between `VIEWER`, `CONTENT_EDITOR`, `MEDIA_OPS`, `SUBSCRIPTION_SUPPORT`, and `ADMIN` during evaluation.

## 3. Verification & Build
The frontend compiles with 0 errors via Next.js:
```bash
cd frontend
npm run build
```
Result: All routes statically and dynamically generated successfully.
