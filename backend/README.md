# Backend — ጃJa AI

**Status:** MVP-003 API foundation scaffolded; live provider calls are not connected.

## Stack
- Python 3.11+
- FastAPI
- Pydantic Settings
- Pytest + HTTPX for automated tests

## Structure
- `app/core/` — environment-driven settings
- `app/api/v1/` — versioned API routes
- `tests/` — provider-independent API tests

## Local setup
From the repository root:

```bash
cd backend
python -m venv .venv
# macOS/Linux:
source .venv/bin/activate
# Windows PowerShell:
# .venv\\Scripts\\Activate.ps1
pip install -e ".[dev]"
cp .env.example .env
uvicorn app.main:app --reload --port 8000
```

OpenAPI docs are available at `http://localhost:8000/docs` in development.

## Initial endpoints
- `GET /api/v1/health` — basic service health.
- `GET /api/v1/models/providers` — reports whether provider credentials are configured, without returning credential values.

## Security notes
- Provider keys are read only by backend settings and must never be sent to the frontend.
- The provider status endpoint returns booleans only; it never returns secret values.
- CORS allows only the configured web origin.
- No live AI call, authentication, persistent storage, or agent execution is implemented in this phase.

## Tests
Run `pytest` from this directory. Tests are designed not to require paid provider access.
