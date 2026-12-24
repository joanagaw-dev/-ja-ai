"""FastAPI application entry point for JAJa AI."""

import os

from fastapi import Depends, FastAPI, HTTPException, status
from fastapi.middleware.cors import CORSMiddleware
from sqlalchemy import and_, or_, select
from sqlalchemy.orm import Session

from app.auth import configured_firebase_projects, get_current_user
from app.database import get_db, get_session_factory
from app.models import ChatMessage, Conversation
from app.provider_router import ProviderRoutingError, build_default_router
from app.schemas import (
    ChatRequest, ConversationCreate, ConversationRead, MessageCreate, MessageRead,
)

provider_router = build_default_router()

app = FastAPI(
    title="ጃJa AI API",
    version="0.3.0",
    description="Authenticated API and conversation/message persistence foundation for ጃJa AI.",
)

# Explicit browser-origin allowlist for the web dashboard. Keep this empty or
# tightly scoped; do not use wildcard origins for an authenticated API.
cors_origins = [
    origin.strip().rstrip("/")
    for origin in os.getenv("CORS_ALLOWED_ORIGINS", "").split(",")
    if origin.strip()
]
if cors_origins:
    app.add_middleware(
        CORSMiddleware,
        allow_origins=cors_origins,
        allow_credentials=False,
        allow_methods=["GET", "POST", "OPTIONS"],
        allow_headers=["Authorization", "Content-Type", "Accept"],
        max_age=600,
    )


def _conversation_owner_filter(claims: dict):
    """Scope records by UID and Firebase project, retaining primary-project legacy rows."""
    project_id = claims["firebase_project_id"]
    _, primary_project_id = configured_firebase_projects()
    project_scope = Conversation.owner_project_id == project_id
    if primary_project_id and project_id == primary_project_id:
        project_scope = or_(project_scope, Conversation.owner_project_id.is_(None))
    return and_(
        Conversation.owner_uid == claims["uid"],
        project_scope,
    )


@app.get("/health", tags=["health"])
async def health_check() -> dict[str, str]:
    return {"status": "ok", "service": "jaja-ai-api"}


@app.get("/api/v1/auth/me", tags=["authentication"])
async def current_user(claims: dict = Depends(get_current_user)) -> dict[str, str]:
    return {
        "uid": claims["uid"],
        "firebase_project_id": claims["firebase_project_id"],
        "identity_key": claims["identity_key"],
    }


@app.post(
    "/api/v1/conversations",
    response_model=ConversationRead,
    status_code=status.HTTP_201_CREATED,
    tags=["conversations"],
)
def create_conversation(
    payload: ConversationCreate,
    claims: dict = Depends(get_current_user),
    db: Session = Depends(get_db),
):
    conversation = Conversation(
        owner_uid=claims["uid"],
        owner_project_id=claims["firebase_project_id"],
        title=payload.title.strip(),
    )
    if not conversation.title:
        raise HTTPException(status_code=422, detail="Conversation title cannot be empty.")
    db.add(conversation)
    db.commit()
    db.refresh(conversation)
    return conversation


@app.get(
    "/api/v1/conversations",
    response_model=list[ConversationRead],
    tags=["conversations"],
)
def list_conversations(
    claims: dict = Depends(get_current_user),
    db: Session = Depends(get_db),
):
    statement = (
        select(Conversation)
        .where(_conversation_owner_filter(claims))
        .order_by(Conversation.created_at.desc())
        .limit(100)
    )
    return list(db.scalars(statement).all())


@app.post(
    "/api/v1/conversations/{conversation_id}/messages",
    response_model=MessageRead,
    status_code=status.HTTP_201_CREATED,
    tags=["messages"],
)
def create_message(
    conversation_id: str,
    payload: MessageCreate,
    claims: dict = Depends(get_current_user),
    db: Session = Depends(get_db),
):
    conversation = db.scalar(
        select(Conversation).where(
            Conversation.id == conversation_id,
            _conversation_owner_filter(claims),
        )
    )
    if conversation is None:
        raise HTTPException(status_code=404, detail="Conversation not found.")
    message = ChatMessage(
        conversation_id=conversation.id,
        role="user",
        content=payload.content.strip(),
    )
    if not message.content:
        raise HTTPException(status_code=422, detail="Message cannot be empty.")
    db.add(message)
    db.commit()
    db.refresh(message)
    return message


@app.get(
    "/api/v1/conversations/{conversation_id}/messages",
    response_model=list[MessageRead],
    tags=["messages"],
)
def list_messages(
    conversation_id: str,
    claims: dict = Depends(get_current_user),
    db: Session = Depends(get_db),
):
    conversation = db.scalar(
        select(Conversation).where(
            Conversation.id == conversation_id,
            _conversation_owner_filter(claims),
        )
    )
    if conversation is None:
        raise HTTPException(status_code=404, detail="Conversation not found.")
    statement = (
        select(ChatMessage)
        .where(ChatMessage.conversation_id == conversation.id)
        .order_by(ChatMessage.created_at.asc())
        .limit(500)
    )
    return list(db.scalars(statement).all())


@app.get("/api/v1/ai/providers", tags=["chat"])
def list_ai_providers(claims: dict = Depends(get_current_user)):
    """List only providers that have both a server key and a registered adapter."""
    return {"providers": provider_router.available_providers()}


@app.post("/api/v1/chat", tags=["chat"])
async def chat(
    payload: ChatRequest,
    claims: dict = Depends(get_current_user),
):
    """Generate a reply; persist both turns when a conversation ID is supplied."""
    db = None
    conversation = None
    if payload.conversation_id:
        # Open a database session only for callers requesting conversation persistence.
        db = get_session_factory()()
        conversation = db.scalar(
            select(Conversation).where(
                Conversation.id == payload.conversation_id,
                _conversation_owner_filter(claims),
            )
        )
        if conversation is None:
            db.close()
            raise HTTPException(status_code=404, detail="Conversation not found.")
        db.add(ChatMessage(
            conversation_id=conversation.id,
            role="user",
            content=payload.message.strip(),
        ))

    try:
        provider, response = await provider_router.generate(
            message=payload.message.strip(),
            requested=payload.provider,
            model=payload.model,
        )
        if db is not None and conversation is not None:
            db.add(ChatMessage(
                conversation_id=conversation.id,
                role="assistant",
                content=response,
            ))
            db.commit()
    except ProviderRoutingError as exc:
        if db is not None:
            db.rollback()
        raise HTTPException(
            status_code=status.HTTP_503_SERVICE_UNAVAILABLE,
            detail=str(exc),
        ) from exc
    finally:
        if db is not None:
            db.close()

    return {
        "provider": provider.value,
        "message": response,
        "conversation_id": payload.conversation_id,
    }
