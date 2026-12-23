from app.core.config import Settings
from app.services.providers import configured, select_provider


def test_all_six_provider_statuses_are_reported() -> None:
    settings = Settings(
        openai_api_key="openai-secret",
        anthropic_api_key="anthropic-secret",
        google_ai_api_key="google-secret",
        xai_api_key="xai-secret",
        deepseek_api_key="deepseek-secret",
        openrouter_api_key="openrouter-secret",
    )
    assert configured(settings) == {
        "openai": True,
        "anthropic": True,
        "google": True,
        "xai": True,
        "deepseek": True,
        "openrouter": True,
    }


def test_auto_router_uses_task_preference_and_only_configured_provider() -> None:
    settings = Settings(deepseek_api_key="deepseek-secret")
    provider, mode = select_provider(settings, "auto", "coding")
    assert provider == "deepseek"
    assert mode == "auto"


def test_engineering_task_types_route_to_configured_provider() -> None:
    settings = Settings(google_ai_api_key="google-secret")
    for task in ("electrical", "industrial", "cad", "plc", "network", "cybersecurity", "software", "research"):
        provider, mode = select_provider(settings, "auto", task)
        assert provider == "google"
        assert mode == "auto"


def test_manual_provider_selection_is_preserved() -> None:
    settings = Settings(xai_api_key="xai-secret")
    provider, mode = select_provider(settings, "xai", "general")
    assert provider == "xai"
    assert mode == "manual"
