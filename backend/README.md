# Backend — ጃJa AI

**Status:** MVP-003.2 provider adapters and first-pass hybrid routing scaffolded. Live provider calls have not been verified with real credentials.

## Stack
- Python 3.11+
- FastAPI + Pydantic Settings
- HTTPX for provider HTTP requests
- Pytest + HTTPX for tests

## Five supported providers
- OpenAI GPT — OpenAI chat-completions API
- Anthropic Claude — Messages API
- Google Gemini — generateContent API
- xAI Grok — OpenAI-compatible chat-completions API
- DeepSeek — OpenAI-compatible chat-completions API

## Endpoints
- `GET /api/v1/health` — service health.
- `GET /api/v1/models/providers` — provider credential status and routing capabilities; never returns secrets.
- `POST /api/v1/chat` — provider chat request with automatic or manual provider selection.

Example request:

```json
{
  "provider": "auto",
  "task_type": "coding",
  "messages": [{"role": "user", "content": "Explain Python decorators."}]
}
```

Set `provider` to `openai`, `anthropic`, `google`, `xai`, or `deepseek` for manual selection. Supported task types: `general`, `coding`, `reasoning`, and `creative`.

## Local setup
From the repository root:

```bash
cd backend
python -m venv .venv
source .venv/bin/activate
pip install -e ".[dev]"
cp .env.example .env
uvicorn app.main:app --reload --port 8000
```

On Windows PowerShell, activate with `.venv\\Scripts\\Activate.ps1`.

## Routing and safety
- Automatic routing currently uses a transparent task-type preference order and selects only a provider with a configured key. It is a first-pass heuristic, not a benchmark-based intelligence router.
- Manual provider selection is supported.
- Multi-model collaboration is not implemented yet.
- No automatic paid-provider fallback is attempted after an error; this avoids unexpected duplicate usage or charges.
- API keys remain server-side. Never put real keys in GitHub, frontend code, chat prompts, or logs.
- Provider error bodies are not returned to clients.
- Request timeout is 45 seconds; request messages and output token limits are bounded.
- Authentication, per-user rate limits, budget enforcement, persistent chat history, tool/function calling, streaming, and live provider verification remain future work.

## Tests
Run `pytest` from this directory. Tests cover provider status, automatic/manual routing, health checks, secret-safe provider status, and the frontend-to-chat API contract without requiring paid API access. A GitHub Actions workflow runs `pytest -q` on pushes and pull requests to `feature/ja-robot-conversational-ai`; check the workflow result before treating the backend as validated.
