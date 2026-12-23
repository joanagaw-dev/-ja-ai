# Authentication and Chat API Contract — Draft v1

**Project:** ጃJa AI  
**Status:** Approved architecture direction; implementation pending  
**Target branch:** `feature/premium-web-dashboard`

## 1. Authentication decision

Use **Firebase Authentication** for user sign-in and **Firebase Admin SDK token verification** in the FastAPI backend.

- The frontend obtains a Firebase ID token after the user signs in.
- The frontend sends it as `Authorization: Bearer <Firebase_ID_Token>`.
- FastAPI verifies the token signature, expiry, issuer, audience/project, and revocation status using the Firebase Admin SDK.
- The backend derives the user identity only from the verified token's `uid`.
- Never accept a client-supplied `user_id` as proof of identity.
- Do not store Firebase service-account JSON or private keys in GitHub, frontend code, or browser storage.
- Production credentials must be supplied through the hosting platform's secret manager or workload identity. Prefer Application Default Credentials/workload identity where supported.

## 2. Configuration required before implementation

Backend configuration will need:

- `FIREBASE_PROJECT_ID`: Firebase project ID.
- Firebase Admin SDK credentials supplied securely by the deployment environment; no credential value belongs in this repository.
- `WEB_ORIGIN`: exact approved frontend origin for CORS.

Do not guess the Firebase project ID. Confirm it from the owner's Firebase Console before enabling token verification.

## 3. Initial chat endpoint contract

### `POST /api/v1/chat/messages`

Authentication: required Firebase ID token.

Request:

```json
{
  "conversation_id": null,
  "message": "Hello, ጃJa AI",
  "model": "auto"
}
```

Rules:

- `conversation_id`: optional string or null; when present, it must belong to the authenticated user.
- `message`: required trimmed string, 1–12000 characters.
- `model`: optional; defaults to `auto`. Only server-allowlisted model identifiers may be accepted.
- The request must not include `user_id), provider API keys, arbitrary provider URLs, or tool execution instructions.

Success response (target schema):

```json
{
  "conversation_id": "server-generated-id",
  "message": {
    "id": "server-generated-id",
    "role": "assistant",
    "content": "Assistant response",
    "created_at": "ISO-8601 timestamp"
  },
  "status": "completed"
}
```

The success schema is a target contract; it does not imply that an AI provider is connected yet.

## 4. Error responses

- `401 Unauthorized`: missing, invalid, expired, or revoked Firebase token.
- `403 Forbidden`: authenticated user lacks access to the requested conversation/workspace.
- `422 Unprocessable Entity`: invalid request fields or message length.
- `429 Too Many Requests`: rate limit or user quota exceeded.
- `503 Service Unavailable`: no eligible AI provider is configured or available.

Error bodies must not expose secrets, stack traces, raw provider credentials, or internal infrastructure details.

## 5. Security requirements

- Enforce authentication and authorization on the server for every user-owned resource.
- Scope conversations and messages to the verified Firebase UID.
- Validate all inputs with Pydantic; reject unknown or unsupported model identifiers.
- Apply per-user rate limits and usage/budget ceilings before provider calls.
- Keep all five provider credentials server-side: OpenAI, Anthropic, Google Gemini, xAI Grok, and DeepSeek.
- Never log ID tokens, API keys, full authorization headers, or sensitive user content.
- Use HTTPS in production and an exact CORS origin allowlist.
- Add automated tests for missing/invalid tokens, valid identity, cross-user access denial, validation, and rate limiting.
- Keep provider calls disabled until a provider adapter and server-side secret configuration are explicitly implemented and tested.

## 6. Implementation order

1. Confirm the Firebase project ID (no secret sharing in chat).
2. Add Firebase Admin SDK dependency and server-side configuration validation.
3. Implement a reusable verified-user dependency for FastAPI.
4. Add authentication tests using mocked token verification; no live credentials in CI.
5. Implement the chat request/response schemas and authenticated route.
6. Connect the frontend only after the backend contract and tests pass.
7. Add provider adapters and secret configuration as a separate, reviewed step.

## 7. Current non-goals

This contract does not implement account creation UI, password recovery UI, database persistence, provider calls, streaming responses, agent execution, or production deployment. Those remain separate tasks and must not be represented as complete.
