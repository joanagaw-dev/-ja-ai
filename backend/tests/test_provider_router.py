"""Tests for secure provider selection without live provider calls."""
import pytest

from app.provider_router import (
    DEFAULT_ORDER,
    ProviderName,
    ProviderRouter,
    ProviderRoutingError,
)


class FakeAdapter:
    async def generate(self, *, api_key: str, message: str, model: str | None) -> str:
        assert api_key == "server-secret"
        return f"{model or 'default'}: {message}"


def test_auto_selects_first_configured_provider_with_adapter():
    router = ProviderRouter(
        environ={"ANTHROPIC_API_KEY": "server-secret", "OPENAI_API_KEY": "server-secret"},
        adapters={
            ProviderName.ANTHROPIC: FakeAdapter(),
            ProviderName.OPENAI: FakeAdapter(),
        },
    )
    assert router.select() is ProviderName.OPENAI


def test_manual_selection_uses_requested_provider():
    router = ProviderRouter(
        environ={"DEEPSEEK_API_KEY": "server-secret"},
        adapters={ProviderName.DEEPSEEK: FakeAdapter()},
    )
    assert router.select("deepseek") is ProviderName.DEEPSEEK


def test_rejects_unknown_provider():
    router = ProviderRouter(environ={}, adapters={})
    with pytest.raises(ProviderRoutingError, match="not supported"):
        router.select("unknown")


def test_rejects_provider_without_key():
    router = ProviderRouter(
        environ={}, adapters={ProviderName.GROK: FakeAdapter()}
    )
    with pytest.raises(ProviderRoutingError, match="not configured"):
        router.select("grok")


def test_rejects_provider_without_adapter_even_if_key_exists():
    router = ProviderRouter(environ={"OPENAI_API_KEY": "server-secret"})
    with pytest.raises(ProviderRoutingError, match="not ready"):
        router.select("openai")


def test_auto_fails_closed_when_no_adapter_is_ready():
    router = ProviderRouter(
        environ={"OPENAI_API_KEY": "server-secret"},
        adapters={},
    )
    with pytest.raises(ProviderRoutingError, match="No AI provider"):
        router.select()


@pytest.mark.asyncio
async def test_generate_passes_secret_only_to_server_adapter():
    router = ProviderRouter(
        environ={"XAI_API_KEY": "server-secret"},
        adapters={ProviderName.GROK: FakeAdapter()},
    )
    provider, response = await router.generate(
        message="hello", requested="grok", model="grok-test"
    )
    assert provider is ProviderName.GROK
    assert response == "grok-test: hello"


def test_all_five_providers_are_supported_by_contract():
    assert {item.value for item in DEFAULT_ORDER} == {
        "openai", "anthropic", "gemini", "grok", "deepseek"
    }
