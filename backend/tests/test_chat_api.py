"""API tests for authenticated chat routing without live provider calls."""
import pytest
from fastapi.testclient import TestClient

import app.main as main
from app.auth import get_current_user
from app.main import app
from app.provider_router import ProviderName, ProviderRouter


class FakeAdapter:
    async def generate(self, *, api_key: str, message: str, model: str | None) -> str:
        assert api_key == "test-secret"
        return f"reply:{message}"


@pytest.fixture
def client():
    previous_overrides = app.dependency_overrides.copy()
    app.dependency_overrides[get_current_user] = lambda: {"uid": "chat-test-user"}
    with TestClient(app) as test_client:
        yield test_client
    app.dependency_overrides.clear()
    app.dependency_overrides.update(previous_overrides)


def test_provider_list_excludes_unavailable_providers(client, monkeypatch):
    monkeypatch.setattr(main, "provider_router", ProviderRouter(environ={}, adapters={}))
    response = client.get("/api/v1/ai/providers")
    assert response.status_code == 200
    assert response.json() == {"providers": []}


def test_chat_returns_safe_503_when_no_adapter_is_ready(client, monkeypatch):
    monkeypatch.setattr(main, "provider_router", ProviderRouter(environ={}, adapters={}))
    response = client.post("/api/v1/chat", json={"message": "Hello"})
    assert response.status_code == 503
    assert response.json()["detail"] == "No AI provider is configured and ready."


def test_chat_uses_server_adapter_and_returns_selected_provider(client, monkeypatch):
    router = ProviderRouter(
        environ={"OPENAI_API_KEY": "test-secret"},
        adapters={ProviderName.OPENAI: FakeAdapter()},
    )
    monkeypatch.setattr(main, "provider_router", router)
    response = client.post(
        "/api/v1/chat",
        json={"message": "  Hello JAJa  ", "provider": "openai", "model": "test-model"},
    )
    assert response.status_code == 200
    assert response.json() == {"provider": "openai", "message": "reply:Hello JAJa"}
