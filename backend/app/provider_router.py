"""Server-side provider selection contracts for the ጃJa AI router.

This module deliberately contains no provider SDK calls. Concrete adapters are
registered by the application only after server-side credentials and provider
integrations have been configured.
"""
from __future__ import annotations

import os
from dataclasses import dataclass
from enum import Enum
from typing import Mapping, Protocol

from app.gemini_adapter import GeminiAdapter


class ProviderName(str, Enum):
    OPENAI = "openai"
    ANTHROPIC = "anthropic"
    GEMINI = "gemini"
    GROK = "grok"
    DEEPSEEK = "deepseek"


ENV_KEYS: dict[ProviderName, str] = {
    ProviderName.OPENAI: "OPENAI_API_KEY",
    ProviderName.ANTHROPIC: "ANTHROPIC_API_KEY",
    ProviderName.GEMINI: "GOOGLE_AI_API_KEY",
    ProviderName.GROK: "XAI_API_KEY",
    ProviderName.DEEPSEEK: "DEEPSEEK_API_KEY",
}

DEFAULT_ORDER = (
    ProviderName.OPENAI,
    ProviderName.ANTHROPIC,
    ProviderName.GEMINI,
    ProviderName.GROK,
    ProviderName.DEEPSEEK,
)


@dataclass(frozen=True)
class ProviderCredential:
    """Credential presence only; secret values never leave this module."""

    configured: bool


class ProviderAdapter(Protocol):
    async def generate(self, *, api_key: str, message: str, model: str | None) -> str:
        """Return one provider response without exposing credentials."""


class ProviderRoutingError(RuntimeError):
    """Safe, user-facing provider routing failure."""


class ProviderRouter:
    def __init__(
        self,
        *,
        environ: Mapping[str, str] | None = None,
        adapters: Mapping[ProviderName, ProviderAdapter] | None = None,
        default_provider: str | None = None,
    ) -> None:
        env = os.environ if environ is None else environ
        self._keys = {
            provider: env.get(env_key, "").strip()
            for provider, env_key in ENV_KEYS.items()
        }
        self._adapters = dict(adapters or {})
        self._default_provider = (
            default_provider or env.get("DEFAULT_AI_PROVIDER", "auto")
        ).strip().lower()

    def available_providers(self) -> list[str]:
        """Providers with both a server-side key and a registered adapter."""
        return [
            provider.value
            for provider in DEFAULT_ORDER
            if self._keys[provider] and provider in self._adapters
        ]

    def select(self, requested: str | None = None) -> ProviderName:
        choice = (requested or self._default_provider or "auto").strip().lower()
        if choice == "auto":
            for provider in DEFAULT_ORDER:
                if self._keys[provider] and provider in self._adapters:
                    return provider
            raise ProviderRoutingError("No AI provider is configured and ready.")

        try:
            provider = ProviderName(choice)
        except ValueError as exc:
            raise ProviderRoutingError("The requested AI provider is not supported.") from exc

        if not self._keys[provider]:
            raise ProviderRoutingError("The requested AI provider is not configured.")
        if provider not in self._adapters:
            raise ProviderRoutingError("The requested AI provider is not ready.")
        return provider

    async def generate(
        self, *, message: str, requested: str | None = None, model: str | None = None
    ) -> tuple[ProviderName, str]:
        provider = self.select(requested)
        response = await self._adapters[provider].generate(
            api_key=self._keys[provider], message=message, model=model
        )
        return provider, response



def build_default_router(
    *, environ: Mapping[str, str] | None = None
) -> ProviderRouter:
    """Build the production router with only configured, implemented adapters."""
    env = os.environ if environ is None else environ
    adapters: dict[ProviderName, ProviderAdapter] = {}
    if env.get(ENV_KEYS[ProviderName.GEMINI], "").strip():
        adapters[ProviderName.GEMINI] = GeminiAdapter(
            default_model=env.get("GEMINI_MODEL", "gemini-2.5-flash").strip()
            or "gemini-2.5-flash"
        )
    return ProviderRouter(environ=env, adapters=adapters)
