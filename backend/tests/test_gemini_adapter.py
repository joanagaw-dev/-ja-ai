"""Gemini adapter tests use HTTPX MockTransport; no external API calls."""
import asyncio
import json

import httpx
import pytest

from app.gemini_adapter import GeminiAdapter
from app.provider_errors import ProviderRoutingError
from app.provider_router import ProviderName, build_default_router


def test_gemini_adapter_sends_key_in_header_and_parses_text():
    seen = {}

    def handler(request: httpx.Request) -> httpx.Response:
        seen["url"] = str(request.url)
        seen["key"] = request.headers.get("x-goog-api-key")
        seen["body"] = json.loads(request.content)
        return httpx.Response(
            200,
            json={
                "candidates": [
                    {"content": {"parts": [{"text": "Hello "}, {"text": "from Gemini"}]}}
                ]
            },
        )

    adapter = GeminiAdapter(transport=httpx.MockTransport(handler))
    result = asyncio.run(
        adapter.generate(api_key="private-test-key", message="Hi", model="gemini-test")
    )

    assert result == "Hello from Gemini"
    assert seen["key"] == "private-test-key"
    assert "private-test-key" not in seen["url"]
    assert seen["url"].endswith("/models/gemini-test:generateContent")
    assert seen["body"]["contents"][0]["parts"][0]["text"] == "Hi"


def test_gemini_adapter_rejects_invalid_model_name_before_request():
    adapter = GeminiAdapter(transport=httpx.MockTransport(lambda request: httpx.Response(200)))
    with pytest.raises(ProviderRoutingError, match="model name is invalid"):
        asyncio.run(
            adapter.generate(
                api_key="private-test-key", message="Hi", model="../bad/model"
            )
        )


def test_gemini_adapter_sanitizes_provider_http_errors():
    def handler(request: httpx.Request) -> httpx.Response:
        return httpx.Response(429, json={"error": {"message": "sensitive provider detail"}})

    adapter = GeminiAdapter(transport=httpx.MockTransport(handler))
    with pytest.raises(ProviderRoutingError, match="Check provider configuration and quota"):
        asyncio.run(adapter.generate(api_key="private-test-key", message="Hi", model=None))


def test_default_router_registers_only_configured_gemini_adapter():
    empty = build_default_router(environ={})
    configured = build_default_router(
        environ={"GOOGLE_AI_API_KEY": "private-test-key"}
    )
    assert empty.available_providers() == []
    assert configured.available_providers() == ["gemini"]
    assert configured.select("gemini") is ProviderName.GEMINI
