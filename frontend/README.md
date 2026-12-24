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

## Firebase client foundation

The browser client supports two separately named Firebase projects through
`src/lib/firebase.ts`. Configure the public Web App values in
`frontend/.env.local` using `.env.example` as a template. The primary project
is `jaja-ai-premium-e169c`; the secondary project is
`planning-with-ai-95d66`.

Use `getFirebaseAuth("primary")` or `getFirebaseAuth("secondary")` to obtain
the corresponding Firebase Auth instance. The API helper in `src/lib/api.ts`
attaches the signed-in user's Firebase ID token to requests and exposes
`getCurrentJaJaIdentity()` for the backend identity check.

This is client SDK scaffolding only. It does not implement sign-in screens,
account linking, automatic account merging, or prove live Firebase/API
connectivity. Both projects must have their Web App settings and authorized
domains configured in Firebase Console before live login can be tested.
Only public Firebase Web App configuration belongs in `NEXT_PUBLIC_*`
variables. Firebase Admin credentials and AI provider keys must remain
server-side.
