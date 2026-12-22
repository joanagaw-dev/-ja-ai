from fastapi.testclient import TestClient

from app.main import app

client = TestClient(app)


def test_health_endpoint_returns_ok() -> None:
    response = client.get("/api/v1/health")

    assert response.status_code == 200
    assert response.json() == {"status": "ok", "service": "jaja-ai-api"}


def test_provider_status_does_not_expose_secrets() -> None:
    response = client.get("/api/v1/models/providers")

    assert response.status_code == 200
    body = response.json()
    assert body["routing_mode"] == "hybrid"
    assert "providers" in body
    assert all("api_key" not in provider for provider in body["providers"])
    assert all("credentials_configured" in provider for provider in body["providers"])
