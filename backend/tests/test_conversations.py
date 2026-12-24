"""Tests for authenticated conversation and message persistence."""

import pytest
from fastapi.testclient import TestClient
from sqlalchemy import create_engine
from sqlalchemy.orm import sessionmaker
from sqlalchemy.pool import StaticPool

from app.auth import get_current_user
from app.database import get_db
from app.main import app
from app.models import Base

PRIMARY_PROJECT = "test-primary-project"
engine = create_engine(
    "sqlite://",
    connect_args={"check_same_thread": False},
    poolclass=StaticPool,
)
TestingSessionLocal = sessionmaker(bind=engine, autoflush=False, autocommit=False)


@pytest.fixture
def client(monkeypatch):
    monkeypatch.setenv("FIREBASE_PROJECT_IDS", f"{PRIMARY_PROJECT},test-secondary-project")
    monkeypatch.setenv("FIREBASE_PRIMARY_PROJECT_ID", PRIMARY_PROJECT)
    Base.metadata.create_all(bind=engine)

    def override_get_db():
        db = TestingSessionLocal()
        try:
            yield db
        finally:
            db.close()

    app.dependency_overrides[get_db] = override_get_db
    app.dependency_overrides[get_current_user] = lambda: {
        "uid": "user-a",
        "firebase_project_id": PRIMARY_PROJECT,
        "identity_key": f"{PRIMARY_PROJECT}:user-a",
    }
    with TestClient(app) as test_client:
        yield test_client
    app.dependency_overrides.clear()
    Base.metadata.drop_all(bind=engine)


def test_create_and_list_only_own_conversations(client):
    created = client.post("/api/v1/conversations", json={"title": "My first chat"})
    assert created.status_code == 201
    conversation_id = created.json()["id"]
    assert created.json()["title"] == "My first chat"

    listed = client.get("/api/v1/conversations")
    assert listed.status_code == 200
    assert [item["id"] for item in listed.json()] == [conversation_id]


def test_create_and_list_messages(client):
    conversation = client.post("/api/v1/conversations", json={}).json()
    conversation_id = conversation["id"]

    created = client.post(
        f"/api/v1/conversations/{conversation_id}/messages",
        json={"content": "Hello JAJa"},
    )
    assert created.status_code == 201
    assert created.json()["role"] == "user"
    assert created.json()["content"] == "Hello JAJa"

    listed = client.get(f"/api/v1/conversations/{conversation_id}/messages")
    assert listed.status_code == 200
    assert len(listed.json()) == 1
    assert listed.json()[0]["content"] == "Hello JAJa"


def test_cannot_access_another_users_conversation(client):
    conversation = client.post("/api/v1/conversations", json={}).json()
    conversation_id = conversation["id"]

    app.dependency_overrides[get_current_user] = lambda: {
        "uid": "user-b",
        "firebase_project_id": PRIMARY_PROJECT,
        "identity_key": f"{PRIMARY_PROJECT}:user-b",
    }
    response = client.get(f"/api/v1/conversations/{conversation_id}/messages")
    assert response.status_code == 404


def test_same_uid_in_second_project_cannot_access_primary_project_data(client):
    conversation = client.post("/api/v1/conversations", json={}).json()
    conversation_id = conversation["id"]

    app.dependency_overrides[get_current_user] = lambda: {
        "uid": "user-a",
        "firebase_project_id": "test-secondary-project",
        "identity_key": "test-secondary-project:user-a",
    }
    response = client.get(f"/api/v1/conversations/{conversation_id}/messages")
    assert response.status_code == 404


def test_conversations_require_authentication():
    response = TestClient(app).get("/api/v1/conversations")
    assert response.status_code == 401
