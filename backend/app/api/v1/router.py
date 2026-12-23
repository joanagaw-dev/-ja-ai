from fastapi import APIRouter

from app.api.v1.chat import router as chat_router
from app.api.v1.health import router as health_router
from app.api.v1.live import router as live_router
from app.api.v1.models import router as models_router
from app.api.v1.research import router as research_router

api_router = APIRouter()
api_router.include_router(health_router)
api_router.include_router(models_router)
api_router.include_router(chat_router)
api_router.include_router(live_router)
api_router.include_router(research_router)
