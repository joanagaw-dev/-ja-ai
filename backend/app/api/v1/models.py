from fastapi import APIRouter

from app.core.config import get_settings

router = APIRouter(prefix="/models", tags=["models"])


@router.get("/providers", summary="List provider configuration status")
async def provider_status() -> dict[str, object]:
    settings = get_settings()
    return {
        "routing_mode": "hybrid",
        "providers": [
            {"id": provider, "configured": configured, "live_requests_enabled": False}
            for provider, configured in settings.configured_providers.items()
        ],
        "note": "Provider adapters and live model calls are not implemented yet.",
    }
