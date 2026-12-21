# ጃJa AI — Technical Blueprint v1.1

**Status:** Initial specification; implementation pending  
**Release strategy:** Web-first  
**Product strategy:** Creator-first, Personal + Business  
**Architecture:** Hybrid Intelligence + permissioned Multi-Agent system

## 1. Product scope

The first release focuses on a responsive web experience. Creator workflows are the first product priority, while personal assistance and business productivity are designed into the platform foundation.

Initial creator workflow targets:
1. Short-form social video scripts and content plans.
2. Business advertisements and customer-facing copy.
3. Long-form video outlines, scene plans, and thumbnail concepts.

Image, video, and music generation will use separately evaluated provider integrations. A workflow or prompt planner is not represented as completed media generation until a real provider integration is connected and tested.

## 2. System components

1. **Web client:** Next.js and TypeScript.
2. **Application API:** FastAPI.
3. **JAJA Core:** request validation, identity, context, orchestration, and policy enforcement.
4. **Hybrid model router:** selects an available model using task suitability, evaluated quality, cost, latency, availability, and user preference.
5. **Agent runtime:** coordinator plus bounded specialist agents.
6. **Tool integrations:** allowlisted research, file, and media-provider tools.
7. **Data layer:** PostgreSQL, private object storage, and Redis-backed jobs.
8. **Observability:** usage records, task status, errors, and audit events.

## 3. Initial specialist agents

- Master Orchestrator — plans tasks and delegates bounded work.
- Content Creator — scripts, posts, captions, and advertisements.
- Image Workflow — image prompts and image-provider integration.
- Video Workflow — storyboards, scene plans, and video-provider integration.
- Audio/Music Workflow — audio briefs and provider integration.
- Research — evidence gathering and source attribution.
- Quality — checks completeness, consistency, and output quality.
- Security/Policy — evaluates permissions and tool access.

Agents do not receive unrestricted access to the host system. Tools are allowlisted, inputs are validated, and consequential actions are gated.

## 4. Hybrid Intelligence policy

Provider adapters isolate provider-specific APIs from product logic. The router may consider:
- Task category and required capabilities.
- Evaluated task-specific quality.
- Current provider availability and latency.
- Estimated token or generation cost.
- User-selected model and workspace policy.
- User budget and request limits.

Manual model selection is supported where the provider is configured. Multi-model collaboration is optional and subject to budget controls. No provider is assumed to be universally best.

## 5. Data domains

Initial logical entities:
- users and user_preferences
- workspaces and workspace_members
- projects and generated_assets
- conversations and messages
- provider_configs and model_catalog
- agent_tasks and task_events
- user_memory
- usage_records
- approval_requests
- audit_logs

Every user-owned record must be scoped to an authorized user or workspace. Apply database constraints and authorization checks; do not rely on UI filtering alone.

## 6. API surface (planned)

All application endpoints are versioned under `/api/v1`.

- Authentication: registration, login, logout, session.
- Chat: create conversation and submit messages.
- Models: list configured models and routing options.
- Agents: create tasks, inspect status, approve or reject gated steps.
- Creator: script, image, video, and audio workflows.
- Projects: create, list, update, archive.
- Memory: user-controlled memory operations.
- Usage: provider usage, estimates, and budget status.

Exact request/response schemas will be specified alongside implementation and tests.

## 7. Security and autonomy

- Store provider keys only in server-side secret storage.
- Never expose secrets to browser code or commit them to Git.
- Use secure authentication, password hashing, session protection, and authorization.
- Enforce workspace and user data isolation.
- Validate file types, sizes, and content handling.
- Apply rate limits, quotas, and budget ceilings.
- Restrict agents to allowlisted tools and scoped credentials.
- Treat retrieved web pages, uploaded files, and tool outputs as untrusted data.
- Require explicit approval for payments, external communications, public publishing, destructive operations, permission changes, and production deployments.
- Maintain audit events for important agent actions and approvals.

## 8. Initial repository structure

```text
-ja-ai/
├── frontend/
│   └── README.md
├── backend/
│   └── README.md
├── database/
│   └── README.md
├── infrastructure/
│   └── README.md
├── docs/
│   └── TECHNICAL_BLUEPRINT.md
├── .env.example
├── .gitignore
└── README.md
```

## 9. Implementation sequence

1. Repository foundation and project conventions.
2. Responsive web shell and dashboard navigation.
3. API foundation, health endpoint, configuration, and tests.
4. Authentication and workspace isolation.
5. Creator-first script workflow.
6. Provider adapters and cost-aware model routing.
7. Agent task runtime, approvals, and audit trail.
8. Media-provider integrations, only after provider selection and budget review.
9. Personal and business workflow expansion.
10. Security, reliability, accessibility, and release testing.

## 10. Acceptance criteria for the foundation

- Repository contains no credentials or production secrets.
- Frontend and backend have independent setup instructions.
- Configuration is environment-driven and validated.
- Automated checks can run without paid AI provider calls.
- API health check and basic tests pass.
- No existing project or service is modified by this repository setup.

## 11. Open implementation decisions

The following must be decided before production use:
- Authentication provider and account recovery approach.
- PostgreSQL hosting and backup policy.
- Object storage provider and retention policy.
- Initial AI provider models and API budget.
- Image, video, and audio generation providers.
- Hosting regions, privacy requirements, and operational monitoring.
