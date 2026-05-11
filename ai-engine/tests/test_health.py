import pytest
from httpx import AsyncClient, ASGITransport


@pytest.mark.asyncio
async def test_health_returns_ok(monkeypatch: pytest.MonkeyPatch) -> None:
    monkeypatch.setenv('INTERNAL_API_KEY', 'test-key')
    monkeypatch.setenv('DATABASE_URL', 'postgresql://test:test@localhost/test')

    from app.main import app
    from app.services.embedding_service import embedding_service
    embedding_service.is_ready = True

    async with AsyncClient(transport=ASGITransport(app=app), base_url='http://test') as client:
        response = await client.get('/health')

    assert response.status_code == 200
    data = response.json()
    assert data['status'] == 'ok'
