# Frontend

Stack: Next.js 15, React 19, TypeScript, Firebase Web SDK, and CSS.

The responsive dashboard and Google sign-in gate are implemented on the
`feature/premium-web-dashboard` branch.

## Run locally

Requirements: Node.js 20.9+.

```bash
cd frontend
npm install
npm run dev
```

Open http://localhost:3000.

## Dashboard foundation

- Responsive desktop, tablet, and mobile dashboard shell.
- Preview-only workspace, AI Workspace, Creator Studio, Projects, Agent Center,
  model selection, and settings sections.
- Chat submission, model routing, agent execution, persistent workspaces, and
  media generation are not yet connected to the backend.

## Google authentication

- `src/components/auth-gate.tsx` protects the dashboard behind Google sign-in.
- Sign-in uses Firebase Authentication on the **primary** project
  (`jaja-ai-premium-e169c`) with a Google popup.
- The signed-in session is observed through Firebase Auth and can be ended with
  Sign out.
- The secondary Firebase project is configured as a client foundation only;
  it is not yet offered as a separate sign-in choice.
- No account linking or automatic account merging is implemented.
- After Google sign-in, the browser calls the backend `GET /api/v1/auth/me`
  with the Firebase ID token. It checks the returned UID against the signed-in
  Firebase user and checks the project ID against the configured primary
  project. The dashboard shows whether this backend identity check succeeded.
- If the API URL is missing, the backend is unreachable, or identity values do
  not match, the UI reports that API identity is not verified. This UI status
  is not a substitute for backend authorization on every protected route.

Before testing live sign-in, configure the primary Firebase Web App values in
`frontend/.env.local` using `.env.example`, enable **Google** under
Firebase Console → Authentication → Sign-in method, and add the deployed
hostname to Authentication → Settings → Authorized domains.

## Firebase and security

The browser client supports separately named Firebase projects through
`src/lib/firebase.ts`. The primary project is `jaja-ai-premium-e169c`; the
secondary project is `planning-with-ai-95d66`.

The API helper in `src/lib/api.ts` attaches a Firebase ID token to requests and
`getCurrentJaJaIdentity()` is called by the dashboard gate after sign-in. Set
`NEXT_PUBLIC_JAJA_API_BASE_URL` to the deployed or local FastAPI base URL in
`.env.local`.

Only public Firebase Web App configuration belongs in `NEXT_PUBLIC_*`
variables. Firebase Admin credentials, database credentials, and AI provider
keys must remain server-side. Do not commit `.env.local`.
