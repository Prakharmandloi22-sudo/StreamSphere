# Assessment 10: Git Workflow, Migrations & Release Discipline

## 1. Versioning & Branching Model
- **Main Branch (`main`)**: Protected branch holding production-ready releases.
- **Develop Branch (`develop`)**: Integration branch for feature development.
- **Semantic Versioning**: Tagged releases following SemVer (`v1.0.0`).

## 2. Migration Discipline
Database migrations are versioned sequentially in `backend/prisma/` with raw SQL counterparts in `backend/prisma/schema.sql`.

## 3. Security Review
- Secrets and keys are excluded via `.gitignore`.
- Only sanitized `.env.example` templates are committed.
