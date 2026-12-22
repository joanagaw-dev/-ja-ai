from fastapi.testclient import TestClient

from app.api.v1 import chat as chat_route
from app.main import app

client = TestClient(app)


def test_frontend_chat_contract_returns_content(monkeypatch) -> None:
    def fake_select_provider(settings, requested, task_type):
        assert requested == "auto"
        assert task_type == "general"
        return "openai", "auto"

    async def fake_generate(**kwargs):
        assert kwargs["provider"] == "openai"
        assert kwargs["messages"][0].content == "Hello JA Robot"
        return "Hello! How can I help?", "test-model"

    monkeypatch.setattr(chat_route, "select_provider", fake_select_provider)
    monkeypatch.setattr(chat_route, "generate", fake_generate)

    response = client.post(
        "/api/v1/chat",
        json={
            "provider": "auto",
            "task_type": "general",
            "messages": [{"role": "user", "content": "Hello JA Robot"}],
        },
    )

    assert response.status_code == 200
    assert response.json() == {
        "provider": "openai",
        "model": "test-model",
        "content": "Hello! How can I help?",
        "routing_mode": "auto",
    }
