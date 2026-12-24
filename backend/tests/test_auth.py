"""Tests for Firebase-backed API authentication."""

from fastapi.testclient import TestClient

from app import auth
from app.main import app

client = TestClient(app)


def test_auth_me_requires_bearer_token() -> None:
    response = client.get("/api/v1/auth/me")

    assert response.status_code == 401
    assert response.json()["detail"] == "Authentication required."


def test_auth_me_returns_verified_project_scoped_identity(monkeypatch) -> None:
    monkeypatch.setattr(
        auth,
        "verify_firebase_token",
        lambda token: {"uid": "test-user-123", "firebase_project_id": "project-one"},
    )

    response = client.get(
        "/api/v1/auth/me",
        headers={"Authorization": "Bearer test-id-token"},
    )

    assert response.status_code == 200
    assert response.json() == {
        "uid": "test-user-123",
        "firebase_project_id": "project-one",
        "identity_key": "project-one:test-user-123",
    }


def test_auth_me_rejects_missing_uid(monkeypatch) -> None:
    monkeypatch.setattr(
        auth,
        "verify_firebase_token",
        lambda token: {"firebase_project_id": "project-one"},
    )

    response = client.get(
        "/api/v1/auth/me",
        headers={"Authorization": "Bearer test-id-token"},
    )

    assert response.status_code == 401
    assert response.json()["detail"] == "Invalid authentication identity."


def test_configured_firebase_projects_supports_two_projects(monkeypatch) -> None:
    monkeypatch.setenv("FIREBASE_PROJECT_IDS", "project-one, project-two")
    monkeypatch.setenv("FIREBASE_PRIMARY_PROJECT_ID", "project-one")

    projects, primary = auth.configured_firebase_projects()

    assert projects == ["project-one", "project-two"]
    assert primary == "project-one"


def test_primary_project_must_be_allowlisted(monkeypatch) -> None:
    from fastapi import HTTPException

    monkeypatch.setenv("FIREBASE_PROJECT_IDS", "project-one,project-two")
    monkeypatch.setenv("FIREBASE_PRIMARY_PROJECT_ID", "unlisted-project")

    try:
        auth.configured_firebase_projects()
        assert False, "Expected invalid primary project configuration"
    except HTTPException as exc:
        assert exc.status_code == 503
