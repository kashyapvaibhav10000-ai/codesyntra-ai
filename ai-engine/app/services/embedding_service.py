import asyncio
from typing import List, Optional
import numpy as np
import structlog
import httpx
from sentence_transformers import SentenceTransformer

from app.core.config import settings

logger = structlog.get_logger()


class EmbeddingService:
    def __init__(self) -> None:
        self._model: Optional[SentenceTransformer] = None
        self.is_ready: bool = False

    async def initialize(self) -> None:
        loop = asyncio.get_event_loop()
        try:
            self._model = await loop.run_in_executor(
                None,
                lambda: SentenceTransformer(settings.model_name)
            )
            self.is_ready = True
            logger.info("Embedding model loaded", model=settings.model_name)
        except Exception as e:
            logger.error("Failed to load local model, will use HuggingFace API fallback", error=str(e))
            self.is_ready = True  # mark ready — fallback handles it

    async def embed(self, texts: List[str]) -> List[List[float]]:
        if not texts:
            return []
        if self._model is not None:
            return await self._embed_local(texts)
        return await self._embed_huggingface(texts)

    async def embed_single(self, text: str) -> List[float]:
        results = await self.embed([text])
        return results[0]

    async def _embed_local(self, texts: List[str]) -> List[List[float]]:
        loop = asyncio.get_event_loop()
        try:
            embeddings: np.ndarray = await asyncio.wait_for(
                loop.run_in_executor(
                    None,
                    lambda: self._model.encode(texts, batch_size=settings.max_batch_size, show_progress_bar=False)  # type: ignore[union-attr]
                ),
                timeout=settings.inference_timeout_seconds,
            )
            return embeddings.tolist()
        except asyncio.TimeoutError:
            logger.warning("Local model timeout, falling back to HuggingFace API")
            return await self._embed_huggingface(texts)
        except Exception as e:
            logger.error("Local embedding failed", error=str(e))
            raise

    async def _embed_huggingface(self, texts: List[str]) -> List[List[float]]:
        if not settings.huggingface_api_key:
            raise RuntimeError("No HuggingFace API key configured and local model unavailable")
        async with httpx.AsyncClient(timeout=30.0) as client:
            response = await client.post(
                f"{settings.huggingface_api_url}/{settings.model_name}",
                headers={"Authorization": f"Bearer {settings.huggingface_api_key}"},
                json={"inputs": texts, "options": {"wait_for_model": True}},
            )
            response.raise_for_status()
            result: List[List[float]] = response.json()
            return result

    def cosine_similarity(self, vec_a: List[float], vec_b: List[float]) -> float:
        a = np.array(vec_a)
        b = np.array(vec_b)
        dot = float(np.dot(a, b))
        norm = float(np.linalg.norm(a) * np.linalg.norm(b))
        if norm == 0:
            return 0.0
        return dot / norm


embedding_service = EmbeddingService()
