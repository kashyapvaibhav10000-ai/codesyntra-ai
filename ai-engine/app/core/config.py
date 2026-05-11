from pydantic_settings import BaseSettings, SettingsConfigDict
from typing import List


class Settings(BaseSettings):
    model_config = SettingsConfigDict(env_file='.env', env_file_encoding='utf-8', extra='ignore')

    # App
    app_name: str = 'CodeSyntra AI Engine'
    app_version: str = '1.0.0'
    environment: str = 'development'
    debug: bool = False
    port: int = 8000
    internal_api_key: str

    # Database
    database_url: str

    # Redis
    redis_url: str = 'redis://localhost:6379'

    # Elasticsearch
    elasticsearch_url: str = ''
    elasticsearch_user: str = ''
    elasticsearch_password: str = ''

    # Model
    model_name: str = 'all-MiniLM-L6-v2'
    embedding_dimensions: int = 384
    max_batch_size: int = 32

    # HuggingFace fallback
    huggingface_api_key: str = ''
    huggingface_api_url: str = 'https://api-inference.huggingface.co/pipeline/feature-extraction'

    # Performance
    similarity_threshold: float = 0.6
    top_k_results: int = 10
    inference_timeout_seconds: int = 10


settings = Settings()  # type: ignore[call-arg]
