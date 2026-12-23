import httpx
from fastapi import HTTPException

from app.core.config import Settings
from app.schemas.chat import ChatMessage, ProviderId, TaskType
