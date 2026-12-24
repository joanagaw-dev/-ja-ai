# JAJa AI Backend

FastAPI backend foundation for the ጃJa AI platform.

## Requirements

- Python 3.11 or newer
- PostgreSQL for persistent environments
- Google public certificate access for Firebase ID-token verification (no service-account key required)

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

- `FIREBASE_PROJECT_IDS=jaja-ai-premium,planning-with-ai-95d66` (comma-separated allowlist of Firebase project IDs)
- `FIREBASE_PRIMARY_PROJECT_ID=jaja-ai-premium` (the primary project; defaults to the first allowed project)
- `DATABASE_URL=postgresql+psycopg://USER:PASSWORD@HOST:5432/DATABASE`
- `CORS_ALLOWED_ORIGINS=https://YOUR-VERCEL-HOST.vercel.app` (comma-separated exact browser origins; add localhost only for local development)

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
- `GET /api/v1/ai/providers` (authenticated; lists ready providers only)
- `POST /api/v1/chat` (authenticated; returns 503 until a live provider adapter and server configuration are complete)
- API docs: `/docs`

Browser access is controlled by the exact-origin `CORS_ALLOWED_ORIGINS` allowlist; do not use `*` for the authenticated dashboard. Include the deployed Vercel origin and any local development origin explicitly. All protected routes require a verified Firebase bearer token. The backend verifies tokens against the comma-separated `FIREBASE_PROJECT_IDS` allowlist using Google Auth’s Firebase public-certificate verifier; this does not require Application Default Credentials, a service-account private key, or Render OIDC. `FIREBASE_PRIMARY_PROJECT_ID` must be included in that allowlist. The verifier checks the token signature, expiry, issuer, audience, subject, and Firebase `auth_time` claim. **Security limitation:** unlike Firebase Admin SDK verification with `check_revoked=True`, this public-certificate flow does not query Firebase to detect tokens revoked after issuance or accounts disabled after issuance. Firebase ID tokens are short-lived (typically about one hour), but this is not equivalent to revocation checking. Do not treat this as full Admin SDK parity; add a separate account-status/revocation mechanism before relying on immediate account disablement or revocation for high-risk actions. Conversation ownership is scoped by both verified UID and Firebase project ID; same-UID users in different projects cannot access each other's records. Existing rows with no project ID remain accessible only to the configured primary project. Account linking is not implemented and email equality never merges accounts automatically.

The `0002_firebase_project_ownership` migration adds nullable project ownership without rewriting existing records. Apply it with `alembic upgrade head` before enabling the new code against a persistent database. Do not set production environment variables or deploy until the runtime configuration and migration have been reviewed. Message persistence stores user messages; assistant responses and live provider execution are not yet implemented.

## Tests

```bash
pytest -q backend/tests
```

Tests use an isolated in-memory SQLite database and mocked identity/provider adapters. They do not prove live Firebase, production PostgreSQL, or live AI provider connectivity.
