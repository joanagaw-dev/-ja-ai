# JAJa AI Backend

FastAPI backend foundation for the ጃJa AI platform.

## Requirements

- Python 3.11 or newer
- PostgreSQL for persistent environments
- Firebase Admin Application Default Credentials / workload identity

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

Set server-side environment variables before starting the API:

- `FIREBASE_PROJECT_ID`
- `DATABASE_URL=postgresql+psycopg://USER:PASSWORD@HOST:5432/DATABASE`
- Firebase Admin Application Default Credentials / workload identity

Never commit credentials or provider API keys.

## Database migrations

From the `backend/` directory with `DATABASE_URL` configured:

```bash
alembic upgrade head
```

To create a future migration after changing SQLAlchemy models:

```bash
alembic revision --autogenerate -m "describe change"
```

Review generated migration scripts before applying them.

## Run

From the repository root:

```bash
uvicorn app.main:app --app-dir backend --reload
```

## API routes

- `GET /health`
- `GET /api/v1/auth/me`
- `POST /api/v1/conversations`
- `GET /api/v1/conversations`
- `POST /api/v1/conversations/{conversation_id}/messages`
- `GET /api/v1/conversations/{conversation_id}/messages`
- `POST /api/v1/chat` (returns 503 until server-side AI provider routing is implemented and configured)
- API docs: `/docs`

All conversation and message routes require a verified Firebase bearer token. Data access is scoped to the token's verified UID. Message persistence stores user messages; AI assistant responses and provider execution are not yet implemented.

## Tests

```bash
pytest -q backend/tests
```

Tests use an isolated in-memory SQLite database and mocked verified identity. They do not prove live Firebase or production PostgreSQL connectivity.
