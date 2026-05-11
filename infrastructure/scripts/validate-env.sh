#!/usr/bin/env bash
set -euo pipefail

ENV_FILE="${1:-.env}"

if [[ ! -f "$ENV_FILE" ]]; then
  echo "ERROR: $ENV_FILE not found. Copy .env.example to .env and fill values." >&2
  exit 1
fi

# shellcheck disable=SC1090
source "$ENV_FILE"

REQUIRED_VARS=(
  DATABASE_URL
  REDIS_URL
  JWT_SECRET
  GITHUB_CLIENT_ID
  GITHUB_CLIENT_SECRET
  AI_ENGINE_API_KEY
)

MISSING=()
for VAR in "${REQUIRED_VARS[@]}"; do
  if [[ -z "${!VAR:-}" ]]; then
    MISSING+=("$VAR")
  fi
done

if [[ ${#MISSING[@]} -gt 0 ]]; then
  echo "ERROR: Missing required environment variables:" >&2
  printf '  - %s\n' "${MISSING[@]}" >&2
  exit 1
fi

JWT_LEN=${#JWT_SECRET}
if [[ $JWT_LEN -lt 32 ]]; then
  echo "ERROR: JWT_SECRET must be at least 32 characters (got $JWT_LEN)" >&2
  exit 1
fi

echo "✓ Environment validation passed"
