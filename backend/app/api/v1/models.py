from fastapi import APIRouter

from app.core.config import get_settings
from app.services.providers import configured

router = APIRouter(prefix="/models", tags=["models"])


@router.get("/providers", summary="List provider configuration status")
async def provider_status() -> dict[str, object]:
    settings = get_settings()
    return {
        "routing_mode": "hybrid",
        "providers": [
            {"id": provider, "configured": is_configured, "live_requests_enabled": is_configured}
            for provider, is_configured in configured(settings).items()
        ],
        "capabilities": {
            "automatic_routing": True,
            "manual_selection": True,
            "multi_model_collaboration": False,
        },
        "note": "Provider credentials are never returned. Live requests require valid server-side credentials.",
    }
