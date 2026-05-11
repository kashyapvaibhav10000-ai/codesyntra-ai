export interface RepoSeed {
  githubId: number;
  fullName: string;
  name: string;
  description: string;
  url: string;
  stars: number;
  forks: number;
  language: string;
  topics: string[];
  frameworks: string[];
  dependencies: string[];
  license: string;
  contributorCount: number;
  hasDockerfile: boolean;
  hasCiCd: boolean;
  techStack: string;
  architecturePattern: string;
  readmeSummary: string;
}
