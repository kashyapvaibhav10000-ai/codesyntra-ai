#!/usr/bin/env bash
set -euo pipefail

ROOT_DIR="$(cd "$(dirname "${BASH_SOURCE[0]}")/../.." && pwd)"
cd "$ROOT_DIR"

echo "==> Setting up CodeSyntra AI development environment"

# Validate .env exists
if [[ ! -f .env ]]; then
  echo "==> Creating .env from .env.example"
  cp .env.example .env
  echo "  Edit .env with your values before running services."
fi

# Validate env
bash infrastructure/scripts/validate-env.sh .env

# Start infrastructure services
echo "==> Starting Docker services"
docker compose up -d postgres redis elasticsearch

# Wait for postgres
echo "==> Waiting for PostgreSQL..."
until docker compose exec -T postgres pg_isready -U codesyntra -d codesyntra_db 2>/dev/null; do
  sleep 2
done
echo "  PostgreSQL ready"

# Wait for redis
echo "==> Waiting for Redis..."
until docker compose exec -T redis redis-cli ping 2>/dev/null | grep -q PONG; do
  sleep 2
done
echo "  Redis ready"

# Install npm deps
echo "==> Installing Node.js dependencies"
npm ci

# Build shared package
echo "==> Building shared package"
npm run build --workspace=shared

# Run database migrations
echo "==> Running Prisma migrations"
cd backend && npx prisma migrate deploy && cd ..

echo ""
echo "==> Development environment ready!"
echo "  Run 'npm run dev' to start all services"
echo "  Frontend: http://localhost:3000"
echo "  Backend:  http://localhost:3001/api/v1"
echo "  AI:       http://localhost:8000/docs"
