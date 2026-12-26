# JA Robot — Smart Companion Experience

## Product direction

JA Robot should feel like a polished, friendly, intelligent companion—not a basic chatbot with a decorative face. It must remain transparent that it is an AI system.

## Owner-approved interaction rules

- On app start, do not automatically speak the full company/founder introduction.
- Start quietly and indicate that the robot is ready/listening.
- Introduce itself only when the user asks who it is, asks for an introduction, or otherwise clearly requests its identity.
- Keep the greeting conversational and avoid repeating the full introduction in every session or turn.
- Support Amharic and English naturally, with clear speech and a calm pace.
- Voice/persona selection must be user-controlled; never infer the user's gender or preferred voice.

## Experience pillars

### 1. Premium robot avatar
- Replace the CSS-only face prototype with a high-quality, expressive 3D character.
- Friendly, refined industrial-design language; coherent materials, lighting, proportions, and JA branding.
- Responsive on Android tablets and phones.
- Expressions: idle, listening, thinking, speaking, happy, curious, laughing, and error.
- Mouth movement should be driven by actual audio amplitude/visemes where available, not only a generic speaking animation.
- Respect reduced-motion and accessibility settings.

### 2. Natural smart conversation
- Listen before responding; avoid canned or repetitive greetings.
- Use context appropriately, answer directly, and admit uncertainty.
- Distinguish verified facts from estimates and unavailable capabilities.
- Offer interruption/stop controls and clear microphone/privacy indicators.
- User can choose voice and speaking pace.

### 3. Voice-led music companion
Target experience: the user sings, hums, or gives a tune by voice; JA Robot listens and responds musically.

Planned flow:
1. User explicitly enters Sing Along / Music mode and grants microphone permission.
2. Capture a short voice/tune sample with a visible recording indicator.
3. Analyze pitch contour, rhythm, approximate tempo, and key when technically possible.
4. Offer or generate a suitable original instrumental accompaniment (for example piano, guitar, drums, bass, or a user-selected arrangement).
5. Generate a robot vocal response or duet that follows the user's tune/rhythm, with controls for instrument, tempo, key, and vocal style.
6. Play the combined audio with synchronized avatar mouth/expressions; allow replay, stop, and save/export only after user action.

Important implementation truth:
- The current Gemini Live voice connection and browser speech synthesis do not by themselves provide music arrangement, instrumental generation, or singing.
- These require a dedicated audio/music generation and/or signal-processing service, secure server-side provider integration, latency/cost evaluation, and device testing.
- Do not label the music feature complete until end-to-end audio capture, accompaniment generation, vocal generation, playback, and synchronization have all been tested.
- Prefer original generated arrangements. Do not promise perfect recognition of every song or exact reproduction of commercial recordings.

## Delivery phases

1. **Interaction correction (current):** silent start; self-introduction only on request; preserve stop/listen controls.
2. **Avatar redesign:** choose a 3D model/rendering approach, build the premium character, validate on Android tablet.
3. **Voice/personality settings:** user-selectable voice, language, pace, and expression.
4. **Music MVP:** voice/tune capture, rhythm/pitch analysis, one original accompaniment style, and robot vocal response.
5. **Music expansion:** multiple instruments/styles, duet mode, saved performances, and better latency.
6. **Polish and reliability:** accessibility, privacy, performance, tests, and end-to-end device validation.

## Safety, privacy, and release constraints
- Request microphone permission only when the user starts a voice feature.
- Make recording/listening state visible and provide a stop control.
- Do not store voice recordings by default; any save/export must be an explicit user action.
- Keep provider credentials server-side; never expose API keys in frontend code or Git history.
- Work on the feature branch `feature/ja-robot-smart-companion`.
- Do not merge, alter production configuration, or deploy to production without separate explicit owner approval.
- Keep current implementation separate from planned capabilities in all user-facing status reports.
