from typing import Any, Dict, List, Optional
from fastapi import APIRouter, HTTPException, Header
from pydantic import BaseModel, field_validator

from app.services.embedding_service import embedding_service
from app.services.recommendation_service import recommendation_service
from app.core.config import settings

router = APIRouter()


class SimilarityRequest(BaseModel):
    embedding_a: List[float]
    embedding_b: List[float]

    @field_validator('embedding_a', 'embedding_b')
    @classmethod
    def validate_embedding(cls, v: List[float]) -> List[float]:
        if len(v) != settings.embedding_dimensions:
            raise ValueError(f'embedding must have {settings.embedding_dimensions} dimensions')
        return v


class SimilarityResponse(BaseModel):
    score: float


class RecommendRequest(BaseModel):
    project_embedding: List[float]
    candidate_embeddings: List[Dict[str, Any]]
    top_k: int = settings.top_k_results

    @field_validator('project_embedding')
    @classmethod
    def validate_project_embedding(cls, v: List[float]) -> List[float]:
        if len(v) != settings.embedding_dimensions:
            raise ValueError(f'embedding must have {settings.embedding_dimensions} dimensions')
        return v


class RecommendItem(BaseModel):
    id: str
    score: float


class RecommendResponse(BaseModel):
    results: List[RecommendItem]
    threshold_used: float


class ComputeRequest(BaseModel):
    user_id: str
    project_id: Optional[str] = None
    trigger: str = 'manual'


class ComputeResponse(BaseModel):
    computed: bool
    user_id: str
    recommendations_count: int


@router.post('/similarity', response_model=SimilarityResponse)
async def compute_similarity(
    request: SimilarityRequest,
    x_api_key: str = Header(..., alias='X-API-Key'),
) -> SimilarityResponse:
    if x_api_key != settings.internal_api_key:
        raise HTTPException(status_code=401, detail='Invalid API key')
    score = embedding_service.cosine_similarity(request.embedding_a, request.embedding_b)
    return SimilarityResponse(score=score)


@router.post('', response_model=RecommendResponse)
async def get_recommendations(
    request: RecommendRequest,
    x_api_key: str = Header(..., alias='X-API-Key'),
) -> RecommendResponse:
    if x_api_key != settings.internal_api_key:
        raise HTTPException(status_code=401, detail='Invalid API key')
    if not request.candidate_embeddings:
        return RecommendResponse(results=[], threshold_used=settings.similarity_threshold)

    scored: List[RecommendItem] = []
    for candidate in request.candidate_embeddings:
        candidate_id = str(candidate.get('id', ''))
        raw_embedding = candidate.get('embedding')
        if not candidate_id or not isinstance(raw_embedding, list):
            continue
        embedding: List[float] = [float(x) for x in raw_embedding]
        if len(embedding) != settings.embedding_dimensions:
            continue
        score = embedding_service.cosine_similarity(request.project_embedding, embedding)
        if score >= settings.similarity_threshold:
            scored.append(RecommendItem(id=candidate_id, score=round(score, 4)))

    scored.sort(key=lambda x: x.score, reverse=True)
    return RecommendResponse(
        results=scored[: request.top_k],
        threshold_used=settings.similarity_threshold,
    )


@router.post('/compute', response_model=ComputeResponse)
async def compute_recommendations(
    request: ComputeRequest,
    x_api_key: str = Header(..., alias='X-API-Key'),
) -> ComputeResponse:
    if x_api_key != settings.internal_api_key:
        raise HTTPException(status_code=401, detail='Invalid API key')
    try:
        count = await recommendation_service.compute_for_user(
            user_id=request.user_id,
            project_id=request.project_id,
        )
        return ComputeResponse(computed=True, user_id=request.user_id, recommendations_count=count)
    except Exception as e:
        raise HTTPException(status_code=500, detail=f'Recommendation compute failed: {str(e)}') from e
