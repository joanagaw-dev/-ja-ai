"""FastAPI application entry point for JAJa AI."""

from fastapi import Depends, FastAPI, HTTPException, status
from sqlalchemy import select
from sqlalchemy.orm import Session

from app.auth import get_current_user
from app.database import get_db
from app.models import Conversation
from app.schemas import ChatRequest, ConversationCreate, ConversationRead

app = FastAPI(
    title="ጃJa AI API",
    version="0.2.0",
    description="Authenticated API and conversation persistence foundation for ጃJa AI.",
)


@app.get("/health", tags=["health"])
async def health_check() -> dict[str, str]:
    """Return a lightweight service health response."""
    return {"status": "ok", "service": "jaja-ai-api"}


@app.get("/api/v1/auth/me", tags=["authentication"])
async def current_user(claims: dict = Depends(get_current_user)) -> dict[str, str]:
    """Return the identity established by a verified Firebase ID token."""
    return {"uid": claims["uid"]}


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
    """Create a conversation owned by the authenticated Firebase user."""
    conversation = Conversation(owner_uid=claims["uid"], title=payload.title.strip())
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
    """List only conversations belonging to the authenticated user."""
    statement = (
        select(Conversation)
        .where(Conversation.owner_uid == claims["uid"])
        .order_by(Conversation.created_at.desc())
        .limit(100)
    )
    return list(db.scalars(statement).all())


@app.post("/api/v1/chat", tags=["chat"])
async def chat(
    payload: ChatRequest,
    claims: dict = Depends(get_current_user),
):
    """Reserved authenticated chat contract; provider execution is not enabled yet."""
    raise HTTPException(
        status_code=status.HTTP_503_SERVICE_UNAVAILABLE,
        detail="AI provider routing is not configured yet.",
    )
