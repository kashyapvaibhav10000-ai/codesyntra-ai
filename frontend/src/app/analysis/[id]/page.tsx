'use client';

import { use } from 'react';
import { motion } from 'framer-motion';
import Link from 'next/link';
import { AppShell } from '@/components/layout/AppShell';
import { Card, Badge, Button, ScoreBadge, SkeletonCard } from '@/components/ui';
import { useRecommendation } from '@/hooks/useRecommendations';

interface PageProps {
  params: Promise<{ id: string }>;
}

export default function ProjectAnalysisPage({ params }: PageProps): React.ReactElement {
  const { id } = use(params);
  const { data: session, isLoading } = useRecommendation(id);

  if (isLoading) {
    return (
      <AppShell>
        <div className="p-6 max-w-4xl mx-auto space-y-4">
          {Array.from({ length: 3 }).map((_, i) => <SkeletonCard key={i} />)}
        </div>
      </AppShell>
    );
  }

  const result = session?.result;

  return (
    <AppShell>
      <div className="p-6 max-w-4xl mx-auto">
        <motion.div initial={{ opacity: 0, y: 12 }} animate={{ opacity: 1, y: 0 }}>
          <div className="flex items-center justify-between mb-6">
            <h1 className="text-2xl font-bold text-primary">Project Analysis</h1>
            <div className="flex gap-2">
              <Link href={`/recommendations/${id}`}>
                <Button variant="secondary" size="sm">View Recommendations</Button>
              </Link>
              <Link href={`/architecture/${id}`}>
                <Button variant="secondary" size="sm">Architecture</Button>
              </Link>
            </div>
          </div>

          {!result ? (
            <p className="text-muted text-sm py-16 text-center">Analysis pending or not available.</p>
          ) : (
            <div className="space-y-6">
              {/* Top Repos Summary */}
              <Card padding="md">
                <h2 className="text-sm font-semibold text-primary mb-4">Top Matches</h2>
                <div className="space-y-3">
                  {result.repositories.slice(0, 5).map((item, i) => (
                    <div key={item.repository.id} className="flex items-center gap-3">
                      <span className="text-xs text-muted w-4">{i + 1}.</span>
                      <a
                        href={item.repository.url}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="text-sm font-medium text-primary hover:underline flex-1 truncate"
                      >
                        {item.repository.fullName}
                      </a>
                      <ScoreBadge score={item.scores.combined} />
                    </div>
                  ))}
                </div>
              </Card>

              {/* Modules */}
              {result.modules.length > 0 && (
                <Card padding="md">
                  <h2 className="text-sm font-semibold text-primary mb-4">Recommended Modules</h2>
                  <div className="space-y-3">
                    {result.modules.map((mod) => (
                      <div key={mod.name} className="flex items-start justify-between gap-3">
                        <div className="min-w-0">
                          <p className="text-sm font-medium text-primary">{mod.name}</p>
                          <p className="text-xs text-muted">{mod.description}</p>
                          <p className="text-xs text-muted mt-0.5 italic">{mod.reason}</p>
                        </div>
                        <div className="flex gap-1 flex-shrink-0">
                          {mod.npmPackage && <Badge variant="success">npm</Badge>}
                          {mod.pypiPackage && <Badge variant="info">pypi</Badge>}
                        </div>
                      </div>
                    ))}
                  </div>
                </Card>
              )}

              {/* Production gaps summary */}
              {result.productionGaps.length > 0 && (
                <Card padding="md">
                  <h2 className="text-sm font-semibold text-primary mb-4">
                    Production Readiness
                    <Badge className="ml-2" variant={
                      result.productionGaps.some(g => g.severity === 'critical') ? 'danger' : 'warning'
                    }>
                      {result.productionGaps.length} gaps
                    </Badge>
                  </h2>
                  <div className="grid grid-cols-5 gap-2 text-center">
                    {(['security', 'performance', 'reliability', 'observability', 'scalability'] as const).map((cat) => {
                      const gap = result.productionGaps.find(g => g.category === cat);
                      return (
                        <div key={cat} className="p-3 border border-border rounded-btn bg-surface">
                          <p className="text-xs font-medium text-primary capitalize mb-1">{cat.slice(0, 4)}.</p>
                          {gap ? (
                            <Badge variant={gap.severity === 'critical' ? 'danger' : gap.severity === 'high' ? 'warning' : 'default'}>
                              {gap.severity}
                            </Badge>
                          ) : (
                            <Badge variant="success">OK</Badge>
                          )}
                        </div>
                      );
                    })}
                  </div>
                </Card>
              )}
            </div>
          )}
        </motion.div>
      </div>
    </AppShell>
  );
}
