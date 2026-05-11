export type TechStack =
  | 'node'
  | 'python'
  | 'react'
  | 'vue'
  | 'go'
  | 'rust'
  | 'java'
  | 'php'
  | 'ruby'
  | 'unknown';

export type ArchitecturePattern =
  | 'monolith'
  | 'microservices'
  | 'serverless'
  | 'event-driven'
  | 'layered'
  | 'unknown';

export interface Repository {
  id: string;
  githubId: number;
  fullName: string;
  name: string;
  description: string | null;
  url: string;
  stars: number;
  forks: number;
  language: string | null;
  topics: string[];
  frameworks: string[];
  dependencies: string[];
  license: string | null;
  contributorCount: number;
  lastCommitAt: Date | null;
  hasDockerfile: boolean;
  hasCiCd: boolean;
  readmeSummary: string | null;
  techStack: TechStack;
  architecturePattern: ArchitecturePattern;
  isIndexed: boolean;
  createdAt: Date;
  updatedAt: Date;
}

export interface RepositoryMetadata {
  id: string;
  repositoryId: string;
  packageJson: Record<string, unknown> | null;
  requirementsTxt: string | null;
  dockerfileContent: string | null;
  ciCdConfig: Record<string, unknown> | null;
  rawDependencies: string[];
  detectedFrameworks: string[];
  scannedAt: Date;
}

export interface ScanRepositoryJob {
  owner: string;
  repo: string;
  priority?: number;
}
