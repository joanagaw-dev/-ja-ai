# Frontend

Planned stack: Next.js 15, React 19, TypeScript, and CSS.

The first responsive web dashboard foundation is now implemented in `src/app` on the `feature/premium-web-dashboard` branch.

## Run locally

Requirements: Node.js 20.9+.

```bash
cd frontend
npm install
npm run dev
```

Open http://localhost:3000.

## Current dashboard foundation

- Responsive desktop, tablet, and mobile layout.
- Personal / Business workspace selector (local UI state only).
- Overview dashboard and navigation shell.
- Creator workflow entry cards for script, advertisement, image concept, and audio brief.
- Preview-only sections for AI Workspace, Creator Studio, Projects, Agent Center, model selection, and settings.
- Privacy and hybrid-provider status messaging.

## Important implementation boundary

This is a frontend foundation, not a connected AI product yet. Chat responses, model routing, agent execution, authentication, persistent workspaces, and media generation are not implemented. Provider status is intentionally described as inactive. Do not present preview UI as completed functionality.

Keep provider secrets and privileged operations out of browser code. Connect the frontend to the FastAPI backend only after the API contract, authentication, and security controls are implemented and tested.
