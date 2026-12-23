from functools import lru_cache

from pydantic_settings import BaseSettings, SettingsConfigDict


class Settings(BaseSettings):
    app_env: str = "development"
    app_name: str = "ጃJa AI API"
    api_v1_prefix: str = "/api/v1"
    web_origin: str = "http://localhost:3000"
    web_origins: str | None = None

    openai_api_key: str | None = None
    anthropic_api_key: str | None = None
    google_ai_api_key: str | None = None
    xai_api_key: str | None = None
    deepseek_api_key: str | None = None
    openrouter_api_key: str | None = None
    tavily_api_key: str | None = None

    openai_model: str = "gpt-4.1-mini"
    anthropic_model: str = "claude-sonnet-4-5"
    google_model: str = "gemini-2.5-flash"
    google_live_model: str = "gemini-3.8-live"
    xai_model: str = "grok-4.7"
    deepseek_model: str = "deepseek-chat"
    openrouter_model: str = "openrouter/free"

    model_config = SettingsConfigDict(
        env_file=".env",
        env_file_encoding="utf-8",
        extra="ignore",
        case_sensitive=False,
    )


@lru_cache
def get_settings() -> Settings:
    return Settings()
