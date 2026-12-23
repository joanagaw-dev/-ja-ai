import asyncio

from fastapi import HTTPException

from app.core.config import Settings
from app.schemas.chat import ChatMessage
from app.services import providers


def test_openrouter_is_reported_as_configured() -> None:
    settings = Settings(openrouter_api_key="test-secret")

    assert providers.configured(settings)["openrouter"] is True
    assert providers.select_provider(settings, "openrouter", "general") == (
        "openrouter",
        "manual",
    )


def test_openrouter_can_be_selected_automatically() -> None:
    settings = Settings(openrouter_api_key="test-secret")

    provider, mode = providers.select_provider(settings, "auto", "general")

    assert provider == "openrouter"
    assert mode == "auto"


def test_openrouter_manual_selection_requires_key() -> None:
    settings = Settings()

    try:
        providers.select_provider(settings, "openrouter", "general")
    except HTTPException as exc:
        assert exc.status_code == 503
        assert "not configured" in exc.detail
    else:
        raise AssertionError("Expected an HTTP 503 for an unconfigured OpenRouter key.")


def test_openrouter_chat_completion_uses_compatible_api(monkeypatch) -> None:
    settings = Settings(openrouter_api_key="test-secret")
    captured = {}

    class MockResponse:
        def raise_for_status(self) -> None:
            return None

        def json(self) -> dict:
            return {"choices": [{"message": {"content": "Hello from OpenRouter"}}]}

    class MockClient:
        def __init__(self, *args, **kwargs) -> None:
            pass

        async def __aenter__(self):
            return self

        async def __aexit__(self, *args) -> None:
            return None

        async def post(self, url, headers, json):
            captured.update({"url": url, "headers": headers, "json": json})
            return MockResponse()

    monkeypatch.setattr(providers.httpx, "AsyncClient", MockClient)

    content, model = asyncio.run(
        providers.generate(
            settings=settings,
            provider="openrouter",
            messages=[ChatMessage(role="user", content="Say hello")],
            max_tokens=100,
        )
    )

    assert captured["url"] == "https://openrouter.ai/api/v1/chat/completions"
    assert captured["headers"]["Authorization"] == "Bearer test-secret"
    assert captured["json"]["model"] == "openrouter/free"
    assert content == "Hello from OpenRouter"
    assert model == "openrouter/free"
