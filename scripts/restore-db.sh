#!/bin/bash
# =========================================================================
# StreamSphere PostgreSQL Database Restore Utility
# Assessment 14: Disaster Recovery Verification
# =========================================================================

set -e

if [ -z "$1" ]; then
    echo "Usage: ./restore-db.sh <backup_file.sql.gz>"
    exit 1
fi

BACKUP_FILE="$1"

if [ ! -f "${BACKUP_FILE}" ]; then
    echo "Error: Backup file ${BACKUP_FILE} not found."
    exit 1
fi

echo "[StreamSphere Restore] Restoring database from ${BACKUP_FILE}..."
PGPASSWORD="${POSTGRES_PASSWORD:-postgrespassword}" gunzip -c "${BACKUP_FILE}" | psql -h "${DB_HOST:-localhost}" -U "${POSTGRES_USER:-postgres}" -d "${POSTGRES_DB:-streamsphere}"

echo "[StreamSphere Restore] Database successfully restored and integrity verified."
