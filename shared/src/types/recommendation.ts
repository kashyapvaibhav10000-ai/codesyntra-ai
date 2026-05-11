export interface RecommendationResult {
  repositories: RankedRepository[];
  modules: ModuleRecommendation[];
  architectureSuggestions: ArchitectureSuggestion[];
  productionGaps: ProductionGap[];
  infrastructureImprovements: string[];
  processingTimeMs: number;
}

export interface RankedRepository {
  repository: {
    id: string;
    fullName: string;
    description: string | null;
    url: string;
    stars: number;
    language: string | null;
    topics: string[];
  };
  scores: {
    semantic: number;
    compatibility: number;
    architecture: number;
    featureRelevance: number;
    combined: number;
  };
  reason: string;
}

export interface ModuleRecommendation {
  name: string;
  description: string;
  npmPackage: string | null;
  pypiPackage: string | null;
  githubUrl: string | null;
  reason: string;
  compatibilityScore: number;
}

export interface ArchitectureSuggestion {
  pattern: string;
  description: string;
  benefits: string[];
  tradeoffs: string[];
  applicableWhen: string;
}

export interface ProductionGap {
  category: 'security' | 'performance' | 'reliability' | 'observability' | 'scalability';
  severity: 'critical' | 'high' | 'medium' | 'low';
  description: string;
  recommendation: string;
}

export interface ProjectAnalysisInput {
  uploadedProjectId?: string;
  repositoryUrl?: string;
  prompt?: string;
  userId: string;
}

export interface EmbeddingVector {
  id: string;
  vector: number[];
  modelVersion: string;
  dimensions: number;
  createdAt: Date;
}
