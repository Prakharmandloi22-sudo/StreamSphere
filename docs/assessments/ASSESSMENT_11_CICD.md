# Assessment 11: Streaming CI/CD

## 1. Pipeline Automation (`.github/workflows/ci.yml`)
The GitHub Actions workflow triggers on pushes and pull requests:
1. **Core API Tests**: Installs dependencies, compiles TypeScript, and runs all 31 Jest test suites.
2. **Python Media Tests**: Installs FFmpeg and Python packages, runs Pytest suites (9 tests), and executes the performance benchmark.
3. **Frontend Production Build**: Runs `npm run build` on Next.js to verify zero build or lint warnings.
4. **Docker Validation**: Runs `docker compose config` to validate compose configurations.
