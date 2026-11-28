#!/bin/bash
# =========================================================================
# StreamSphere PostgreSQL Database Backup Utility
# Assessment 14: Automated Backup Procedure
# =========================================================================

set -e

BACKUP_DIR="/backups/postgres"
TIMESTAMP=$(date +"%Y%m%d_%H%M%S")
BACKUP_FILE="${BACKUP_DIR}/streamsphere_backup_${TIMESTAMP}.sql.gz"

mkdir -p "${BACKUP_DIR}"

echo "[StreamSphere Backup] Starting PostgreSQL database backup at ${TIMESTAMP}..."
PGPASSWORD="${POSTGRES_PASSWORD:-postgrespassword}" pg_dump -h "${DB_HOST:-localhost}" -U "${POSTGRES_USER:-postgres}" -d "${POSTGRES_DB:-streamsphere}" | gzip > "${BACKUP_FILE}"

echo "[StreamSphere Backup] Backup successfully generated: ${BACKUP_FILE}"
echo "[StreamSphere Backup] Size: $(du -h "${BACKUP_FILE}" | cut -f1)"

# Keep only the last 7 daily backups
find "${BACKUP_DIR}" -name "streamsphere_backup_*.sql.gz" -type f -mtime +7 -delete
echo "[StreamSphere Backup] Pruned backups older than 7 days."
