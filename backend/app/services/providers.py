import httpx
from fastapi import HTTPException

from app.core.config import Settings
from app.schemas.chat import ChatMessage, ProviderId, TaskType


OPENAI_COMPATIBLE = {
    "openai": ("https://api.openai.com/v1", "openai_model", "openai_api_key"),
    "xai": ("https://api.x.ai/v1", "xai_model", "xai_api_key"),
    "deepseek": ("https://api.deepseek.com/v1", "deepseek_model", "deepseek_api_key"),
    "openrouter": ("https://openrouter.ai/api/v1", "openrouter_model", "openrouter_api_key"),
}

GENERAL_ORDER: tuple[ProviderId, ...] = (
    "openai", "google", "anthropic", "deepseek", "openrouter", "xai"
)
AUTO_ORDER: dict[TaskType, tuple[ProviderId, ...]] = {
    "general": GENERAL_ORDER,
    "coding": ("deepseek", "openai", "openrouter", "xai", "anthropic", "google"),
    "reasoning": ("anthropic", "openai", "deepseek", "openrouter", "google", "xai"),
    "creative": ("openai", "google", "anthropic", "openrouter", "xai", "deepseek"),
    "electrical": ("openai", "anthropic", "google", "deepseek", "openrouter", "xai"),
    "industrial": ("openai", "anthropic", "google", "deepseek", "openrouter", "xai"),
    "cad": ("openai", "anthropic", "google", "deepseek", "openrouter", "xai"),
    "plc": ("openai", "deepseek", "anthropic", "google", "openrouter", "xai"),
    "network": ("openai", "deepseek", "anthropic", "google", "openrouter", "xai"),
    "cybersecurity": ("openai", "anthropic", "deepseek", "google", "openrouter", "xai"),
    "software": ("deepseek", "openai", "anthropic", "google", "openrouter", "xai"),
    "research": ("openai", "anthropic", "google", "deepseek", "openrouter", "xai"),
}


def configured(settings: Settings) -> dict[str, bool]:
    return {
        "openai": bool(settings.openai_api_key),
        "anthropic": bool(settings.anthropic_api_key),
        "google": bool(settings.google_ai_api_key),
        "xai": bool(settings.xai_api_key),
        "deepseek": bool(settings.deepseek_api_key),
        "openrouter": bool(settings.openrouter_api_key),
    }


def select_provider(
    settings: Settings, requested: str, task_type: TaskType
) -> tuple[ProviderId, str]:
    available = configured(settings)
    if requested != "auto":
        if not available.get(requested, False):
            raise HTTPException(status_code=503, detail=f"Provider '{requested}' is not configured.")
        return requested, "manual"  # type: ignore[return-value]

    for provider in AUTO_ORDER[task_type]:
        if available[provider]:
            return provider, "auto"
    raise HTTPException(status_code=503, detail="No AI provider is configured on the server.")


async def generate(
    settings: Settings,
    provider: ProviderId,
    messages: list[ChatMessage],
    max_tokens: int,
    model_override: str | None = None,
) -> tuple[str, str]:
    timeout = httpx.Timeout(45.0, connect=10.0)
    try:
        async with httpx.AsyncClient(timeout=timeout) as client:
            if provider in OPENAI_COMPATIBLE:
                base_url, model_attr, key_attr = OPENAI_COMPATIBLE[provider]
                model = model_override or getattr(settings, model_attr)
                response = await client.post(
                    f"{base_url}/chat/completions",
                    headers={"Authorization": f"Bearer {getattr(settings, key_attr)}"},
                    json={
                        "model": model,
                        "messages": [item.model_dump() for item in messages],
                        "max_tokens": max_tokens,
                    },
                )
                response.raise_for_status()
                data = response.json()
                return data["choices"][0]["message"]["content"], model

            if provider == "anthropic":
                model = model_override or settings.anthropic_model
                system = "\\n\\n".join(m.content for m in messages if m.role == "system")
                conversation = [
                    {"role": m.role, "content": m.content}
                    for m in messages if m.role != "system"
                ]
                payload: dict[str, object] = {
                    "model": model, "messages": conversation, "max_tokens": max_tokens
                }
                if system:
                    payload["system"] = system
                response = await client.post(
                    "https://api.anthropic.com/v1/messages",
                    headers={
                        "x-api-key": settings.anthropic_api_key or "",
                        "anthropic-version": "2023-06-01",
                        "content-type": "application/json",
                    },
                    json=payload,
                )
                response.raise_for_status()
                data = response.json()
                return "".join(
                    block.get("text", "") for block in data.get("content", [])
                    if block.get("type") == "text"
                ), model

            model = model_override or settings.google_model
            contents = []
            system_parts = []
            for message in messages:
                if message.role == "system":
                    system_parts.append(message.content)
                else:
                    contents.append({
                        "role": "model" if message.role == "assistant" else "user",
                        "parts": [{"text": message.content}],
                    })
            payload = {"contents": contents, "generationConfig": {"maxOutputTokens": max_tokens}}
            if system_parts:
                payload["systemInstruction"] = {"parts": [{"text": "\\n\\n".join(system_parts)}]}
            response = await client.post(
                f"https://generativelanguage.googleapis.com/v1beta/models/{model}:generateContent",
                headers={"x-goog-api-key": settings.google_ai_api_key or ""},
                json=payload,
            )
            response.raise_for_status()
            data = response.json()
            parts = data["candidates"][0]["content"]["parts"]
            return "".join(part.get("text", "") for part in parts), model
    except httpx.TimeoutException as exc:
        raise HTTPException(status_code=504, detail="AI provider request timed out.") from exc
    except httpx.HTTPStatusError as exc:
        raise HTTPException(
            status_code=502, detail=f"AI provider returned HTTP {exc.response.status_code}."
        ) from exc
    except (KeyError, IndexError, TypeError, ValueError) as exc:
        raise HTTPException(status_code=502, detail="AI provider returned an invalid response.") from exc
    except httpx.HTTPError as exc:
        raise HTTPException(status_code=502, detail="AI provider connection failed.") from exc
