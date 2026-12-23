"""Google Gemini REST adapter; credentials stay server-side."""
from __future__ import annotations

import re

import httpx

from app.provider_router import ProviderRoutingError


class GeminiAdapter:
    """Minimal async Gemini generateContent adapter using server-side API keys."""

    def __init__(
        self,
        *,
        base_url: str = "https://generativelanguage.googleapis.com/v1beta",
        default_model: str = "gemini-2.5-flash",
        timeout_seconds: float = 30.0,
        transport: httpx.AsyncBaseTransport | None = None,
    ) -> None:
        self._base_url = base_url.rstrip("/")
        self._default_model = default_model
        self._timeout_seconds = timeout_seconds
        self._transport = transport

    async def generate(
        self, *, api_key: str, message: str, model: str | None
    ) -> str:
        selected_model = model or self._default_model
        if not re.fullmatch(r"[A-Za-z0-9._-]{1,120}", selected_model):
            raise ProviderRoutingError("The requested Gemini model name is invalid.")

        url = f"{self._base_url}/models/{selected_model}:generateContent"
        payload = {
            "contents": [{"role": "user", "parts": [{"text": message}]}],
            "generationConfig": {"temperature": 0.7},
        }
        try:
            async with httpx.AsyncClient(
                timeout=self._timeout_seconds, transport=self._transport
            ) as client:
                response = await client.post(
                    url,
                    headers={
                        "x-goog-api-key": api_key,
                        "content-type": "application/json",
                    },
                    json=payload,
                )
                response.raise_for_status()
                data = response.json()
        except httpx.TimeoutException as exc:
            raise ProviderRoutingError("Gemini request timed out. Please try again.") from exc
        except httpx.HTTPStatusError as exc:
            raise ProviderRoutingError(
                "Gemini could not complete the request. Check provider configuration and quota."
            ) from exc
        except (httpx.HTTPError, ValueError) as exc:
            raise ProviderRoutingError("Gemini is temporarily unavailable.") from exc

        try:
            parts = data["candidates"][0]["content"]["parts"]
            answer = "".join(
                part["text"] for part in parts if isinstance(part.get("text"), str)
            ).strip()
        except (KeyError, IndexError, TypeError, AttributeError) as exc:
            raise ProviderRoutingError("Gemini returned an unexpected response.") from exc

        if not answer:
            raise ProviderRoutingError("Gemini returned an empty response.")
        return answer
