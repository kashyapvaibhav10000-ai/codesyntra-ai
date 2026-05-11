from typing import Any, Dict
from fastapi import APIRouter, HTTPException, Header
from pydantic import BaseModel

from app.core.config import settings
from app.services.index_service import index_service

router = APIRouter()


class IndexRepoRequest(BaseModel):
    repository: Dict[str, Any]


class IndexRepoResponse(BaseModel):
    indexed: bool
    id: str


@router.post('', response_model=IndexRepoResponse)
async def index_repository(
    request: IndexRepoRequest,
    x_api_key: str = Header(..., alias='X-API-Key'),
) -> IndexRepoResponse:
    if x_api_key != settings.internal_api_key:
        raise HTTPException(status_code=401, detail='Invalid API key')

    repo = request.repository
    repo_id = str(repo.get('id', ''))
    if not repo_id:
        raise HTTPException(status_code=400, detail='repository.id required')

    try:
        await index_service.index_repository(repo)
        return IndexRepoResponse(indexed=True, id=repo_id)
    except Exception as e:
        raise HTTPException(status_code=500, detail=f'Indexing failed: {str(e)}') from e
