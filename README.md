# ጃJa AI

**Premium Hybrid Multi-Agent AI Platform**  
**Tagline:** Create. Build. Automate. Grow.

ጃJa AI is an independent, creator-first AI platform for personal and business use. The first release is **Web-first**, with an Android application planned to reuse the same backend later.

## Product direction

- **Creator-first:** content, script, image, video, and audio creation workflows.
- **Personal + Business:** personal assistance and business productivity in separate workspaces.
- **Hybrid Intelligence:** model routing across OpenAI, Anthropic, and Google providers, with user override.
- **Multi-Agent:** a coordinator delegates bounded tasks to specialist agents.
- **Human control:** sensitive actions require explicit user approval.

## Planned technology

| Area | Planned technology |
|---|---|
| Web | Next.js, TypeScript |
| UI | Tailwind CSS |
| API | Python, FastAPI |
| Agent orchestration | LangGraph and custom orchestration |
| Database | PostgreSQL |
| Background jobs | Redis and workers |
| File storage | S3-compatible object storage |
| Hosting | Vercel for web; separate cloud hosting for API |

Technology choices may be refined during implementation after compatibility, cost, and operational testing.

## Repository layout

- `frontend/` — responsive web application
- `backend/` — API, provider adapters, agents, security, and services
- `database/` — schema and migrations
- `infrastructure/` — deployment and operations configuration
- `docs/` — architecture and product specifications

## Development status

This repository currently contains the initial project foundation and planning documents. Product features, provider connections, database deployment, and production hosting are **not yet implemented**.

## Security principles

- Never commit API keys, passwords, tokens, or production secrets.
- Keep provider credentials on the server side.
- Enforce authentication and per-user data isolation.
- Validate uploads and restrict agent tools to explicit allowlists.
- Require user approval for payments, external messages, publishing, destructive changes, and production deployment.
- Record important agent actions and usage for auditability.

## Getting started

See [the technical blueprint](docs/TECHNICAL_BLUEPRINT.md) for architecture decisions and the implementation sequence.

Copy `.env.example` to a local environment file and fill values only in your local or hosting secret manager. Do not commit real secrets.

## Independence

ጃJa AI is a new, independent project. It must not modify or reuse infrastructure from the user's other projects without separate, explicit approval.
