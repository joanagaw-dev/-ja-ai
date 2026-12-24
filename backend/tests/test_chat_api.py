"""API tests for authenticated chat routing without live provider calls."""
import pytest
from fastapi.testclient import TestClient
from sqlalchemy import create_engine, select
from sqlalchemy.orm import sessionmaker
from sqlalchemy.pool import StaticPool

import app.main as main
from app.auth import get_current_user
from app.main import app
from app.models import Base, ChatMessage, Conversation
from app.provider_router import ProviderName, ProviderRouter

PRIMARY_PROJECT = "chat-primary-project"


class FakeAdapter:
    async def generate(self, *, api_key: str, message: str, model: str | None) -> str:
        assert api_key == "test-secret"
        return f"reply:{message}"


@pytest.fixture
def client(monkeypatch):
    previous_overrides = app.dependency_overrides.copy()
    monkeypatch.setenv("FIREBASE_PROJECT_IDS", f"{PRIMARY_PROJECT},chat-secondary-project")
    monkeypatch.setenv("FIREBASE_PRIMARY_PROJECT_ID", PRIMARY_PROJECT)
    app.dependency_overrides[get_current_user] = lambda: {
        "uid": "chat-test-user",
        "firebase_project_id": PRIMARY_PROJECT,
        "identity_key": f"{PRIMARY_PROJECT}:chat-test-user",
    }
    with TestClient(app) as test_client:
        yield test_client
    app.dependency_overrides.clear()
    app.dependency_overrides.update(previous_overrides)


@pytest.fixture
def database(monkeypatch):
    monkeypatch.setenv("FIREBASE_PRIMARY_PROJECT_ID", PRIMARY_PROJECT)
    engine = create_engine(
        "sqlite://",
        connect_args={"check_same_thread": False},
        poolclass=StaticPool,
    )
    Base.metadata.create_all(engine)
    factory = sessionmaker(bind=engine, autoflush=False, autocommit=False)
    monkeypatch.setattr(main, "get_session_factory", lambda: factory)
    yield factory
    engine.dispose()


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
    assert response.json() == {
        "provider": "openai",
        "message": "reply:Hello JAJa",
        "conversation_id": None,
    }


def test_chat_persists_user_and_assistant_messages_for_owned_conversation(
    client, monkeypatch, database
):
    with database() as db:
        conversation = Conversation(
            owner_uid="chat-test-user",
            owner_project_id=PRIMARY_PROJECT,
            title="Test chat",
        )
        db.add(conversation)
        db.commit()
        conversation_id = conversation.id

    monkeypatch.setattr(
        main,
        "provider_router",
        ProviderRouter(
            environ={"OPENAI_API_KEY": "test-secret"},
            adapters={ProviderName.OPENAI: FakeAdapter()},
        ),
    )
    response = client.post(
        "/api/v1/chat",
        json={"message": "Hello", "conversation_id": conversation_id},
    )

    assert response.status_code == 200
    assert response.json()["conversation_id"] == conversation_id
    with database() as db:
        messages = list(db.scalars(
            select(ChatMessage)
            .where(ChatMessage.conversation_id == conversation_id)
            .order_by(ChatMessage.created_at.asc(), ChatMessage.id.asc())
        ).all())
    assert [(message.role, message.content) for message in messages] == [
        ("user", "Hello"),
        ("assistant", "reply:Hello"),
    ]


def test_chat_cannot_use_another_users_conversation(client, monkeypatch, database):
    with database() as db:
        conversation = Conversation(
            owner_uid="someone-else",
            owner_project_id=PRIMARY_PROJECT,
            title="Private",
        )
        db.add(conversation)
        db.commit()
        conversation_id = conversation.id

    class NeverCalledRouter:
        async def generate(self, **kwargs):
            pytest.fail("Provider must not be called for an unowned conversation")

    monkeypatch.setattr(main, "provider_router", NeverCalledRouter())
    response = client.post(
        "/api/v1/chat",
        json={"message": "Do not access", "conversation_id": conversation_id},
    )
    assert response.status_code == 404
    with database() as db:
        assert db.scalars(select(ChatMessage)).all() == []
