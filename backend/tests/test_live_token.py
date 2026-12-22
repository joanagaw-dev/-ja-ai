from types import SimpleNamespace

from fastapi.testclient import TestClient

from app.api.v1 import live as live_route
from app.main import app

client = TestClient(app)


def test_live_token_rejects_unapproved_origin(monkeypatch) -> None:
    monkeypatch.setattr(
        live_route,
        "get_settings",
        lambda: SimpleNamespace(
            web_origin="https://ja-ai-preview.example",
            web_origins=None,
            google_ai_api_key="test-key",
            google_live_model="gemini-3.8-live",
        ),
    )

    response = client.post(
        "/api/v1/live/token",
        headers={"Origin": "https://attacker.example"},
    )

    assert response.status_code == 403


def test_live_token_requires_google_api_key(monkeypatch) -> None:
    monkeypatch.setattr(
        live_route,
        "get_settings",
        lambda: SimpleNamespace(
            web_origin="https://ja-ai-preview.example",
            web_origins=None,
            google_ai_api_key=None,
            google_live_model="gemini-3.8-live",
        ),
    )

    response = client.post(
        "/api/v1/live/token",
        headers={"Origin": "https://ja-ai-preview.example"},
    )

    assert response.status_code == 503


def test_live_token_issues_single_use_short_lived_token(monkeypatch) -> None:
    captured: dict = {}

    class FakeTokens:
        def create(self, *, config):
            captured["config"] = config
            return SimpleNamespace(name="auth_tokens/test-ephemeral-token")

    class FakeClient:
        def __init__(self, *, api_key, http_options):
            captured["api_key"] = api_key
            captured["http_options"] = http_options
            self.auth_tokens = FakeTokens()

    monkeypatch.setattr(live_route.genai, "Client", FakeClient)
    monkeypatch.setattr(
        live_route,
        "get_settings",
        lambda: SimpleNamespace(
            web_origin="https://ja-ai-preview.example",
            web_origins="https://ja-ai-preview.example,https://ja-ai.vercel.app",
            google_ai_api_key="server-only-test-key",
            google_live_model="gemini-3.8-live",
        ),
    )

    response = client.post(
        "/api/v1/live/token",
        headers={"Origin": "https://ja-ai-preview.example"},
    )

    assert response.status_code == 200
    body = response.json()
    assert body["token"] == "auth_tokens/test-ephemeral-token"
    assert body["model"] == "gemini-3.8-live"
    assert body["voice"] == "Orus"
    assert captured["api_key"] == "server-only-test-key"
    assert captured["http_options"] == {"api_version": "v1alpha"}
    config = captured["config"]
    assert config["uses"] == 1
    assert config["live_connect_constraints"]["model"] == "models/gemini-3.8-live"
    assert config["live_connect_constraints"]["config"]["response_modalities"] == ["AUDIO"]
