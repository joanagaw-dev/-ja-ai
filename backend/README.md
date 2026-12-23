# JAJa AI Backend

Initial FastAPI backend foundation.

## Requirements

- Python 3.11 or newer
- pip

## Local setup

From the repository root:

```bash
python -m venv .venv
source .venv/bin/activate
pip install -r backend/requirements-dev.txt
```

On Windows PowerShell, activate with:

```powershell
.venv\\Scripts\\Activate.ps1
```

## Run the API

From the repository root:

```bash
uvicorn app.main:app --app-dir backend --reload
```

Health check: `GET /health`

Interactive API documentation: `/docs`

## Run tests

From the repository root:

```bash
pytest -q backend/tests
```

## Security boundary

This is only the API foundation. It does not yet implement authentication,
database access, chat, provider routing, or agent execution. Do not add provider
keys to source files or frontend environment variables. Provider credentials
will be introduced later through server-side secret storage after security and
budget controls are designed.
