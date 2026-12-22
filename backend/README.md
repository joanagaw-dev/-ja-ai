# Backend — ጃJa AI

**Status:** MVP-003.2 provider adapters and first-pass hybrid routing scaffolded. Live provider calls have not been verified with real credentials.

## Stack
- Python 3.11+
- FastAPI + Pydantic Settings
- HTTPX for provider HTTP requests
- Google Gen AI SDK for short-lived Gemini Live session tokens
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
- `POST /api/v1/live/token` — creates a one-use, short-lived Gemini Live token for an allowlisted web origin; the long-lived Google API key stays on the server.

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
- The Live token route checks the browser Origin against `WEB_ORIGINS` / `WEB_ORIGIN`, limits the token to one use, and gives it a short session-start window. This origin check is not a replacement for user authentication or robust per-user rate limiting.
- Authentication, per-user rate limits, budget enforcement, persistent chat history, tool/function calling, and live provider verification remain future work.

## Gemini Live voice prototype
Set `GOOGLE_AI_API_KEY` and `GOOGLE_LIVE_MODEL=gemini-3.8-live` on the backend host. Add the exact Vercel Preview origin to `WEB_ORIGINS`. The Live token endpoint is designed for the browser to connect to Gemini with an ephemeral token; never expose `GOOGLE_AI_API_KEY` in frontend environment variables. Gemini Live 3.8 supports Amharic and multilingual switching according to Google's model documentation. The selected prebuilt voice `Orus` is described by Google as “Firm”; the API does not label prebuilt voices by gender, so a male voice cannot be guaranteed by that setting. Actual audio quality, voice suitability, and Amharic-English switching still require a live device test.

## Tests
Run `pytest` from this directory. Tests cover provider status, automatic/manual routing, health checks, secret-safe provider status, and the frontend-to-chat API contract without requiring paid API access. A GitHub Actions workflow runs `pytest -q` on pushes and pull requests to `feature/ja-robot-conversational-ai`; check the workflow result before treating the backend as validated.
