from contextlib import asynccontextmanager
from typing import AsyncGenerator

import structlog
from fastapi import FastAPI
from fastapi.middleware.cors import CORSMiddleware
from prometheus_client import make_asgi_app

from app.core.config import settings
from app.routers import embed, recommend, analyze, health
from app.routers import index_router

logger = structlog.get_logger()


@asynccontextmanager
async def lifespan(app: FastAPI) -> AsyncGenerator[None, None]:
    logger.info('Starting AI engine', model=settings.model_name)
    from app.services.embedding_service import embedding_service
    from app.services.index_service import index_service
    await embedding_service.initialize()
    await index_service.initialize()
    logger.info('AI engine ready')
    yield
    logger.info('Shutting down AI engine')
    from app.services.index_service import index_service as _is
    await _is.close()


app = FastAPI(
    title=settings.app_name,
    version=settings.app_version,
    docs_url='/docs' if settings.debug else None,
    redoc_url='/redoc' if settings.debug else None,
    lifespan=lifespan,
)

app.add_middleware(
    CORSMiddleware,
    allow_origins=['http://localhost:3001'],
    allow_credentials=True,
    allow_methods=['GET', 'POST'],
    allow_headers=['*'],
)

metrics_app = make_asgi_app()
app.mount('/metrics', metrics_app)

app.include_router(health.router, tags=['health'])
app.include_router(embed.router, prefix='/embed', tags=['embed'])
app.include_router(recommend.router, prefix='/recommendations', tags=['recommendations'])
app.include_router(analyze.router, prefix='/analyze', tags=['analyze'])
app.include_router(index_router.router, prefix='/index', tags=['index'])
