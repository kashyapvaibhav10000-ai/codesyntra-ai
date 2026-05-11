from typing import List, Optional
import asyncpg
import structlog

from app.core.config import settings
from app.services.embedding_service import embedding_service

logger = structlog.get_logger()


class RecommendationService:
    async def compute_for_user(
        self,
        user_id: str,
        project_id: Optional[str] = None,
    ) -> int:
        conn = await asyncpg.connect(settings.database_url)
        try:
            return await self._run(conn, user_id, project_id)
        finally:
            await conn.close()

    async def _run(
        self,
        conn: asyncpg.Connection,
        user_id: str,
        project_id: Optional[str],
    ) -> int:
        # Fetch project embedding
        if project_id:
            row = await conn.fetchrow(
                'SELECT vector FROM embeddings WHERE project_id = $1 ORDER BY created_at DESC LIMIT 1',
                project_id,
            )
        else:
            row = await conn.fetchrow(
                '''SELECT e.vector FROM embeddings e
                   JOIN uploaded_projects p ON e.project_id = p.id
                   WHERE p.user_id = $1
                   ORDER BY e.created_at DESC LIMIT 1''',
                user_id,
            )

        if not row:
            logger.info('No project embedding found, skipping recommendations', user_id=user_id)
            return 0

        project_vector: List[float] = list(row['vector'])

        # Fetch repo embeddings
        repo_rows = await conn.fetch(
            '''SELECT r.id AS repo_id, e.vector
               FROM embeddings e
               JOIN repositories r ON e.repository_id = r.id
               WHERE e.repository_id IS NOT NULL
               LIMIT 2000'''
        )

        if not repo_rows:
            return 0

        scored = []
        for rr in repo_rows:
            vec: List[float] = list(rr['vector'])
            score = embedding_service.cosine_similarity(project_vector, vec)
            if score >= settings.similarity_threshold:
                scored.append((str(rr['repo_id']), float(score)))

        scored.sort(key=lambda x: x[1], reverse=True)
        top = scored[: settings.top_k_results]

        if not top:
            return 0

        # Upsert compatibility scores
        for repo_id, score in top:
            # project_id may be None if triggered without a specific project
            if project_id:
                await conn.execute(
                    '''INSERT INTO compatibility_scores (user_id, repository_id, score, computed_at)
                       VALUES ($1, $2, $3, NOW())
                       ON CONFLICT (user_id, repository_id)
                       DO UPDATE SET score = EXCLUDED.score, computed_at = NOW()''',
                    user_id, repo_id, score,
                )

        logger.info('Recommendations computed', user_id=user_id, count=len(top))
        return len(top)


recommendation_service = RecommendationService()
