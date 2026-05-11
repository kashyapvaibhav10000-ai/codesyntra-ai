import { Job } from 'bullmq';
import { PrismaClient } from '@prisma/client';
import axios from 'axios';
import { config } from '../config';
import { logger } from '../logger';
import type {
  RecommendationResult,
  RankedRepository,
  ProductionGap,
  ArchitectureSuggestion,
  ModuleRecommendation,
} from '@codesyntra/shared';

const prisma = new PrismaClient();

export interface ProcessRecommendationJobData {
  sessionId: string;
  userId: string;
  uploadedProjectId?: string;
  repositoryUrl?: string;
  prompt?: string;
}

// ─── Scoring helpers ──────────────────────────────────────────────────────────

function cosineSimilarity(a: number[], b: number[]): number {
  if (a.length !== b.length || a.length === 0) return 0;
  let dot = 0, normA = 0, normB = 0;
  for (let i = 0; i < a.length; i++) {
    dot += a[i]! * b[i]!;
    normA += a[i]! * a[i]!;
    normB += b[i]! * b[i]!;
  }
  const denom = Math.sqrt(normA) * Math.sqrt(normB);
  return denom === 0 ? 0 : dot / denom;
}

function architectureScore(
  repoPattern: string,
  projectFrameworks: string[],
): number {
  const fw = projectFrameworks.map((f) => f.toLowerCase());
  const microserviceSignals = ['kafka', 'rabbitmq', 'kubernetes', 'docker'];
  const eventSignals = ['kafka', 'rabbitmq', 'eventbus', 'nats'];
  const serverlessSignals = ['serverless', 'lambda', 'faas'];

  let inferredPattern = 'layered';
  if (microserviceSignals.some((s) => fw.includes(s))) inferredPattern = 'microservices';
  else if (eventSignals.some((s) => fw.includes(s))) inferredPattern = 'event-driven';
  else if (serverlessSignals.some((s) => fw.includes(s))) inferredPattern = 'serverless';

  return repoPattern === inferredPattern ? 1.0 : repoPattern === 'layered' ? 0.6 : 0.4;
}

function compatibilityScore(
  repoLanguage: string | null,
  repoFrameworks: string[],
  projectStack: string,
  projectFrameworks: string[],
): number {
  if (!repoLanguage) return 0.3;
  const langMap: Record<string, string[]> = {
    node: ['JavaScript', 'TypeScript'],
    python: ['Python'],
    go: ['Go'],
    rust: ['Rust'],
    java: ['Java', 'Kotlin'],
    dotnet: ['C#'],
    react: ['JavaScript', 'TypeScript'],
    vue: ['JavaScript', 'TypeScript'],
  };
  const langs = langMap[projectStack] ?? [];
  const langMatch = langs.some((l) => l.toLowerCase() === repoLanguage.toLowerCase());

  const sharedFrameworks = repoFrameworks.filter((f) =>
    projectFrameworks.map((pf) => pf.toLowerCase()).includes(f.toLowerCase()),
  ).length;

  const langScore = langMatch ? 0.6 : 0.2;
  const fwScore = Math.min(sharedFrameworks * 0.1, 0.4);
  return Math.min(langScore + fwScore, 1.0);
}

// ─── Production gap detection ─────────────────────────────────────────────────

function detectProductionGaps(
  frameworks: string[],
  hasDockerfile: boolean,
  hasCiCd: boolean,
): ProductionGap[] {
  const gaps: ProductionGap[] = [];
  const fw = frameworks.map((f) => f.toLowerCase());

  if (!hasDockerfile) {
    gaps.push({
      category: 'reliability',
      severity: 'high',
      description: 'No Dockerfile found — deployment environment not containerized',
      recommendation: 'Add a multi-stage Dockerfile with non-root user and health check',
    });
  }

  if (!hasCiCd) {
    gaps.push({
      category: 'reliability',
      severity: 'high',
      description: 'No CI/CD pipeline detected',
      recommendation: 'Add GitHub Actions workflow with lint, test, and deploy stages',
    });
  }

  const hasAuth = fw.some((f) => ['passport', 'jwt', 'oauth', 'keycloak', 'auth0'].includes(f));
  if (!hasAuth) {
    gaps.push({
      category: 'security',
      severity: 'critical',
      description: 'No authentication library detected',
      recommendation: 'Implement JWT-based auth or OAuth2 via passport.js / NextAuth',
    });
  }

  const hasRateLimit = fw.some((f) => ['express-rate-limit', 'throttler', 'rate-limiter-flexible'].includes(f));
  if (!hasRateLimit) {
    gaps.push({
      category: 'security',
      severity: 'medium',
      description: 'No rate limiting detected',
      recommendation: 'Add rate limiting at API gateway or application layer',
    });
  }

  const hasObservability = fw.some((f) => ['prom-client', 'opentelemetry', 'datadog', 'newrelic', 'winston', 'pino'].includes(f));
  if (!hasObservability) {
    gaps.push({
      category: 'observability',
      severity: 'high',
      description: 'No observability tooling (metrics/logging/tracing) detected',
      recommendation: 'Add structured logging (pino/winston), Prometheus metrics, and distributed tracing',
    });
  }

  const hasCache = fw.some((f) => ['redis', 'ioredis', 'cache-manager', 'memcached'].includes(f));
  if (!hasCache) {
    gaps.push({
      category: 'performance',
      severity: 'medium',
      description: 'No caching layer detected',
      recommendation: 'Add Redis caching for expensive queries and session storage',
    });
  }

  return gaps;
}

