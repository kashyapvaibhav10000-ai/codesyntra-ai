from typing import List, Optional
from fastapi import APIRouter, HTTPException, Header
from pydantic import BaseModel, field_validator

from app.services.embedding_service import embedding_service
from app.core.config import settings

router = APIRouter()


class EmbedBatchRequest(BaseModel):
    texts: List[str]

    @field_validator('texts')
    @classmethod
    def validate_texts(cls, v: List[str]) -> List[str]:
        if not v:
            raise ValueError('texts must not be empty')
        if len(v) > settings.max_batch_size:
            raise ValueError(f'batch size exceeds maximum of {settings.max_batch_size}')
        for text in v:
            if not text.strip():
                raise ValueError('texts must not contain empty strings')
        return v


class EmbedSingleRequest(BaseModel):
    text: str
    repository_id: Optional[str] = None


class EmbedBatchResponse(BaseModel):
    embeddings: List[List[float]]
    model: str
    dimensions: int
    count: int


class EmbedSingleResponse(BaseModel):
    embedding: List[float]
    model: str
    dimensions: int


def _auth(x_api_key: str) -> None:
    if x_api_key != settings.internal_api_key:
        raise HTTPException(status_code=401, detail='Invalid API key')


def _check_ready() -> None:
    if not embedding_service.is_ready:
        raise HTTPException(status_code=503, detail='Embedding service not ready')


@router.post('/batch', response_model=EmbedBatchResponse)
async def generate_embeddings_batch(
    request: EmbedBatchRequest,
    x_api_key: str = Header(..., alias='X-API-Key'),
) -> EmbedBatchResponse:
    _auth(x_api_key)
    _check_ready()
    try:
        embeddings = await embedding_service.embed(request.texts)
        return EmbedBatchResponse(
            embeddings=embeddings,
            model=settings.model_name,
            dimensions=settings.embedding_dimensions,
            count=len(embeddings),
        )
    except Exception as e:
        raise HTTPException(status_code=500, detail=f'Embedding failed: {str(e)}') from e


@router.post('', response_model=EmbedSingleResponse)
async def generate_embedding(
    request: EmbedSingleRequest,
    x_api_key: str = Header(..., alias='X-API-Key'),
) -> EmbedSingleResponse:
    _auth(x_api_key)
    _check_ready()
    if not request.text.strip():
        raise HTTPException(status_code=400, detail='text must not be empty')
    try:
        embedding = await embedding_service.embed_single(request.text)
        return EmbedSingleResponse(
            embedding=embedding,
            model=settings.model_name,
            dimensions=settings.embedding_dimensions,
        )
    except Exception as e:
        raise HTTPException(status_code=500, detail=f'Embedding failed: {str(e)}') from e
