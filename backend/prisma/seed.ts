import { PrismaClient } from '@prisma/client';
import { nodeRepos } from './data/repos-node';
import { pythonRepos } from './data/repos-python';
import { reactRepos } from './data/repos-react';
import { goRepos } from './data/repos-go';
import { rustRepos } from './data/repos-rust';
import { vueRepos } from './data/repos-vue';
import { infraRepos } from './data/repos-infra';
import { javaRepos } from './data/repos-java';
import { dotnetRepos } from './data/repos-dotnet';
import { mobileRepos } from './data/repos-mobile';
import { databaseRepos } from './data/repos-database';
import { architecturePatterns } from './data/architecture-patterns';
import type { RepoSeed } from './data/types';

const prisma = new PrismaClient();

async function upsertRepository(repo: RepoSeed): Promise<void> {
  await prisma.repository.upsert({
    where: { githubId: repo.githubId },
    create: {
      githubId: repo.githubId,
      fullName: repo.fullName,
      name: repo.name,
      description: repo.description,
      url: repo.url,
      stars: repo.stars,
      forks: repo.forks,
      language: repo.language,
      topics: repo.topics,
      frameworks: repo.frameworks,
      dependencies: repo.dependencies,
      license: repo.license,
      contributorCount: repo.contributorCount,
      hasDockerfile: repo.hasDockerfile,
      hasCiCd: repo.hasCiCd,
      readmeSummary: repo.readmeSummary,
      techStack: repo.techStack,
      architecturePattern: repo.architecturePattern,
      isIndexed: false,
    },
    update: {
      stars: repo.stars,
      forks: repo.forks,
      description: repo.description,
      topics: repo.topics,
      frameworks: repo.frameworks,
      contributorCount: repo.contributorCount,
      hasDockerfile: repo.hasDockerfile,
      hasCiCd: repo.hasCiCd,
    },
  });
}

async function seedRepositories(): Promise<void> {
  const allRepos: RepoSeed[] = [
    ...nodeRepos,
    ...pythonRepos,
    ...reactRepos,
    ...goRepos,
    ...rustRepos,
    ...vueRepos,
    ...infraRepos,
    ...javaRepos,
    ...dotnetRepos,
    ...mobileRepos,
    ...databaseRepos,
  ];

  console.log(`Seeding ${allRepos.length} repositories...`);

  const batchSize = 20;
  let seeded = 0;

  for (let i = 0; i < allRepos.length; i += batchSize) {
    const batch = allRepos.slice(i, i + batchSize);
    await Promise.all(batch.map(upsertRepository));
    seeded += batch.length;
    console.log(`  ${seeded}/${allRepos.length} repositories seeded`);
  }

  console.log(`Repositories: ${allRepos.length} seeded`);
}

async function seedArchitecturePatterns(): Promise<void> {
  console.log('Seeding architecture patterns...');

  for (const ap of architecturePatterns) {
    await prisma.architecturePattern.upsert({
      where: { pattern: ap.name },
      create: {
        pattern: ap.name,
        description: ap.description,
        benefits: ap.benefits,
        tradeoffs: ap.tradeoffs,
        keywords: [...ap.useCases, ...ap.techIndicators],
      },
      update: {
        description: ap.description,
        benefits: ap.benefits,
        tradeoffs: ap.tradeoffs,
        keywords: [...ap.useCases, ...ap.techIndicators],
      },
    });
  }

  console.log(`Architecture patterns: ${architecturePatterns.length} seeded`);
}

async function main(): Promise<void> {
  console.log('Starting seed...');

  await seedRepositories();
  await seedArchitecturePatterns();

  const repoCount = await prisma.repository.count();
  console.log(`\nSeed complete. Total repositories in DB: ${repoCount}`);
}

main()
  .catch((error) => {
    console.error('Seed failed:', error);
    process.exit(1);
  })
  .finally(() => {
    void prisma.$disconnect();
  });