// ─── Architecture suggestion ──────────────────────────────────────────────────

async function getArchitectureSuggestions(
  frameworks: string[],
): Promise<ArchitectureSuggestion[]> {
  const patterns = await prisma.architecturePattern.findMany({ take: 3 });
  return patterns.map((p) => ({
    pattern: p.pattern,
    description: p.description,
    benefits: p.benefits,
    tradeoffs: p.tradeoffs,
    applicableWhen: p.keywords.slice(0, 2).join(', '),
  }));
}

// ─── Module recommendations ───────────────────────────────────────────────────

function getModuleRecommendations(
  projectStack: string,
  gaps: ProductionGap[],
): ModuleRecommendation[] {
  const modules: ModuleRecommendation[] = [];

  if (gaps.some((g) => g.category === 'observability')) {
    modules.push({
      name: 'pino',
      description: 'Low-overhead structured logger for Node.js',
      npmPackage: 'pino',
      pypiPackage: null,
      githubUrl: 'https://github.com/pinojs/pino',
      reason: 'No structured logging detected — pino has minimal overhead and JSON output',
      compatibilityScore: projectStack === 'node' ? 0.95 : 0.5,
    });
  }

  if (gaps.some((g) => g.category === 'security' && g.description.includes('rate limit'))) {
    const isNode = ['node', 'react', 'vue'].includes(projectStack);
    modules.push({
      name: isNode ? 'express-rate-limit' : 'slowapi',
      description: isNode ? 'Rate limiting middleware for Express' : 'Rate limiting for FastAPI/Starlette',
      npmPackage: isNode ? 'express-rate-limit' : null,
      pypiPackage: isNode ? null : 'slowapi',
      githubUrl: null,
      reason: 'No rate limiting detected — add to protect APIs from abuse',
      compatibilityScore: 0.9,
    });
  }

  if (gaps.some((g) => g.category === 'performance')) {
    modules.push({
      name: 'ioredis',
      description: 'Full-featured Redis client for Node.js',
      npmPackage: 'ioredis',
      pypiPackage: 'redis',
      githubUrl: 'https://github.com/redis/ioredis',
      reason: 'No caching layer detected — Redis dramatically reduces DB load',
      compatibilityScore: 0.9,
    });
  }

  return modules;
}

// ─── Embed via AI engine ──────────────────────────────────────────────────────

async function embedText(text: string): Promise<number[]> {
  const { data } = await axios.post<{ embedding: number[]; model: string }>(
    `${config.aiEngineUrl}/embed`,
    { text },
    { headers: { 'X-API-Key': config.aiEngineApiKey }, timeout: 30_000 },
  );
  return data.embedding;
}

// ─── Main processor ───────────────────────────────────────────────────────────

