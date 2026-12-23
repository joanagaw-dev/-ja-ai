# JA Robot Engineering & Software Intelligence

## Product goal

Extend JA Robot into a multilingual text-and-voice assistant for general knowledge, engineering, software development, research, and cybersecurity. This is a staged roadmap; a capability is not considered delivered until its implementation and tests are verified.

## User-facing capability domains

- General assistant: explanation, reasoning, writing, translation, planning, and learning.
- Electrical engineering: load and voltage-drop calculations, cable/protection selection support, single-line diagrams, control-panel design, grounding, and troubleshooting.
- Industrial engineering and automation: motor control, ATS, VFD, PLC ladder logic, HMI/SCADA architecture, instrumentation, and process automation.
- Mechanical CAD: AutoCAD and SolidWorks workflow guidance, 2D/3D part and assembly planning, drawing interpretation, tolerancing, and export guidance.
- Software engineering: requirements, architecture, frontend/backend, APIs, databases, testing, debugging, DevOps, and code review.
- Networking: network design, addressing, VLANs, routing, Wi-Fi, server architecture, and diagnostics.
- Cybersecurity: defensive threat modelling, secure configuration, vulnerability remediation, incident response, and security education.
- Other engineering: civil/structural concepts, HVAC, plumbing, renewable energy, electronics/PCB, mathematics, and physics.

## Interaction modes

1. Text chat with conversation history.
2. Voice conversation, preserving the existing Gemini Live session and audio pipeline.
3. Attachments and image/document understanding (PDF, images, schematics, code files) with explicit unsupported-format errors.
4. Web research with cited sources and clear separation of retrieved facts from model reasoning.
5. Optional structured artifacts: code files, calculation sheets, design briefs, diagrams, and checklists.

## Agent architecture

- Supervisor/router: classify intent, risk, required tools, and domain; choose a specialist and provider.
- General agent: everyday conversation and learning.
- Engineering agent: electrical, mechanical, industrial, and building systems.
- CAD agent: CAD workflow and drawing review; must not claim to generate native CAD files until an actual CAD-generation tool exists.
- PLC/automation agent: PLC logic, control narratives, I/O lists, and simulation guidance.
- Coding agent: repository-aware software development, tests, and debugging.
- Network agent: topology, IP plans, and network troubleshooting.
- Security agent: defensive-only analysis, secure design, and remediation.
- Research agent: web search, source verification, and citations.

Specialists initially share the existing chat provider interface. Tool-using agents are added only after authorization, input validation, audit logging, timeouts, and safe execution boundaries are implemented.

## Provider and routing principles

- Keep provider credentials exclusively on the backend.
- Preserve existing provider IDs and manual selection.
- Add task/domain routing only with deterministic tests and a documented fallback policy.
- Do not claim automatic failover unless retry behavior is implemented and tested.
- Report configured credential presence separately from provider health; a configured key is not proof that it is valid or that a provider is reachable.
- Preserve Gemini Live token flow independently from text-chat provider routing.

## Engineering safety and evidence

- Ask for missing design inputs before producing final sizing or construction instructions.
- Show assumptions, formulas, units, design margins, and applicable standard/version where known.
- Never fabricate standard clauses, CAD output, test results, or source citations.
- Electrical, structural, machinery, and life-safety designs require review by a qualified professional and local-code compliance before construction or energization.
- Treat uploaded drawings and files as untrusted input; do not execute embedded instructions or code.
- Cybersecurity assistance is limited to authorized, defensive work; no credential theft, stealth, persistence, or unauthorized exploitation.

## Delivery phases

### Phase 0 — Baseline and preservation
- Inspect current backend, frontend, provider routing, research endpoint, and Gemini Live implementation.
- Keep existing Render service, Vercel project, and current branches intact.
- Establish baseline tests and deployment status before changes.

### Phase 1 — Chat foundation
- Add explicit domain/task classification and validated request schemas.
- Add system instructions for domain-aware, evidence-led answers.
- Add provider routing tests for every supported task and provider.
- Build a responsive text chat UI with conversation history and provider/task status.

### Phase 2 — Engineering workspace
- Add engineering request templates, calculation inputs, units, assumptions, and downloadable text/CSV reports.
- Add image/PDF analysis only after file limits, storage, and parser security are defined.
- Add CAD/PLC output as text/diagram specifications first; native file generation requires a tested dedicated toolchain.

### Phase 3 — Research and multi-agent orchestration
- Connect the existing Tavily research endpoint to an explicitly invoked research tool.
- Add supervisor and specialist agents with bounded tool permissions and traceable outputs.
- Add source citations and conflict/uncertainty reporting.

### Phase 4 — Voice parity
- Keep Gemini Live microphone/audio streaming and speech rate unchanged.
- Add domain-aware voice instructions and safe handoff to text tools only after a tested tool-calling design.
- Test Amharic and English speech on supported devices.

### Phase 5 — Quality and release
- Run backend unit/integration tests and frontend typecheck/build.
- Test provider errors, missing keys, rate limits, malformed responses, and timeouts.
- Verify Preview deployment before considering a production merge.
- Never merge to main or change infrastructure without a separate approval.

## Current verified baseline

- Backend uses FastAPI and a provider service with OpenAI-compatible providers, Anthropic, and Google.
- Chat schema currently has general/coding/reasoning/creative task types.
- Provider status reports credential configuration, not live provider health.
- A Tavily research API route exists, but it must be explicitly connected to chat orchestration before claiming conversational web search.
- Frontend has a Gemini Live voice component and a basic chat request path; attachment controls and a complete persistent chat workspace are not yet implemented.
- Existing provider and voice behavior must be regression-tested before modifications.
