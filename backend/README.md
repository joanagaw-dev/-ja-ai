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

## AI provider routing foundation

The server-side routing contract supports five provider identifiers:

- `openai` — `OPENAI_API_KEY`
- `anthropic` — `ANTHROPIC_API_KEY`
- `gemini` — `GOOGLE_AI_API_KEY`
- `grok` — `XAI_API_KEY`
- `deepseek` — `DEEPSEEK_API_KEY`

Set `DEFAULT_AI_PROVIDER=auto` for priority-based selection, or use one of the
provider identifiers for manual selection. The router fails closed unless both
a server-side key and a concrete server-side adapter are registered. This
commit adds the provider contract and mocked tests only; it does not add live
provider adapters, call paid APIs, or make the chat endpoint operational.
Multi-model collaboration is a later stage.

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
- `GET /api/v1/ai/providers` (authenticated; lists ready providers only)\n- `POST /api/v1/chat` (authenticated; returns 503 until a live provider adapter and server configuration are complete)
- API docs: `/docs`

All conversation and message routes require a verified Firebase bearer token. Data access is scoped to the token's verified UID. Message persistence stores user messages; assistant responses and live provider execution are not yet implemented.

## Tests

```bash
pytest -q backend/tests
```

Tests use an isolated in-memory SQLite database and mocked identity/provider adapters. They do not prove live Firebase, production PostgreSQL, or live AI provider connectivity.
