-- Enable extensions
CREATE EXTENSION IF NOT EXISTS "uuid-ossp";
CREATE EXTENSION IF NOT EXISTS "vector";
CREATE EXTENSION IF NOT EXISTS "pg_trgm";
CREATE EXTENSION IF NOT EXISTS "btree_gin";

-- CreateTable users
CREATE TABLE "users" (
    "id" UUID NOT NULL DEFAULT uuid_generate_v4(),
    "github_id" TEXT NOT NULL,
    "username" TEXT NOT NULL,
    "email" TEXT,
    "avatar_url" TEXT,
    "name" TEXT,
    "created_at" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updated_at" TIMESTAMP(3) NOT NULL,

    CONSTRAINT "users_pkey" PRIMARY KEY ("id")
);

CREATE UNIQUE INDEX "users_github_id_key" ON "users"("github_id");
CREATE INDEX "users_github_id_idx" ON "users"("github_id");

-- CreateTable repositories
CREATE TABLE "repositories" (
    "id" UUID NOT NULL DEFAULT uuid_generate_v4(),
    "github_id" INTEGER NOT NULL,
    "full_name" TEXT NOT NULL,
    "name" TEXT NOT NULL,
    "description" TEXT,
    "url" TEXT NOT NULL,
    "stars" INTEGER NOT NULL DEFAULT 0,
    "forks" INTEGER NOT NULL DEFAULT 0,
    "language" TEXT,
    "topics" TEXT[] DEFAULT ARRAY[]::TEXT[],
    "frameworks" TEXT[] DEFAULT ARRAY[]::TEXT[],
    "dependencies" TEXT[] DEFAULT ARRAY[]::TEXT[],
    "license" TEXT,
    "contributor_count" INTEGER NOT NULL DEFAULT 0,
    "last_commit_at" TIMESTAMP(3),
    "has_dockerfile" BOOLEAN NOT NULL DEFAULT false,
    "has_ci_cd" BOOLEAN NOT NULL DEFAULT false,
    "readme_summary" TEXT,
    "tech_stack" TEXT NOT NULL DEFAULT 'unknown',
    "architecture_pattern" TEXT NOT NULL DEFAULT 'unknown',
    "is_indexed" BOOLEAN NOT NULL DEFAULT false,
    "created_at" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updated_at" TIMESTAMP(3) NOT NULL,

    CONSTRAINT "repositories_pkey" PRIMARY KEY ("id")
);

CREATE UNIQUE INDEX "repositories_github_id_key" ON "repositories"("github_id");
CREATE UNIQUE INDEX "repositories_full_name_key" ON "repositories"("full_name");
CREATE INDEX "repositories_stars_idx" ON "repositories"("stars" DESC);
CREATE INDEX "repositories_tech_stack_idx" ON "repositories"("tech_stack");
CREATE INDEX "repositories_language_idx" ON "repositories"("language");
CREATE INDEX "repositories_is_indexed_idx" ON "repositories"("is_indexed");
-- Trigram indexes for fast text search
CREATE INDEX "repositories_name_trgm_idx" ON "repositories" USING gin("name" gin_trgm_ops);
CREATE INDEX "repositories_description_trgm_idx" ON "repositories" USING gin("description" gin_trgm_ops) WHERE description IS NOT NULL;
-- GIN index on topics array
CREATE INDEX "repositories_topics_idx" ON "repositories" USING gin("topics");

-- CreateTable repository_metadata
CREATE TABLE "repository_metadata" (
    "id" UUID NOT NULL DEFAULT uuid_generate_v4(),
    "repository_id" UUID NOT NULL,
    "package_json" JSONB,
    "requirements_txt" TEXT,
    "dockerfile_content" TEXT,
    "ci_cd_config" JSONB,
    "raw_dependencies" TEXT[] DEFAULT ARRAY[]::TEXT[],
    "detected_frameworks" TEXT[] DEFAULT ARRAY[]::TEXT[],
    "scanned_at" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,

    CONSTRAINT "repository_metadata_pkey" PRIMARY KEY ("id")
);

CREATE UNIQUE INDEX "repository_metadata_repository_id_key" ON "repository_metadata"("repository_id");
ALTER TABLE "repository_metadata" ADD CONSTRAINT "repository_metadata_repository_id_fkey"
    FOREIGN KEY ("repository_id") REFERENCES "repositories"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- CreateTable embeddings
CREATE TABLE "embeddings" (
    "id" UUID NOT NULL DEFAULT uuid_generate_v4(),
    "repository_id" UUID,
    "project_id" UUID,
    "vector" FLOAT8[] NOT NULL,
    "model_version" TEXT NOT NULL,
    "dimensions" INTEGER NOT NULL,
    "created_at" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,

    CONSTRAINT "embeddings_pkey" PRIMARY KEY ("id")
);

CREATE INDEX "embeddings_repository_id_idx" ON "embeddings"("repository_id");
CREATE INDEX "embeddings_project_id_idx" ON "embeddings"("project_id");

-- CreateTable uploaded_projects
CREATE TABLE "uploaded_projects" (
    "id" UUID NOT NULL DEFAULT uuid_generate_v4(),
    "user_id" UUID NOT NULL,
    "original_filename" TEXT NOT NULL,
    "file_path" TEXT NOT NULL,
    "file_hash" TEXT NOT NULL,
    "file_size_bytes" INTEGER NOT NULL,
    "status" TEXT NOT NULL DEFAULT 'pending',
    "detected_stack" TEXT,
    "detected_frameworks" TEXT[] DEFAULT ARRAY[]::TEXT[],
    "created_at" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updated_at" TIMESTAMP(3) NOT NULL,

    CONSTRAINT "uploaded_projects_pkey" PRIMARY KEY ("id")
);

