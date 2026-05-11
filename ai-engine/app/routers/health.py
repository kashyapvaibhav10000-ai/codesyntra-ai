from fastapi import APIRouter
from pydantic import BaseModel

router = APIRouter()


class HealthResponse(BaseModel):
    status: str
    model_loaded: bool
    version: str


@router.get('/health', response_model=HealthResponse)
async def health_check() -> HealthResponse:
    from app.services.embedding_service import embedding_service
    from app.core.config import settings
    return HealthResponse(
        status='ok',
        model_loaded=embedding_service.is_ready,
        version=settings.app_version,
    )
