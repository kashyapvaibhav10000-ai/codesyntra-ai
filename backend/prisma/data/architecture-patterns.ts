export interface ArchitecturePatternSeed {
  name: string;
  description: string;
  useCases: string[];
  benefits: string[];
  tradeoffs: string[];
  techIndicators: string[];
}

export const architecturePatterns: ArchitecturePatternSeed[] = [
  {
    name: 'microservices',
    description: 'System composed of small, independently deployable services communicating via APIs or message queues',
    useCases: ['large teams', 'independent scaling', 'polyglot persistence', 'fault isolation'],
    benefits: ['independent deployment', 'technology flexibility', 'fault isolation', 'team autonomy', 'horizontal scaling'],
    tradeoffs: ['operational complexity', 'network latency', 'distributed transactions', 'service discovery overhead'],
    techIndicators: ['docker', 'kubernetes', 'grpc', 'message-queue', 'service-mesh', 'api-gateway'],
  },
  {
    name: 'layered',
    description: 'Application structured in horizontal layers (presentation, business logic, data access) with strict directional dependencies',
    useCases: ['CRUD applications', 'enterprise apps', 'small teams', 'straightforward business logic'],
    benefits: ['simplicity', 'clear separation of concerns', 'easy to test', 'low operational overhead'],
    tradeoffs: ['monolithic deployment', 'layer coupling risk', 'limited independent scaling', 'potential bottlenecks'],
    techIndicators: ['mvc', 'orm', 'rest-api', 'monolith', 'controllers', 'repositories'],
  },
  {
    name: 'event-driven',
    description: 'Components communicate asynchronously through events — producers emit events, consumers react independently',
    useCases: ['real-time systems', 'audit logging', 'loose coupling', 'event sourcing', 'CQRS'],
    benefits: ['decoupling', 'scalability', 'resilience', 'audit trail', 'async processing'],
    tradeoffs: ['eventual consistency', 'debugging complexity', 'event ordering challenges', 'message broker dependency'],
    techIndicators: ['kafka', 'rabbitmq', 'bullmq', 'event-sourcing', 'cqrs', 'webhooks', 'pubsub'],
  },
  {
    name: 'serverless',
    description: 'Functions deployed as stateless compute units, triggered by events — no server management required',
    useCases: ['variable workloads', 'event triggers', 'cost optimization', 'rapid prototyping'],
    benefits: ['auto-scaling', 'pay-per-use', 'no infrastructure management', 'fast deployment'],
    tradeoffs: ['cold start latency', 'stateless constraints', 'vendor lock-in', 'limited runtime duration'],
    techIndicators: ['lambda', 'cloud-functions', 'vercel', 'netlify', 'edge-functions', 'faas'],
  },
  {
    name: 'hexagonal',
    description: 'Ports and adapters architecture isolating core domain logic from external systems via well-defined interfaces',
    useCases: ['domain-driven design', 'testable business logic', 'framework independence', 'multiple UI/DB options'],
    benefits: ['highly testable', 'framework agnostic', 'clean domain model', 'easy to swap adapters'],
    tradeoffs: ['more boilerplate', 'indirection overhead', 'steep learning curve', 'can be over-engineered'],
    techIndicators: ['domain-driven-design', 'clean-architecture', 'use-cases', 'ports-and-adapters', 'repositories'],
  },
  {
    name: 'gitops',
    description: 'Infrastructure and application state declared in Git — automated reconciliation ensures desired state is applied',
    useCases: ['Kubernetes deployments', 'continuous delivery', 'audit compliance', 'multi-environment management'],
    benefits: ['declarative', 'auditability', 'rollback via git revert', 'drift detection', 'automated sync'],
    tradeoffs: ['git as source of truth complexity', 'secret management challenges', 'learning curve', 'tooling lock-in'],
    techIndicators: ['argocd', 'flux', 'kubernetes', 'helm', 'kustomize', 'declarative'],
  },
];
