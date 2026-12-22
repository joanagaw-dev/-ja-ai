from datetime import datetime, timedelta, timezone

from fastapi import APIRouter, Header, HTTPException
from google import genai

from app.core.config import get_settings

router = APIRouter(prefix="/live", tags=["gemini-live"])

SYSTEM_INSTRUCTION = """
You are JA Robot, the conversational voice assistant of ጃJa AI.
Start politely and naturally. Detect the user's spoken language automatically.
Understand and respond in Amharic, English, or mixed Amharic-English, matching
the language and code-switching style the user uses. Be clear, helpful, accurate,
and concise. If a request is unclear, ask one short clarifying question.
Never claim an action was completed unless it actually was.
""".strip()


@router.post("/token", summary="Create a short-lived Gemini Live session token")
def create_live_token(origin: str | None = Header(default=None)) -> dict[str, str]:
    settings = get_settings()
    allowed_origins = {
        item.strip().rstrip("/")
        for item in (settings.web_origins or settings.web_origin).split(",")
        if item.strip()
    }
    if not origin or origin.rstrip("/") not in allowed_origins:
        raise HTTPException(status_code=403, detail="Origin is not allowed.")

    if not settings.google_ai_api_key:
        raise HTTPException(status_code=503, detail="Gemini API is not configured on the server.")

    now = datetime.now(timezone.utc)
    expires_at = now + timedelta(minutes=30)
    new_session_expires_at = now + timedelta(minutes=1)

    try:
        client = genai.Client(
            api_key=settings.google_ai_api_key,
            http_options={"api_version": "v1alpha"},
        )
        token = client.auth_tokens.create(
            config={
                "uses": 1,
                "expire_time": expires_at,
                "new_session_expire_time": new_session_expires_at,
                "live_connect_constraints": {
                    "model": f"models/{settings.google_live_model}",
                    "config": {
                        "response_modalities": ["AUDIO"],
                        "system_instruction": SYSTEM_INSTRUCTION,
                        "speech_config": {
                            "voice_config": {
                                "prebuilt_voice_config": {"voice_name": "Orus"}
                            }
                        },
                        "input_audio_transcription": {},
                        "output_audio_transcription": {},
                    },
                },
                "http_options": {"api_version": "v1alpha"},
            }
        )
    except Exception as exc:
        # Do not expose provider diagnostics or credentials to the browser.
        raise HTTPException(status_code=502, detail="Could not create a Gemini Live session.") from exc

    return {
        "token": token.name,
        "model": settings.google_live_model,
        "expires_at": expires_at.isoformat(),
        "voice": "Orus",
        "voice_style": "Firm",
    }
