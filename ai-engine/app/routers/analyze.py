import json
from typing import Dict, List, Optional, Any
from fastapi import APIRouter, HTTPException, Header
from pydantic import BaseModel

from app.services.embedding_service import embedding_service
from app.core.config import settings

router = APIRouter()

FRAMEWORK_SIGNALS: Dict[str, List[str]] = {
    'nextjs': ['next', 'next.js'],
    'react': ['react', 'react-dom'],
    'nestjs': ['@nestjs/core', '@nestjs/common'],
    'express': ['express'],
    'fastapi': ['fastapi', 'uvicorn'],
    'django': ['django'],
    'flask': ['flask'],
    'vue': ['vue', '@vue/core'],
    'angular': ['@angular/core'],
    'svelte': ['svelte'],
    'prisma': ['@prisma/client', 'prisma'],
    'typeorm': ['typeorm'],
    'mongoose': ['mongoose'],
    'bullmq': ['bullmq'],
    'redis': ['ioredis', 'redis'],
    'postgres': ['pg', 'pgvector', 'psycopg2'],
}

STACK_SIGNALS: Dict[str, List[str]] = {
    'node': ['express', 'fastify', '@nestjs/core', 'koa', 'bullmq'],
    'python': ['fastapi', 'django', 'flask', 'sqlalchemy', 'pydantic'],
    'react': ['react', 'react-dom', 'next'],
    'vue': ['vue', '@vue/core', 'nuxt'],
    'rust': ['tokio', 'actix-web', 'axum'],
    'go': ['gin', 'echo', 'fiber'],
}


class DetectStackRequest(BaseModel):
    package_json: Optional[Dict[str, Any]] = None
    requirements_txt: Optional[str] = None
    cargo_toml: Optional[str] = None
    go_mod: Optional[str] = None


class DetectStackResponse(BaseModel):
    primary_stack: str
    frameworks: List[str]
    detected_dependencies: List[str]
    confidence: float


class AnalyzePromptRequest(BaseModel):
    prompt: str


class AnalyzePromptResponse(BaseModel):
    intent: str
    keywords: List[str]
    suggested_stacks: List[str]
    embedding: List[float]


@router.post('/detect-stack', response_model=DetectStackResponse)
async def detect_stack(
    request: DetectStackRequest,
    x_api_key: str = Header(..., alias='X-API-Key'),
) -> DetectStackResponse:
    if x_api_key != settings.internal_api_key:
        raise HTTPException(status_code=401, detail='Invalid API key')

    all_deps: List[str] = []

    if request.package_json:
        deps = request.package_json.get('dependencies', {})
        dev_deps = request.package_json.get('devDependencies', {})
        if isinstance(deps, dict):
            all_deps.extend(deps.keys())
        if isinstance(dev_deps, dict):
            all_deps.extend(dev_deps.keys())

    if request.requirements_txt:
        for line in request.requirements_txt.splitlines():
            line = line.strip().split('==')[0].split('>=')[0].split('~=')[0]
            if line and not line.startswith('#'):
                all_deps.append(line.lower())

    detected_frameworks: List[str] = []
    for framework, signals in FRAMEWORK_SIGNALS.items():
        if any(sig in all_deps for sig in signals):
            detected_frameworks.append(framework)

    primary_stack = 'unknown'
    max_matches = 0
    for stack, signals in STACK_SIGNALS.items():
        matches = sum(1 for sig in signals if sig in all_deps)
        if matches > max_matches:
            max_matches = matches
            primary_stack = stack

    confidence = min(1.0, max_matches / 3) if max_matches > 0 else 0.0

    return DetectStackResponse(
        primary_stack=primary_stack,
        frameworks=detected_frameworks,
        detected_dependencies=all_deps[:50],
        confidence=round(confidence, 2),
    )


@router.post('/prompt', response_model=AnalyzePromptResponse)
async def analyze_prompt(
    request: AnalyzePromptRequest,
    x_api_key: str = Header(..., alias='X-API-Key'),
) -> AnalyzePromptResponse:
    if x_api_key != settings.internal_api_key:
        raise HTTPException(status_code=401, detail='Invalid API key')
    if not request.prompt.strip():
        raise HTTPException(status_code=400, detail='Prompt must not be empty')

    try:
        embedding = await embedding_service.embed_single(request.prompt)
    except Exception as e:
        raise HTTPException(status_code=500, detail=f'Embedding failed: {str(e)}') from e

    words = request.prompt.lower().split()
    tech_keywords = [
        w for w in words
        if w in {'auth', 'authentication', 'websocket', 'realtime', 'cache', 'queue',
                 'database', 'api', 'microservice', 'docker', 'kubernetes', 'scalable',
                 'rate-limit', 'oauth', 'jwt', 'graphql', 'rest', 'grpc', 'kafka', 'redis'}
    ]

    suggested_stacks: List[str] = []
    prompt_lower = request.prompt.lower()
    if any(w in prompt_lower for w in ['node', 'nest', 'express', 'typescript']):
        suggested_stacks.append('node')
    if any(w in prompt_lower for w in ['python', 'fastapi', 'django']):
        suggested_stacks.append('python')
    if any(w in prompt_lower for w in ['react', 'next', 'frontend']):
        suggested_stacks.append('react')

    return AnalyzePromptResponse(
        intent=request.prompt[:200],
        keywords=tech_keywords,
        suggested_stacks=suggested_stacks,
        embedding=embedding,
    )