export async function processRecommendationProcessor(
  job: Job<ProcessRecommendationJobData>,
): Promise<void> {
  const { sessionId, userId, uploadedProjectId, prompt } = job.data;
  const startMs = Date.now();

  logger.info('Processing recommendation', { sessionId, userId });

  await prisma.recommendationHistory.update({
    where: { id: sessionId },
    data: { status: 'processing' },
  });

  // ── Get project embedding ──────────────────────────────────────────────────
  let projectVector: number[] | null = null;
  let projectStack = 'unknown';
  let projectFrameworks: string[] = [];
  let projectHasDockerfile = false;
  let projectHasCiCd = false;

  if (uploadedProjectId) {
    const project = await prisma.uploadedProject.findUnique({
      where: { id: uploadedProjectId },
      include: { embeddings: { orderBy: { createdAt: 'desc' }, take: 1 } },
    });
    if (project) {
      projectStack = project.detectedStack ?? 'unknown';
      projectFrameworks = project.detectedFrameworks;
      projectVector = project.embeddings[0]?.vector ?? null;
    }
  }

  if (!projectVector && prompt) {
    projectVector = await embedText(prompt);
  }

  if (!projectVector) {
    throw new Error('Could not obtain project embedding — no uploadedProjectId or prompt provided');
  }

  // ── Score repositories ─────────────────────────────────────────────────────
  const repoEmbeddings = await prisma.embedding.findMany({
    where: { repositoryId: { not: null } },
    include: {
      repository: {
        select: {
          id: true,
          fullName: true,
          name: true,
          description: true,
          url: true,
          stars: true,
          language: true,
          topics: true,
          frameworks: true,
          techStack: true,
          architecturePattern: true,
          hasDockerfile: true,
          hasCiCd: true,
        },
      },
    },
    take: 2000,
  });

  const scored: RankedRepository[] = [];

  for (const emb of repoEmbeddings) {
    const repo = emb.repository;
    if (!repo) continue;

    const semantic = cosineSimilarity(projectVector, emb.vector);
    if (semantic < 0.3) continue;

    const compat = compatibilityScore(
      repo.language,
      repo.frameworks,
      projectStack,
      projectFrameworks,
    );
    const arch = architectureScore(repo.architecturePattern, projectFrameworks);
    const featureRelevance = Math.min(
      (repo.stars / 50_000) * 0.4 + semantic * 0.6,
      1.0,
    );
    const combined = semantic * 0.4 + compat * 0.3 + arch * 0.2 + featureRelevance * 0.1;

    scored.push({
      repository: {
        id: repo.id,
        fullName: repo.fullName,
        description: repo.description ?? null,
        url: repo.url,
        stars: repo.stars,
        language: repo.language ?? null,
        topics: repo.topics,
      },
      scores: {
        semantic: Math.round(semantic * 1000) / 1000,
        compatibility: Math.round(compat * 1000) / 1000,
        architecture: Math.round(arch * 1000) / 1000,
        featureRelevance: Math.round(featureRelevance * 1000) / 1000,
        combined: Math.round(combined * 1000) / 1000,
      },
      reason: `${Math.round(semantic * 100)}% semantic match, ${repo.techStack} stack, ${repo.architecturePattern} pattern`,
    });

    // persist compatibility score
    const projectHash = uploadedProjectId ?? prompt?.slice(0, 64) ?? 'prompt';
    await prisma.compatibilityScore.upsert({
      where: { repositoryId_projectHash: { repositoryId: repo.id, projectHash } },
      create: {
        repositoryId: repo.id,
        projectHash,
        semantic,
        compatibility: compat,
        architecture: arch,
        combined,
      },
      update: { semantic, compatibility: compat, architecture: arch, combined, computedAt: new Date() },
    });
  }

  scored.sort((a, b) => b.scores.combined - a.scores.combined);
  const topRepos = scored.slice(0, 10);

  // ── Production gaps + architecture suggestions ────────────────────────────
  const gaps = detectProductionGaps(projectFrameworks, projectHasDockerfile, projectHasCiCd);
  const archSuggestions = await getArchitectureSuggestions(projectFrameworks);
  const modules = getModuleRecommendations(projectStack, gaps);

  const result: RecommendationResult = {
    repositories: topRepos,
    modules,
    architectureSuggestions: archSuggestions,
    productionGaps: gaps,
    infrastructureImprovements: [
      'Add health check endpoints (/health/live, /health/ready)',
      'Configure horizontal pod autoscaling for production traffic spikes',
      'Add database connection pooling (PgBouncer) to handle concurrent requests',
      'Implement graceful shutdown with SIGTERM handler and drain timeout',
    ],
    processingTimeMs: Date.now() - startMs,
  };

  await prisma.recommendationHistory.update({
    where: { id: sessionId },
    data: {
      status: 'completed',
      result: result as object,
      processingTimeMs: result.processingTimeMs,
    },
  });

  logger.info('Recommendation complete', {
    sessionId,
    repos: topRepos.length,
    gaps: gaps.length,
    processingTimeMs: result.processingTimeMs,
  });
}
