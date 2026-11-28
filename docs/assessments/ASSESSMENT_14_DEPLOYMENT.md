# Assessment 14: Streaming Deployment & Disaster Recovery

## 1. Production Architecture
- **Reverse Proxy**: NGINX with SSL termination, HTTP/2, security headers, and rate limiting zones.
- **HLS Caching Rules**:
  - `.m3u8` playlists: `no-cache, no-store, must-revalidate` (ensures live token validation).
  - `.ts` video segments: `public, max-age=86400, immutable` (enables aggressive edge caching).
- **Resource Constraints**: Defined in `docker-compose.prod.yml` to prevent transcoding workers from exhausting host memory.

## 2. Backup & Disaster Recovery
Automated backup and restore scripts:
- Backup: `scripts/backup-db.sh`
- Restore: `scripts/restore-db.sh`
- Backups older than 7 days are automatically pruned.
