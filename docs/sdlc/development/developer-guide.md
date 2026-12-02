# Developer Guide

> Maintained by QuorQ AI SDLC. Text between `sdlc:auto` markers is regenerated; anything outside them is yours and is kept.

<!-- sdlc:auto:start status -->
_Up to date._
<!-- sdlc:auto:end status -->

<!-- sdlc:auto:start source -->
Generated from commit `588da4c` · model `claude-sonnet-5`
<!-- sdlc:auto:end source -->

<!-- sdlc:auto:start overview -->
This repository is a generated scaffold for a simple text-only social media site, split into two independently runnable apps. The frontend (`frontend/`) is a Vite + React 19 single-page app whose approved screens run entirely on seeded sample data via a generated `openapi-fetch` client (`src/api/client.ts` + `src/api/schema.ts`). The backend (`frontend/`'s counterpart, `backend/`) is a FastAPI 0.115 service backed by SQLAlchemy/Alembic, intended for PostgreSQL 16 in production but defaulting to a local SQLite file so it runs with no database server. No product architecture had been approved when this repo was generated, so the backend currently only exposes a health check and a seeded-user sign-in/me pair (`app/auth.py`); every other endpoint is a typed stub pending real implementation.
<!-- sdlc:auto:end overview -->

<!-- sdlc:auto:start prerequisites -->
- Python 3.12 (matches backend/Dockerfile)
- Node.js with npm (for the Vite/React frontend)
- Docker and Docker Compose (to run the PostgreSQL 16 database via docker-compose.yml, used for backend tests/production)
- pip for installing backend/requirements.txt
<!-- sdlc:auto:end prerequisites -->

<!-- sdlc:auto:start setup -->
1. Clone the repository and copy the environment template: cp .env.example .env
2. Backend: cd backend && pip install -r requirements.txt
3. (Optional, only needed for pytest/PostgreSQL mode) start the database: docker compose up -d db
4. Frontend: cd frontend && npm install
5. Start the backend API (from backend/): uvicorn app.main:app --reload
6. Start the frontend dev server (from frontend/): npm run dev
<!-- sdlc:auto:end setup -->

<!-- sdlc:auto:start run -->
| Name | Command | Description |
|---|---|---|
| backend dev | `uvicorn app.main:app --reload` | Runs the FastAPI app from backend/; on startup it applies Alembic migrations and seeds users, then serves /health, /auth/login, /auth/me. |
| frontend dev | `npm run dev` | Starts the Vite dev server for the React SPA against seeded sample data. |
| frontend build | `npm run build` | Bundles the app with Vite (vite build); does not run a TypeScript typecheck. |
| frontend typecheck | `npm run typecheck` | Runs tsc --noEmit to check types, separate from the build. |
| db up | `docker compose up -d db` | Starts the PostgreSQL 16 container defined in docker-compose.yml (used for backend tests and as the approved production database). |
| generate API client | `npm run gen:api` | Exports the backend's OpenAPI schema (backend/scripts/export_openapi.py) and regenerates frontend/src/api/schema.ts via openapi-typescript. |
<!-- sdlc:auto:end run -->

<!-- sdlc:auto:start structure -->
| Path | Purpose |
|---|---|
| `backend` | FastAPI service: app code, Alembic migrations, tests, scripts; Dockerfile for the container image. |
| `backend/app` | Application package: main.py entrypoint/lifespan, database.py (engine/session), models.py (SQLAlchemy), schemas.py (Pydantic/ApiModel), auth.py, seed.py, routers/. |
| `backend/alembic` | Alembic migration environment and versioned migration scripts (alembic/versions) defining the DB schema. |
| `backend/tests` | Pytest suite: unit/ and integration/ tests plus shared fixtures (conftest.py) and API assertion helpers. |
| `backend/scripts` | Utility scripts: export_openapi.py (schema export for the frontend) and smoke.py. |
| `frontend` | Vite + React 19 SPA: approved screens, generated API client, config, and end-to-end/unit tests. |
| `frontend/src` | Application source: api/ (generated client + schema), lib/ (api.ts, ui.tsx, icons.tsx, navigate.ts), main.tsx entrypoint, index.css. |
| `frontend/e2e` | Playwright acceptance specs and support helpers (admin.ts), run against a locally booted backend+built frontend or a deployed URL. |
| `.devcontainer` | Dev container configuration for a consistent local development environment. |
| `.quorq` | Platform metadata (handoff.json) used by the Quorq AI SDLC platform. |
<!-- sdlc:auto:end structure -->

<!-- sdlc:auto:start conventions -->
- Backend Pydantic models all inherit ApiModel (app/api_model.py) so JSON fields are camelCase at the API boundary.
- One FastAPI router per architecture component that owns endpoints (backend/app/routers/), included into app/main.py.
- Unimplemented routes return a typed StubResponse (status 'not_implemented') rather than erroring, keeping the service startable and its OpenAPI spec complete.
- Database schema is managed only through Alembic migrations (backend/alembic/versions), never via SQLAlchemy create_all; the app runs migrations automatically on startup.
- DATABASE_URL defaults to local SQLite for zero-dependency local runs, and is swapped for PostgreSQL in tests/deployment without code changes.
- Frontend API calls go exclusively through the generated client in src/api/client.ts (produced by npm run gen:api), not raw fetch.
- Session auth token is stored in localStorage (frontend/src/lib/api.ts) and sent as a bearer token ahead of the shared project bearer.
- Frontend screens live one module per approved screen under src/screens/, built against the shared component/icon vocabulary in src/lib/ui.tsx and src/lib/icons.tsx.
<!-- sdlc:auto:end conventions -->

<!-- sdlc:auto:start testing -->
| Name | Command | Description |
|---|---|---|
| backend tests | `pytest` | Runs the backend/tests suite (unit + integration); requires PostgreSQL per TESTING.md and writes a JUnit report to reports/junit/pytest.xml. |
| backend lint | `ruff check .` | Lints the backend Python code per backend/ruff.toml. |
| frontend unit tests | `npm run test` | Runs Vitest component tests under src/, writing JUnit output and v8 coverage. |
| frontend e2e tests | `npm run test:e2e` | Runs Playwright specs in e2e/; boots the local backend and a built/previewed frontend unless E2E_BASE_URL is set to a deployed URL. |
| frontend lint | `npm run lint` | Runs ESLint across the frontend app; used as a development gate. |
<!-- sdlc:auto:end testing -->

<!-- sdlc:auto:start troubleshooting -->
| Problem | Solution |
|---|---|
| Backend fails at startup with an error about alembic.ini being missing beside app/. | Ensure alembic.ini and the alembic/ directory are present next to backend/app (the Dockerfile copies both into the image); don't remove them from a local checkout. |
| Frontend calls to the API are blocked by the browser with a CORS error. | Set ALLOWED_ORIGINS (comma-separated) in the backend environment to include the frontend's origin; in local dev the backend already allows http://localhost:5173 and http://127.0.0.1:5173 by default. |
| pytest fails or behaves unexpectedly when run against the default SQLite database. | Per TESTING.md the test suite targets PostgreSQL; start it with docker compose up -d db and point DATABASE_URL at it before running pytest. |
| npm run test:e2e fails to start the backend. | playwright.config.ts expects a Python venv at backend/.venv with dependencies installed; create it (python -m venv .venv && .venv/bin/pip install -r requirements.txt) before running e2e tests locally. |
| npm run build succeeds but npm run typecheck fails. | Expected per frontend/README.md: vite build does not typecheck. Run npm run typecheck separately and fix reported type errors before relying on tsc-level safety. |
<!-- sdlc:auto:end troubleshooting -->
