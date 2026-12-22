# JA Robot Conversational Voice Prototype

## Scope implemented on this branch

- Adds a JA Robot conversational panel while retaining the existing JA AI Premium dashboard layout and visual assets.
- Adds a welcome greeting, browser microphone speech-recognition entry point, transcript display, chat message history, stop control, voice on/off control, and speech playback for backend replies.
- Uses a preferred male browser voice when the device exposes a voice whose name suggests a male voice.
- Requests normal speech playback speed (1.0x).
- Sends typed or recognized text to `POST /api/v1/chat` using provider `auto`, once `NEXT_PUBLIC_JA_API_URL` is configured.
- Does not store audio recordings.

## Important prototype limitations

- This is a frontend prototype, not a verified end-to-end voice service.
- The secure backend is not yet present on this branch. The chat request will remain unavailable until the FastAPI backend is integrated and deployed.
- Browser speech recognition uses the browser/device locale (`navigator.language`). It is not true automatic multilingual language detection and mixed Amharic-English recognition is not guaranteed.
- Browser speech synthesis chooses a male-sounding voice only when one is exposed by the device. Voice gender metadata is not standardized; a male voice cannot be guaranteed on every device.
- Amharic speech synthesis and recognition depend on installed browser/device language support. The greeting may not sound natural if the device has no Amharic voice.
- Microphone support and permission behavior vary by browser. HTTPS or localhost is normally required for microphone access.

## Local frontend configuration

Create `frontend/.env.local` with:

```env
NEXT_PUBLIC_JA_API_URL=http://localhost:8000
```

This variable is a public backend URL, not a secret. Never put provider API keys in a `NEXT_PUBLIC_*` variable.

## Next engineering steps

1. Reconcile the five-provider FastAPI scaffold from `feature/mvp-003-2-five-provider-router` with this branch; do not merge it blindly.
2. Add backend speech-to-text and text-to-speech adapters with provider capability checks for Amharic and English.
3. Add server-side timeout, payload-size, rate-limit, and privacy controls. Do not retain raw audio by default.
4. Replace device-locale recognition with provider-backed language detection and explicit Amharic / English / code-switching tests.
5. Verify male voice availability and 1.0x playback on supported devices.
6. Run frontend build, backend unit tests, browser microphone tests, and live preview tests before claiming the prototype is operational.

## Safety and release boundary

- Provider API keys must remain server-side.
- Do not deploy to Production or merge into `main` as part of this prototype branch.
- Keep the existing Premium Dashboard branch and Vercel project settings unchanged.
