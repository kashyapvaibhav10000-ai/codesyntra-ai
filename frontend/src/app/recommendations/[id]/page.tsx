'use client';

import { use } from 'react';
import { motion } from 'framer-motion';
import Link from 'next/link';
import { AppShell } from '@/components/layout/AppShell';
import { Card, Badge, SkeletonCard, Button } from '@/components/ui';
import { RecommendationCard } from '@/components/features/RecommendationCard';
import { useRecommendation } from '@/hooks/useRecommendations';

interface PageProps {
  params: Promise<{ id: string }>;
}

const statusMessages: Record<string, string> = {
  pending: 'Queued for analysis…',
  processing: 'Analyzing your project and finding matches…',
  failed: 'Analysis failed. Please try again.',
};

export default function RecommendationsPage({ params }: PageProps): React.ReactElement {
  const { id } = use(params);
  const { data: session, isLoading, error } = useRecommendation(id);

  if (isLoading) {
    return (
      <AppShell>
        <div className="p-6 max-w-4xl mx-auto space-y-4">
          {Array.from({ length: 3 }).map((_, i) => <SkeletonCard key={i} />)}
        </div>
      </AppShell>
    );
  }

  if (error ?? !session) {
    return (
      <AppShell>
        <div className="p-6 max-w-2xl mx-auto text-center py-20">
          <p className="text-primary font-semibold mb-2">Failed to load recommendations</p>
          <p className="text-muted text-sm mb-6">Session not found or expired.</p>
          <Link href="/dashboard"><Button variant="secondary">Back to Dashboard</Button></Link>
        </div>
      </AppShell>
    );
  }

  if (session.status !== 'completed') {
    return (
      <AppShell>
        <div className="p-6 max-w-2xl mx-auto text-center py-20">
          <div className="h-8 w-8 rounded-full border-2 border-primary border-t-transparent animate-spin mx-auto mb-6" />
          <p className="text-primary font-semibold mb-2">
            {statusMessages[session.status] ?? 'Processing…'}
          </p>
          {session.status === 'failed' && (
            <Link href="/dashboard"><Button variant="secondary" className="mt-4">Try again</Button></Link>
          )}
        </div>
      </AppShell>
    );
  }

  const result = session.result;
  if (!result) return <AppShell><div className="p-6">No results.</div></AppShell>;

  return (
    <AppShell>
      <div className="p-6 max-w-5xl mx-auto">
        <motion.div initial={{ opacity: 0, y: 12 }} animate={{ opacity: 1, y: 0 }}>
          <div className="flex items-start justify-between mb-6">
            <div>
              <h1 className="text-2xl font-bold text-primary">Recommendations</h1>
              <p className="text-muted text-sm mt-1">
                Analyzed in {result.processingTimeMs}ms
              </p>
            </div>
            <Link href="/upload/repo">
              <Button variant="secondary" size="sm">New Analysis</Button>
            </Link>
          </div>

          {/* Top Repos */}
          <section className="mb-8">
            <h2 className="text-sm font-semibold text-primary mb-4">
              Matching Repositories
              <Badge className="ml-2">{result.repositories.length}</Badge>
            </h2>
            <div className="grid sm:grid-cols-2 gap-4">
              {result.repositories.map((item, i) => (
                <RecommendationCard key={item.repository.id} item={item} rank={i} />
              ))}
            </div>
          </section>

          {/* Production Gaps */}
          {result.productionGaps.length > 0 && (
            <section className="mb-8">
              <h2 className="text-sm font-semibold text-primary mb-4">Production Gaps</h2>
              <div className="space-y-3">
                {result.productionGaps.map((gap, i) => (
                  <Card key={i} padding="md">
                    <div className="flex items-start gap-3">
                      <Badge variant={gap.severity === 'critical' ? 'danger' : gap.severity === 'high' ? 'warning' : 'default'}>
                        {gap.severity}
                      </Badge>
                      <div>
                        <p className="text-sm font-medium text-primary capitalize">{gap.category}: {gap.description}</p>
                        <p className="text-xs text-muted mt-1">{gap.recommendation}</p>
                      </div>
                    </div>
                  </Card>
                ))}
              </div>
            </section>
          )}

          {/* Infrastructure */}
          {result.infrastructureImprovements.length > 0 && (
            <section>
              <h2 className="text-sm font-semibold text-primary mb-4">Infrastructure Improvements</h2>
              <Card padding="md">
                <ul className="space-y-2">
                  {result.infrastructureImprovements.map((item, i) => (
                    <li key={i} className="flex items-start gap-2 text-sm text-muted">
                      <span className="text-primary mt-0.5">→</span>{item}
                    </li>
                  ))}
                </ul>
              </Card>
            </section>
          )}
        </motion.div>
      </div>
    </AppShell>
  );
}
