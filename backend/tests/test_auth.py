"""Tests for Firebase-backed API authentication."""

from fastapi import HTTPException
from fastapi.testclient import TestClient
from google.auth import exceptions as google_auth_exceptions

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
    monkeypatch.setenv("FIREBASE_PROJECT_IDS", "project-one,project-two")
    monkeypatch.setenv("FIREBASE_PRIMARY_PROJECT_ID", "unlisted-project")
    try:
        auth.configured_firebase_projects()
        assert False, "Expected invalid primary project configuration"
    except HTTPException as exc:
        assert exc.status_code == 503


def test_token_verification_tries_allowlisted_projects_and_sets_uid(monkeypatch) -> None:
    monkeypatch.setenv("FIREBASE_PROJECT_IDS", "project-one,project-two")
    monkeypatch.setenv("FIREBASE_PRIMARY_PROJECT_ID", "project-one")
    calls = []

    def fake_verify(token, request, audience, clock_skew_in_seconds):
        calls.append(audience)
        if audience == "project-one":
            raise google_auth_exceptions.InvalidValue("wrong audience")
        return {"sub": "firebase-user", "auth_time": 100, "aud": "project-two"}

    monkeypatch.setattr(auth.google_id_token, "verify_firebase_token", fake_verify)
    monkeypatch.setattr(auth.time, "time", lambda: 200)

    claims = auth.verify_firebase_token("signed-token")

    assert calls == ["project-one", "project-two"]
    assert claims["uid"] == "firebase-user"
    assert claims["firebase_project_id"] == "project-two"


def test_invalid_auth_time_is_rejected(monkeypatch) -> None:
    monkeypatch.setenv("FIREBASE_PROJECT_IDS", "project-one")
    monkeypatch.setenv("FIREBASE_PRIMARY_PROJECT_ID", "project-one")
    monkeypatch.setattr(
        auth.google_id_token,
        "verify_firebase_token",
        lambda *args, **kwargs: {"sub": "firebase-user", "auth_time": 999},
    )
    monkeypatch.setattr(auth.time, "time", lambda: 200)

    with pytest.raises(HTTPException) as exc:
        auth.verify_firebase_token("signed-token")
    assert exc.value.status_code == 401


def test_certificate_fetch_failure_returns_503(monkeypatch) -> None:
    monkeypatch.setenv("FIREBASE_PROJECT_IDS", "project-one")
    monkeypatch.setenv("FIREBASE_PRIMARY_PROJECT_ID", "project-one")
    monkeypatch.setattr(
        auth.google_id_token,
        "verify_firebase_token",
        lambda *args, **kwargs: (_ for _ in ()).throw(
            google_auth_exceptions.TransportError("certificate endpoint unavailable")
        ),
    )

    with pytest.raises(HTTPException) as exc:
        auth.verify_firebase_token("signed-token")
    assert exc.value.status_code == 503


import pytest
