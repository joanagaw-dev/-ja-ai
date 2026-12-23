from fastapi.testclient import TestClient

from app.api.v1 import research as research_api
from app.core.config import get_settings
from app.main import app

client = TestClient(app)


def test_research_requires_server_side_api_key(monkeypatch) -> None:
    settings = get_settings()
    monkeypatch.setattr(settings, "tavily_api_key", None)

    response = client.post(
        "/api/v1/research/search",
        json={"query": "latest AI safety research"},
    )

    assert response.status_code == 503
    assert "not configured" in response.json()["detail"]


def test_research_returns_sources_without_generated_answer(monkeypatch) -> None:
    settings = get_settings()
    monkeypatch.setattr(settings, "tavily_api_key", "test-secret")

    class MockResponse:
        def raise_for_status(self) -> None:
            return None

        def json(self) -> dict:
            return {
                "results": [
                    {
                        "title": "Example source",
                        "url": "https://example.com/article",
                        "content": "A factual source excerpt.",
                        "score": 0.92,
                        "published_date": "2026-12-20",
                    }
                ]
            }

    class MockClient:
        def __init__(self, *args, **kwargs) -> None:
            pass

        async def __aenter__(self):
            return self

        async def __aexit__(self, *args) -> None:
            return None

        async def post(self, url, headers, json):
            assert url == "https://api.tavily.com/search"
            assert headers["Authorization"] == "Bearer test-secret"
            assert json["include_answer"] is False
            return MockResponse()

    monkeypatch.setattr(research_api.httpx, "AsyncClient", MockClient)

    response = client.post(
        "/api/v1/research/search",
        json={"query": "latest AI safety research"},
    )

    assert response.status_code == 200
    body = response.json()
    assert body["source_count"] == 1
    assert body["sources"][0]["url"] == "https://example.com/article"
    assert "answer" not in body
