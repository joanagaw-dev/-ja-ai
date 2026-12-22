from fastapi import APIRouter

from app.core.config import get_settings
from app.schemas.chat import ChatRequest, ChatResponse
from app.services.providers import generate, select_provider

router = APIRouter(prefix="/chat", tags=["chat"])


@router.post("", response_model=ChatResponse, summary="Send a chat request to an AI provider")
async def chat(request: ChatRequest) -> ChatResponse:
    settings = get_settings()
    provider, routing_mode = select_provider(settings, request.provider, request.task_type)
    content, model = await generate(
        settings=settings,
        provider=provider,
        messages=request.messages,
        max_tokens=request.max_tokens,
        model_override=request.model,
    )
    return ChatResponse(
        provider=provider,
        model=model,
        content=content,
        routing_mode=routing_mode,
    )
