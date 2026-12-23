from typing import Literal

from pydantic import BaseModel, Field


ProviderId = Literal["openai", "anthropic", "google", "xai", "deepseek", "openrouter"]
TaskType = Literal[
    "general",
    "coding",
    "reasoning",
    "creative",
    "electrical",
    "industrial",
    "cad",
    "plc",
    "network",
    "cybersecurity",
    "software",
    "research",
]


class ChatMessage(BaseModel):
    role: Literal["system", "user", "assistant"]
    content: str = Field(min_length=1, max_length=12000)


class ChatRequest(BaseModel):
    messages: list[ChatMessage] = Field(min_length=1, max_length=20)
    provider: ProviderId | Literal["auto"] = "auto"
    task_type: TaskType = "general"
    model: str | None = Field(default=None, min_length=1, max_length=120)
    max_tokens: int = Field(default=1200, ge=1, le=4000)


class ChatResponse(BaseModel):
    provider: ProviderId
    model: str
    content: str
    routing_mode: Literal["auto", "manual"]
