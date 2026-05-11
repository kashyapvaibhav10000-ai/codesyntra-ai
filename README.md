<div align="center">

```
 ██████╗ ██████╗ ██████╗ ███████╗███████╗██╗   ██╗███╗   ██╗████████╗██████╗  █████╗
██╔════╝██╔═══██╗██╔══██╗██╔════╝██╔════╝╚██╗ ██╔╝████╗  ██║╚══██╔══╝██╔══██╗██╔══██╗
██║     ██║   ██║██║  ██║█████╗  ███████╗ ╚████╔╝ ██╔██╗ ██║   ██║   ██████╔╝███████║
██║     ██║   ██║██║  ██║██╔══╝  ╚════██║  ╚██╔╝  ██║╚██╗██║   ██║   ██╔══██╗██╔══██║
╚██████╗╚██████╔╝██████╔╝███████╗███████║   ██║   ██║ ╚████║   ██║   ██║  ██║██║  ██║
 ╚═════╝ ╚═════╝ ╚═════╝ ╚══════╝╚══════╝   ╚═╝   ╚═╝  ╚═══╝   ╚═╝   ╚═╝  ╚═╝╚═╝  ╚═╝
```

### *Making development easy*

[![TypeScript](https://img.shields.io/badge/TypeScript-5.4-3178C6?style=flat-square&logo=typescript&logoColor=white)](https://www.typescriptlang.org/)
[![Python](https://img.shields.io/badge/Python-3.11-3776AB?style=flat-square&logo=python&logoColor=white)](https://www.python.org/)
[![NestJS](https://img.shields.io/badge/NestJS-10-E0234E?style=flat-square&logo=nestjs&logoColor=white)](https://nestjs.com/)
[![Next.js](https://img.shields.io/badge/Next.js-14-000000?style=flat-square&logo=nextdotjs&logoColor=white)](https://nextjs.org/)
[![PostgreSQL](https://img.shields.io/badge/PostgreSQL-16-336791?style=flat-square&logo=postgresql&logoColor=white)](https://www.postgresql.org/)
[![Redis](https://img.shields.io/badge/Redis-7.2-DC382D?style=flat-square&logo=redis&logoColor=white)](https://redis.io/)
[![Elasticsearch](https://img.shields.io/badge/Elasticsearch-8.13-005571?style=flat-square&logo=elasticsearch&logoColor=white)](https://www.elastic.co/)
[![Docker](https://img.shields.io/badge/Docker-compose-2496ED?style=flat-square&logo=docker&logoColor=white)](https://www.docker.com/)
[![License: MIT](https://img.shields.io/badge/License-MIT-yellow.svg?style=flat-square)](LICENSE)
[![PRs Welcome](https://img.shields.io/badge/PRs-welcome-brightgreen.svg?style=flat-square)](CONTRIBUTING.md)

**AI-powered repository, module & architecture intelligence platform.**  
*Upload source code. Get compatible repositories, reusable modules, scalable architectures, and production-ready implementations — instantly.*

`🔍 Semantic Search` &nbsp;·&nbsp; `🤖 AI Recommendations` &nbsp;·&nbsp; `🏗️ Architecture Detection`

</div>

---

## 📸 Demo

<div align="center">

> **Screenshot / GIF placeholder**  
> *(Add `docs/demo.gif` to display live preview)*

```
┌─────────────────────────────────────────────────────────────┐
│                    CodeSyntra AI  —  Demo                   │
│                                                             │
│  Upload project.zip  ──►  AI Analysis  ──►  Recommendations │
│                                                             │
│  ✓ Tech stack detected: Node.js + React                     │
│  ✓ Architecture: Microservices (87% confidence)             │
│  ✓ 3 production gaps found                                  │
│  ✓ 10 compatible repos ranked by semantic similarity        │
└─────────────────────────────────────────────────────────────┘
```

</div>

### How It Works

```
  ┌──────────────┐     ┌───────────────────┐     ┌─────────────────────┐
  │  1. Upload   │     │   2. AI Analysis  │     │  3. Intelligence    │
  │              │     │                   │     │                     │
  │  Source code │────►│  Embed + Detect   │────►│  Repos  ·  Modules  │
  │  ZIP / URL   │     │  Stack + Pattern  │     │  Arch   ·  Gaps     │
  └──────────────┘     └───────────────────┘     └─────────────────────┘
        │                      │                          │
    Any language          sentence-transformers      Ranked by
    or framework          all-MiniLM-L6-v2          combined score
```

---

## ✨ Features

| Feature | Description |
|---------|-------------|
| 🔎 **Repository Recommendation Engine** | Ranks 500+ seeded repos by semantic similarity, stack compatibility, and architecture alignment |
| 🧩 **AI Module Recommendation** | Suggests missing npm / PyPI packages based on detected production gaps |
| 📦 **Dependency Intelligence** | Parses `package.json`, `requirements.txt`, `Cargo.toml` — extracts real dependency graph |
| 🏛️ **Architecture Detection** | Identifies microservices, event-driven, hexagonal, serverless, GitOps, layered patterns |
| 🔍 **Semantic AI Search** | Hybrid Elasticsearch + Prisma full-text search with fuzzy matching and relevance ranking |
| 🛡️ **Production Readiness Analysis** | Detects missing auth, rate limiting, observability, caching, Docker, and CI/CD gaps |

---

## 🛠️ Tech Stack

| Layer | Technologies | Purpose |
|-------|-------------|---------|
| **Frontend** | Next.js 14, React, Tailwind CSS, Zustand, React Query | UI, state management, API layer |
| **Backend API** | NestJS 10, TypeScript, Passport.js, JWT | REST API, auth, business logic |
| **AI Engine** | Python 3.11, FastAPI, sentence-transformers | Embeddings, stack detection, scoring |
| **Database** | PostgreSQL 16 + pgvector | Relational data, vector embeddings |
| **Search** | Elasticsearch 8.13 | Full-text + semantic hybrid search |
| **Cache / Queue** | Redis 7.2 + BullMQ | Session cache, job queues, rate limiting |
| **ORM** | Prisma 5 | Type-safe DB access, migrations, seed |
| **Workers** | BullMQ workers, prom-client | Async scanning, embedding, indexing |
| **Monitoring** | Prometheus, Grafana, Loki | Metrics, dashboards, log aggregation |
| **Infrastructure** | Docker Compose, Nginx, GitHub Actions | Container orchestration, CI/CD |

---

## 🏗️ Architecture

```
                         ┌─────────────────────────────────┐
                         │         Nginx :80 / :443        │
                         └────────────────┬────────────────┘
                                          │
                         ┌────────────────▼────────────────┐
                         │     Next.js Frontend :3000      │
                         └────────────────┬────────────────┘
                                          │  REST API
                         ┌────────────────▼────────────────┐
                         │     NestJS Backend API :3001    │
                         │  Auth · Repos · Search · Upload │
                         └──┬────────┬──────────┬──────────┘
                            │        │          │
              ┌─────────────▼─┐  ┌───▼────┐  ┌─▼──────────────┐
              │  PostgreSQL   │  │ Redis  │  │ Elasticsearch  │
              │  :5432        │  │ :6379  │  │ :9200          │
              │  pgvector     │  │ cache  │  │ full-text      │
              └───────────────┘  └───┬────┘  └────────────────┘
                                     │ BullMQ queues
              ┌──────────────────────▼──────────────────────────┐
              │               BullMQ Workers :3003              │
              │  github-scanner · embedding · indexer · rec     │
              └──────────────────────┬──────────────────────────┘
                                     │ HTTP
              ┌──────────────────────▼──────────────────────────┐
              │           Python AI Engine :8000                │
              │   /embed · /analyze · /index · /recommendations │
              │   sentence-transformers  ·  asyncpg scoring     │
              └──────────────────────┬──────────────────────────┘
                                     │
              ┌──────────────────────▼──────────────────────────┐
              │         Recommendation Engine (in-worker)       │
              │  Semantic · Compatibility · Architecture Score  │
              │  Production Gap Detection · Module Suggestions  │
              └─────────────────────────────────────────────────┘

              ┌─────────────────────────────────────────────────┐
              │  Prometheus :9090 → Grafana :3002               │
              │  Loki :3100  → Grafana (logs)                   │
              └─────────────────────────────────────────────────┘
```

---

## 🚀 Quick Start

### Prerequisites

- **Docker** ≥ 24.0 + **Docker Compose** ≥ 2.24
- **Node.js** ≥ 20.x (for local dev)
- **Python** ≥ 3.11 (for AI engine local dev)
- GitHub OAuth App (for auth)

### 1. Clone

```bash
git clone https://github.com/your-username/codesyntra-ai.git
cd codesyntra-ai
```

### 2. Environment Setup

```bash
cp .env.example .env
```

Edit `.env` — minimum required vars:

```env
JWT_SECRET=your_minimum_32_character_secret_here
GITHUB_CLIENT_ID=your_github_oauth_app_client_id
GITHUB_CLIENT_SECRET=your_github_oauth_app_client_secret
GITHUB_CALLBACK_URL=http://localhost:3001/api/v1/auth/github/callback
AI_ENGINE_API_KEY=your_internal_api_key_min_32_chars
DATABASE_PASSWORD=strong_postgres_password
```

### 3. Start All Services

```bash
docker compose up -d
```

### 4. Run Migrations + Seed

```bash
# Wait for postgres to be healthy, then:
docker compose exec backend npx prisma migrate deploy
docker compose exec backend npx prisma db seed
```

### 5. Access

| Service | URL | Credentials |
|---------|-----|-------------|
| **Frontend** | http://localhost:3000 | GitHub OAuth |
| **Backend API** | http://localhost:3001/api/v1 | JWT Bearer |
| **API Docs** (dev) | http://localhost:3001/docs | — |
| **AI Engine** (dev) | http://localhost:8000/docs | — |
| **Grafana** | http://localhost:3002 | admin / `GRAFANA_ADMIN_PASSWORD` |
| **Prometheus** | http://localhost:9090 | — |

---

## 📋 Development Phases

| Phase | Name | Status | Description |
|-------|------|--------|-------------|
| **1** | Infrastructure Scaffold | ✅ Complete | Turborepo monorepo, Docker Compose, all service Dockerfiles, shared package, CI skeleton |
| **2** | Frontend | ✅ Complete | Next.js 14 app router, all pages, Zustand stores, React Query hooks, component library |
| **3** | Backend API | ✅ Complete | NestJS modules: auth, repository, upload, search, recommendation, prompt, worker, indexing |
| **4** | Database + Seed | ✅ Complete | Prisma schema + migrations, 500+ repos seeded across 11 tech stacks, architecture patterns |
| **5** | BullMQ Workers | ✅ Complete | github-scanner, embedding, ES indexer, recommendation workers; token rotator; Prometheus metrics |
| **6** | AI Engine | ✅ Complete | FastAPI: embed (single/batch), analyze/detect-stack, analyze/prompt, /index, /recommendations/compute |
| **7** | Elasticsearch | ✅ Complete | ES module in backend, hybrid search (ES → Prisma fallback), index creation, autocomplete |
| **8** | Recommendation Engine | ✅ Complete | Multi-signal scoring pipeline, production gap detection, architecture suggestions, module recommendations |
| **9** | Production Infra | ✅ Complete | Full docker-compose with app services + exporters, Grafana dashboards, Prometheus service discovery |

---

## 📁 Project Structure

<details>
<summary><strong>Expand full monorepo tree</strong></summary>

```
codesyntra-ai/
├── .github/
│   └── workflows/
│       └── ci.yml                    # Lint → Test → Build → Docker validation
├── ai-engine/                        # Python FastAPI — embeddings + analysis
│   ├── app/
│   │   ├── core/
│   │   │   └── config.py             # Pydantic settings (env vars)
│   │   ├── routers/
│   │   │   ├── analyze.py            # POST /analyze/detect-stack, /analyze/prompt
│   │   │   ├── embed.py              # POST /embed (single), /embed/batch
│   │   │   ├── health.py             # GET /health
│   │   │   ├── index_router.py       # POST /index → Elasticsearch
│   │   │   └── recommend.py          # POST /recommendations, /recommendations/compute
│   │   ├── services/
│   │   │   ├── embedding_service.py  # sentence-transformers + HuggingFace fallback
│   │   │   ├── index_service.py      # AsyncElasticsearch client + index management
│   │   │   └── recommendation_service.py  # asyncpg cosine scoring → CompatibilityScore
│   │   └── main.py                   # FastAPI app, CORS, Prometheus mount, lifespan
│   ├── tests/
│   ├── Dockerfile
│   └── requirements.txt
├── backend/                          # NestJS API
│   ├── prisma/
│   │   ├── data/                     # Seed data — 11 tech stack files, 500+ repos
│   │   │   ├── types.ts              # Shared RepoSeed interface
│   │   │   ├── repos-node.ts
│   │   │   ├── repos-python.ts
│   │   │   ├── repos-react.ts
│   │   │   ├── repos-vue.ts
│   │   │   ├── repos-go.ts
│   │   │   ├── repos-rust.ts
│   │   │   ├── repos-java.ts
│   │   │   ├── repos-dotnet.ts
│   │   │   ├── repos-mobile.ts
│   │   │   ├── repos-database.ts
│   │   │   ├── repos-infra.ts
│   │   │   └── architecture-patterns.ts
│   │   ├── migrations/               # Prisma migration history
│   │   ├── schema.prisma             # Full DB schema with pgvector
│   │   └── seed.ts                   # Seed runner — upserts all repos + patterns
│   ├── src/
│   │   ├── common/
│   │   │   ├── decorators/           # @CurrentUser, @Public
│   │   │   ├── filters/              # Global exception filter
│   │   │   └── interceptors/         # Transform response interceptor
│   │   ├── config/
│   │   │   ├── env.validation.ts     # class-validator env schema
│   │   │   └── redis.config.ts       # IORedis options builder
│   │   ├── elasticsearch/
│   │   │   ├── elasticsearch.module.ts   # Global NestJS module
│   │   │   └── elasticsearch.service.ts  # Hybrid search, autocomplete, index creation
│   │   ├── metrics/                  # Prometheus metrics controller
│   │   ├── modules/
│   │   │   ├── auth/                 # GitHub OAuth + JWT strategy
│   │   │   ├── health/               # /health endpoint
│   │   │   ├── indexing/             # Queue repos for embedding + ES indexing
│   │   │   ├── prompt/               # Analyze natural language prompts
│   │   │   ├── recommendation/       # Create + poll recommendation sessions
│   │   │   ├── repository/           # CRUD + GitHub scan trigger
│   │   │   ├── search/               # Hybrid search + autocomplete
│   │   │   ├── upload/               # ZIP upload, hash, queue
│   │   │   └── worker/               # Queue stats + retry failed jobs
│   │   ├── prisma/                   # PrismaModule + PrismaService
│   │   └── app.module.ts             # Root module wiring
│   ├── Dockerfile
│   └── package.json
├── frontend/                         # Next.js 14 app
│   ├── src/
│   │   ├── app/                      # App router pages
│   │   ├── components/               # UI component library
│   │   ├── hooks/                    # React Query hooks
│   │   ├── stores/                   # Zustand state stores
│   │   └── lib/                      # API client, utils
│   └── package.json
├── workers/                          # BullMQ async workers
│   ├── src/
│   │   ├── github/
│   │   │   ├── github.client.ts      # Octokit — fetchRepoMetadata/Content/Contributors
│   │   │   └── token-rotator.ts      # Round-robin GitHub token rotation w/ rate limit tracking
│   │   ├── metrics/
│   │   │   └── metrics.ts            # prom-client counters + histograms
│   │   ├── processors/
│   │   │   ├── scan-github-repo.processor.ts       # GitHub → DB → queue embed + index
│   │   │   └── process-recommendation.processor.ts # Multi-signal scoring + gap detection
│   │   ├── queues/
│   │   │   └── queues.ts             # 4 BullMQ Queue instances
│   │   ├── workers/
│   │   │   ├── github-scanner.worker.ts    # Concurrency 5, rate limiter 10/s
│   │   │   ├── embedding.worker.ts         # Concurrency 3 (AI engine bottleneck)
│   │   │   ├── indexer.worker.ts           # Concurrency 5
│   │   │   └── recommendation.worker.ts    # Concurrency 2
│   │   ├── config.ts                 # Env config
│   │   ├── logger.ts                 # Winston (JSON prod / colorized dev)
│   │   ├── redis.ts                  # IORedis with maxRetriesPerRequest: null
│   │   └── index.ts                  # Start all workers + metrics HTTP server
│   ├── Dockerfile
│   └── package.json
├── shared/                           # @codesyntra/shared — cross-package types + utils
│   └── src/
│       ├── types/                    # Repository, Recommendation, User, Worker types
│       ├── constants/                # QUEUE_NAMES, WORKER, AI_ENGINE, SEARCH constants
│       └── utils/                    # pagination, validation, hash helpers
├── monitoring/
│   ├── grafana/
│   │   ├── dashboards/
│   │   │   ├── dashboards.yml        # Grafana provisioning config
│   │   │   ├── workers.json          # Worker queue metrics dashboard
│   │   │   └── system-overview.json  # HTTP, DB, Redis, ES overview
│   │   └── datasources/
│   │       └── datasources.yml       # Prometheus + Loki datasources
│   ├── loki/
│   │   └── loki-config.yml
│   └── prometheus/
│       └── prometheus.yml            # Scrape configs — all services by docker name
├── infrastructure/
│   ├── docker/
│   │   └── postgres/
│   │       └── init.sql              # uuid-ossp + pgvector extensions
│   ├── nginx/
│   │   └── nginx.conf                # Reverse proxy config
│   └── scripts/
│       ├── dev-setup.sh
│       └── validate-env.sh
├── docker-compose.yml                # Full production stack — 15 services
├── package.json                      # Turborepo root — workspace scripts
├── turbo.json                        # Pipeline: build → test → lint
└── .env.example                      # All required env vars documented
```

</details>

---

## 🔌 API Endpoints

<details>
<summary><strong>Authentication</strong></summary>

| Method | Endpoint | Description | Auth |
|--------|----------|-------------|------|
| `GET` | `/api/v1/auth/github` | Initiate GitHub OAuth flow | No |
| `GET` | `/api/v1/auth/github/callback` | GitHub OAuth callback | No |
| `GET` | `/api/v1/auth/me` | Get current user profile | JWT |
| `POST` | `/api/v1/auth/logout` | Invalidate session | JWT |

</details>

<details>
<summary><strong>Repositories</strong></summary>

| Method | Endpoint | Description | Auth |
|--------|----------|-------------|------|
| `GET` | `/api/v1/repositories` | List repositories (paginated) | No |
| `GET` | `/api/v1/repositories/:id` | Get single repository | No |
| `POST` | `/api/v1/repositories/scan` | Trigger GitHub repo scan | JWT |
| `GET` | `/api/v1/repositories/:id/similar` | Get semantically similar repos | JWT |

</details>

<details>
<summary><strong>Upload</strong></summary>

| Method | Endpoint | Description | Auth |
|--------|----------|-------------|------|
| `POST` | `/api/v1/upload` | Upload project ZIP (max 50MB) | JWT |
| `GET` | `/api/v1/upload/:id` | Get upload status | JWT |
| `GET` | `/api/v1/upload` | List user uploads | JWT |

</details>

<details>
<summary><strong>Search</strong></summary>

| Method | Endpoint | Description | Auth |
|--------|----------|-------------|------|
| `GET` | `/api/v1/search?q=&stack=&language=&minStars=` | Hybrid search | No |
| `GET` | `/api/v1/search/autocomplete?q=` | Name autocomplete | No |

</details>

<details>
<summary><strong>Recommendations</strong></summary>

| Method | Endpoint | Description | Auth |
|--------|----------|-------------|------|
| `POST` | `/api/v1/recommendations` | Create recommendation session | JWT |
| `GET` | `/api/v1/recommendations/:id` | Poll session status + results | JWT |

</details>

<details>
<summary><strong>Prompt Analysis</strong></summary>

| Method | Endpoint | Description | Auth |
|--------|----------|-------------|------|
| `POST` | `/api/v1/prompt/analyze` | Analyze natural language prompt → repos | JWT |

</details>

<details>
<summary><strong>Admin / Workers</strong></summary>

| Method | Endpoint | Description | Auth |
|--------|----------|-------------|------|
| `GET` | `/api/v1/workers/stats` | BullMQ queue job counts | JWT |
| `POST` | `/api/v1/workers/retry/:queue` | Retry all failed jobs in queue | JWT |
| `POST` | `/api/v1/indexing/reindex` | Queue all un-indexed repos | JWT |

</details>

---

## ⚙️ Environment Variables

<details>
<summary><strong>Backend (.env)</strong></summary>

| Variable | Description | Required | Example |
|----------|-------------|----------|---------|
| `DATABASE_URL` | PostgreSQL connection string | ✅ | `postgresql://user:pass@localhost:5432/db` |
| `REDIS_URL` | Redis connection string | ✅ | `redis://localhost:6379` |
| `JWT_SECRET` | JWT signing secret (min 32 chars) | ✅ | `your-super-secret-key-minimum-32-chars` |
| `JWT_EXPIRY` | JWT token expiry | No | `7d` |
| `GITHUB_CLIENT_ID` | GitHub OAuth App client ID | ✅ | `Iv1.abc123` |
| `GITHUB_CLIENT_SECRET` | GitHub OAuth App client secret | ✅ | `abc123...` |
| `GITHUB_CALLBACK_URL` | OAuth callback URL | ✅ | `http://localhost:3001/api/v1/auth/github/callback` |
| `AI_ENGINE_URL` | Internal AI engine URL | No | `http://localhost:8000` |
| `AI_ENGINE_API_KEY` | Shared secret for internal API | ✅ | `internal-key-min-32-chars` |
| `ELASTICSEARCH_URL` | Elasticsearch endpoint | No | `http://localhost:9200` |
| `BACKEND_PORT` | Backend listen port | No | `3001` |
| `CORS_ORIGIN` | Allowed CORS origin | No | `http://localhost:3000` |

</details>

<details>
<summary><strong>AI Engine (.env)</strong></summary>

| Variable | Description | Required | Example |
|----------|-------------|----------|---------|
| `DATABASE_URL` | PostgreSQL connection string | ✅ | `postgresql://user:pass@localhost:5432/db` |
| `INTERNAL_API_KEY` | Must match `AI_ENGINE_API_KEY` | ✅ | `internal-key-min-32-chars` |
| `ELASTICSEARCH_URL` | Elasticsearch endpoint | No | `http://localhost:9200` |
| `MODEL_NAME` | sentence-transformers model | No | `all-MiniLM-L6-v2` |
| `HUGGINGFACE_API_KEY` | Fallback if local model unavailable | No | `hf_...` |
| `SIMILARITY_THRESHOLD` | Minimum cosine score for results | No | `0.6` |
| `TOP_K_RESULTS` | Max recommendations returned | No | `10` |

</details>

<details>
<summary><strong>Workers (.env)</strong></summary>

| Variable | Description | Required | Example |
|----------|-------------|----------|---------|
| `DATABASE_URL` | PostgreSQL connection string | ✅ | `postgresql://user:pass@localhost:5432/db` |
| `REDIS_URL` | Redis connection string | ✅ | `redis://localhost:6379` |
| `AI_ENGINE_URL` | Internal AI engine URL | ✅ | `http://localhost:8000` |
| `AI_ENGINE_API_KEY` | Shared internal secret | ✅ | `internal-key-min-32-chars` |
| `GITHUB_TOKENS` | Comma-separated GitHub PATs | No | `ghp_abc,ghp_def` |
| `WORKER_CONCURRENCY` | Parallel jobs per worker type | No | `5` |
| `METRICS_PORT` | Prometheus metrics HTTP port | No | `3003` |

</details>

---

## 🤝 Contributing

```
Fork repo  →  Create branch  →  Commit  →  Open PR
```

```bash
# Fork + clone
git clone https://github.com/YOUR_USERNAME/codesyntra-ai.git
cd codesyntra-ai

# Create feature branch
git checkout -b feat/your-feature-name

# Install dependencies
npm install

# Make changes, then commit
git commit -m "feat(scope): short description"

# Push + open PR
git push origin feat/your-feature-name
```

### Commit Convention

```
type(scope): description

Types:  feat | fix | docs | style | refactor | test | chore | perf
Scope:  backend | frontend | workers | ai-engine | shared | infra
```

**Examples:**
```
feat(workers): add github token rotation with per-token rate limit tracking
fix(search): fallback to prisma when elasticsearch is unreachable
perf(ai-engine): batch embed requests up to max_batch_size=32
```

---

## 🗺️ Roadmap

- [x] **Phase 1** — Infrastructure scaffold, Docker Compose, CI pipeline
- [x] **Phase 2** — Next.js 14 frontend — all pages, components, state management
- [x] **Phase 3** — NestJS backend — auth, 8 modules, Prisma schema
- [x] **Phase 4** — PostgreSQL schema, Prisma migrations, 500+ repo seed data
- [x] **Phase 5** — BullMQ workers — scanner, embedding, indexer, recommendation
- [x] **Phase 6** — Python AI Engine — embeddings, stack detection, recommendations API
- [x] **Phase 7** — Elasticsearch hybrid search integration in backend
- [x] **Phase 8** — Recommendation engine — multi-signal scoring, gap detection
- [x] **Phase 9** — Production Docker Compose, Grafana dashboards, exporters
- [ ] **Phase 10** — K8s Helm chart + Horizontal Pod Autoscaler
- [ ] **Phase 11** — GitHub App integration for direct repo analysis
- [ ] **Phase 12** — VS Code extension — inline repository recommendations

---

## 📄 License

MIT © 2026 CodeSyntra AI

```
Permission is hereby granted, free of charge, to any person obtaining a copy
of this software and associated documentation files (the "Software"), to deal
in the Software without restriction, including without limitation the rights
to use, copy, modify, merge, publish, distribute, sublicense, and/or sell
copies of the Software, and to permit persons to whom the Software is
furnished to do so, subject to the following conditions:

The above copyright notice and this permission notice shall be included in all
copies or substantial portions of the Software.
```

---

<div align="center">

Built with precision. Deployed with confidence.

**[⭐ Star this repo](https://github.com/your-username/codesyntra-ai)** if CodeSyntra AI saves you time.

</div>
