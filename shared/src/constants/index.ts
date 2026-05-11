export const API_VERSION = 'v1';
export const API_PREFIX = `/api/${API_VERSION}`;

export const CACHE_TTL = {
  REPO_SCAN: 60 * 60 * 24,        // 24h
  RECOMMENDATION: 60 * 60,          // 1h
  SEARCH_RESULTS: 60 * 15,          // 15min
  USER_SESSION: 60 * 60 * 24 * 7,  // 7 days
} as const;

export const PAGINATION = {
  DEFAULT_PAGE: 1,
  DEFAULT_LIMIT: 20,
  MAX_LIMIT: 100,
} as const;

export const WORKER = {
  MAX_RETRIES: 3,
  BACKOFF_DELAY_MS: 1000,
  BACKOFF_MULTIPLIER: 2,
  JOB_TIMEOUT_MS: 30_000,
} as const;

export const AI_ENGINE = {
  MODEL_NAME: 'all-MiniLM-L6-v2',
  EMBEDDING_DIMENSIONS: 384,
  MAX_BATCH_SIZE: 32,
  SIMILARITY_THRESHOLD: 0.6,
  TOP_K_RESULTS: 10,
} as const;

export const SEARCH = {
  MAX_RESULTS: 100,
  DEFAULT_RESULTS: 10,
  SEMANTIC_WEIGHT: 0.5,
  STAR_WEIGHT: 0.2,
  COMPATIBILITY_WEIGHT: 0.3,
} as const;

export const TECH_STACKS = ['node', 'python', 'react', 'vue', 'go', 'rust', 'java', 'php', 'ruby'] as const;

export const RATE_LIMIT = {
  TTL_SECONDS: 60,
  MAX_REQUESTS: 100,
} as const;
