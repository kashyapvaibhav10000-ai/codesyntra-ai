from typing import Any, Dict, Optional
import structlog
from elasticsearch import AsyncElasticsearch

from app.core.config import settings

logger = structlog.get_logger()

REPO_INDEX = 'repositories'


class IndexService:
    def __init__(self) -> None:
        self._es: Optional[AsyncElasticsearch] = None

    async def initialize(self) -> None:
        if not settings.elasticsearch_url:
            logger.warning('Elasticsearch URL not configured — indexing disabled')
            return
        self._es = AsyncElasticsearch(
            hosts=[settings.elasticsearch_url],
            http_auth=(settings.elasticsearch_user, settings.elasticsearch_password)
            if settings.elasticsearch_user else None,
        )
        await self._ensure_index()
        logger.info('Elasticsearch connected', url=settings.elasticsearch_url)

    async def _ensure_index(self) -> None:
        if self._es is None:
            return
        exists = await self._es.indices.exists(index=REPO_INDEX)
        if not exists:
            await self._es.indices.create(
                index=REPO_INDEX,
                body={
                    'settings': {'number_of_shards': 1, 'number_of_replicas': 1},
                    'mappings': {
                        'properties': {
                            'full_name': {'type': 'text', 'fields': {'keyword': {'type': 'keyword'}}},
                            'name': {'type': 'text'},
                            'description': {'type': 'text'},
                            'language': {'type': 'keyword'},
                            'topics': {'type': 'keyword'},
                            'frameworks': {'type': 'keyword'},
                            'tech_stack': {'type': 'keyword'},
                            'architecture_pattern': {'type': 'keyword'},
                            'stars': {'type': 'integer'},
                            'forks': {'type': 'integer'},
                            'contributor_count': {'type': 'integer'},
                            'has_dockerfile': {'type': 'boolean'},
                            'has_ci_cd': {'type': 'boolean'},
                            'readme_summary': {'type': 'text'},
                            'updated_at': {'type': 'date'},
                        }
                    },
                },
            )
            logger.info('Created Elasticsearch index', index=REPO_INDEX)

    async def index_repository(self, repo: Dict[str, Any]) -> None:
        if self._es is None:
            logger.debug('ES not configured, skipping index', id=repo.get('id'))
            return
        await self._es.index(index=REPO_INDEX, id=str(repo['id']), document=repo)

    async def close(self) -> None:
        if self._es is not None:
            await self._es.close()


index_service = IndexService()