CREATE INDEX "uploaded_projects_user_id_idx" ON "uploaded_projects"("user_id");
CREATE INDEX "uploaded_projects_file_hash_idx" ON "uploaded_projects"("file_hash");
ALTER TABLE "uploaded_projects" ADD CONSTRAINT "uploaded_projects_user_id_fkey"
    FOREIGN KEY ("user_id") REFERENCES "users"("id") ON DELETE CASCADE ON UPDATE CASCADE;
ALTER TABLE "embeddings" ADD CONSTRAINT "embeddings_project_id_fkey"
    FOREIGN KEY ("project_id") REFERENCES "uploaded_projects"("id") ON DELETE CASCADE ON UPDATE CASCADE;
ALTER TABLE "embeddings" ADD CONSTRAINT "embeddings_repository_id_fkey"
    FOREIGN KEY ("repository_id") REFERENCES "repositories"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- CreateTable recommendation_history
CREATE TABLE "recommendation_history" (
    "id" UUID NOT NULL DEFAULT uuid_generate_v4(),
    "user_id" UUID NOT NULL,
    "uploaded_project_id" UUID,
    "repository_url" TEXT,
    "prompt_text" TEXT,
    "status" TEXT NOT NULL DEFAULT 'pending',
    "result" JSONB,
    "processing_time_ms" INTEGER,
    "created_at" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updated_at" TIMESTAMP(3) NOT NULL,

    CONSTRAINT "recommendation_history_pkey" PRIMARY KEY ("id")
);

CREATE INDEX "recommendation_history_user_id_idx" ON "recommendation_history"("user_id");
CREATE INDEX "recommendation_history_status_idx" ON "recommendation_history"("status");
ALTER TABLE "recommendation_history" ADD CONSTRAINT "recommendation_history_user_id_fkey"
    FOREIGN KEY ("user_id") REFERENCES "users"("id") ON DELETE CASCADE ON UPDATE CASCADE;
ALTER TABLE "recommendation_history" ADD CONSTRAINT "recommendation_history_uploaded_project_id_fkey"
    FOREIGN KEY ("uploaded_project_id") REFERENCES "uploaded_projects"("id") ON DELETE SET NULL ON UPDATE CASCADE;

-- CreateTable compatibility_scores
CREATE TABLE "compatibility_scores" (
    "id" UUID NOT NULL DEFAULT uuid_generate_v4(),
    "repository_id" UUID NOT NULL,
    "project_hash" TEXT NOT NULL,
    "semantic" FLOAT8 NOT NULL,
    "compatibility" FLOAT8 NOT NULL,
    "architecture" FLOAT8 NOT NULL,
    "combined" FLOAT8 NOT NULL,
    "computed_at" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,

    CONSTRAINT "compatibility_scores_pkey" PRIMARY KEY ("id")
);

CREATE UNIQUE INDEX "compatibility_scores_repository_id_project_hash_key" ON "compatibility_scores"("repository_id", "project_hash");
CREATE INDEX "compatibility_scores_project_hash_combined_idx" ON "compatibility_scores"("project_hash", "combined" DESC);
ALTER TABLE "compatibility_scores" ADD CONSTRAINT "compatibility_scores_repository_id_fkey"
    FOREIGN KEY ("repository_id") REFERENCES "repositories"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- CreateTable architecture_patterns
CREATE TABLE "architecture_patterns" (
    "id" UUID NOT NULL DEFAULT uuid_generate_v4(),
    "pattern" TEXT NOT NULL,
    "description" TEXT NOT NULL,
    "benefits" TEXT[] DEFAULT ARRAY[]::TEXT[],
    "tradeoffs" TEXT[] DEFAULT ARRAY[]::TEXT[],
    "keywords" TEXT[] DEFAULT ARRAY[]::TEXT[],
    "created_at" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,

    CONSTRAINT "architecture_patterns_pkey" PRIMARY KEY ("id")
);

CREATE UNIQUE INDEX "architecture_patterns_pattern_key" ON "architecture_patterns"("pattern");

-- CreateTable worker_jobs
CREATE TABLE "worker_jobs" (
    "id" UUID NOT NULL DEFAULT uuid_generate_v4(),
    "queue_name" TEXT NOT NULL,
    "job_id" TEXT NOT NULL,
    "status" TEXT NOT NULL DEFAULT 'waiting',
    "data" JSONB NOT NULL,
    "attempts" INTEGER NOT NULL DEFAULT 0,
    "max_attempts" INTEGER NOT NULL DEFAULT 3,
    "failed_reason" TEXT,
    "created_at" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "processed_at" TIMESTAMP(3),
    "finished_at" TIMESTAMP(3),

    CONSTRAINT "worker_jobs_pkey" PRIMARY KEY ("id")
);

CREATE INDEX "worker_jobs_queue_name_status_idx" ON "worker_jobs"("queue_name", "status");
CREATE INDEX "worker_jobs_job_id_idx" ON "worker_jobs"("job_id");

-- Prisma migration state marker
INSERT INTO "_prisma_migrations" ("id", "checksum", "finished_at", "migration_name", "logs", "rolled_back_at", "started_at", "applied_steps_count")
VALUES (uuid_generate_v4(), 'phase4_init', NOW(), '20260511000001_init', NULL, NULL, NOW(), 1)
ON CONFLICT DO NOTHING;
