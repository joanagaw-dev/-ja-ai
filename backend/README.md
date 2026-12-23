# JAJa AI Backend

FastAPI backend foundation for the ጃJa AI platform.

## Requirements

- Python 3.11 or newer
- pip
- PostgreSQL for persistent environments

## Local setup

From the repository root:

```bash
python -m venv .venv
source .venv/bin/activate
pip install -r backend/requirements-dev.txt
```

On Windows PowerShell:

```powershell
.venv\\Scripts\\Activate.ps1
```

Set server-side environment variables before starting the API. At minimum:

- `FIREBASE_PROJECT_ID`
- `DATABASE_URL=postgresql+psycopg://USER:PASSWORD@HOST:5432/DATABASE`
- Firebase Admin Application Default Credentials / workload identity

Never commit credentials or provider API keys.

## Run

```bash
uvicorn app.main:app --app-dir backend --reload
```

- Health: `GET /health`
- Current user: `GET /api/v1/auth/me`
- Create conversation: `POST /api/v1/conversations`
- List own conversations: `GET /api/v1/conversations`
- Chat contract: `POST /api/v1/chat` (returns 503 until a server-side provider adapter is configured)
- API docs: `/docs`

All conversation routes require a verified Firebase bearer token. Conversation queries are scoped to the token's verified UID. Database configuration is required for persistence. AI provider execution and message persistence are not yet enabled.

## Tests

```bash
pytest -q backend/tests
```

Tests use an isolated in-memory SQLite database and mocked verified identity. They do not prove live Firebase or production PostgreSQL connectivity.
