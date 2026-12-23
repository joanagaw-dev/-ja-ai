"""Tests for Firebase-backed API authentication."""

from fastapi.testclient import TestClient

from app import auth
from app.main import app

client = TestClient(app)


def test_auth_me_requires_bearer_token() -> None:
    response = client.get("/api/v1/auth/me")

    assert response.status_code == 401
    assert response.json()["detail"] == "Authentication required."


def test_auth_me_returns_verified_uid(monkeypatch) -> None:
    monkeypatch.setattr(
        auth,
        "verify_firebase_token",
        lambda token: {"uid": "test-user-123"},
    )

    response = client.get(
        "/api/v1/auth/me",
        headers={"Authorization": "Bearer test-id-token"},
    )

    assert response.status_code == 200
    assert response.json() == {"uid": "test-user-123"}


def test_auth_me_rejects_invalid_identity(monkeypatch) -> None:
    monkeypatch.setattr(auth, "verify_firebase_token", lambda token: {"sub": "wrong-claim"})

    response = client.get(
        "/api/v1/auth/me",
        headers={"Authorization": "Bearer test-id-token"},
    )

    assert response.status_code == 401
    assert response.json()["detail"] == "Invalid authentication identity."
