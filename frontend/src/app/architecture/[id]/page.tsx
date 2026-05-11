'use client';

import { use } from 'react';
import { motion } from 'framer-motion';
import { AppShell } from '@/components/layout/AppShell';
import { Card, Badge } from '@/components/ui';
import { useRecommendation } from '@/hooks/useRecommendations';

interface PageProps {
  params: Promise<{ id: string }>;
}

export default function ArchitecturePage({ params }: PageProps): React.ReactElement {
  const { id } = use(params);
  const { data: session } = useRecommendation(id);
  const suggestions = session?.result?.architectureSuggestions ?? [];

  return (
    <AppShell>
      <div className="p-6 max-w-4xl mx-auto">
        <motion.div initial={{ opacity: 0, y: 12 }} animate={{ opacity: 1, y: 0 }}>
          <h1 className="text-2xl font-bold text-primary mb-6">Architecture Suggestions</h1>

          {suggestions.length === 0 ? (
            <p className="text-muted text-sm py-16 text-center">
              No architecture suggestions available for this analysis.
            </p>
          ) : (
            <div className="space-y-4">
              {suggestions.map((s, i) => (
                <Card key={i} padding="md">
                  <div className="flex items-start gap-3 mb-3">
                    <Badge variant="info">{s.pattern}</Badge>
                    <h3 className="text-sm font-semibold text-primary">{s.description}</h3>
                  </div>
                  <div className="grid sm:grid-cols-2 gap-4 mb-3">
                    <div>
                      <p className="text-xs font-medium text-primary mb-1.5">Benefits</p>
                      <ul className="space-y-1">
                        {s.benefits.map((b) => (
                          <li key={b} className="text-xs text-muted flex gap-1.5">
                            <span className="text-green-600">+</span>{b}
                          </li>
                        ))}
                      </ul>
                    </div>
                    <div>
                      <p className="text-xs font-medium text-primary mb-1.5">Trade-offs</p>
                      <ul className="space-y-1">
                        {s.tradeoffs.map((t) => (
                          <li key={t} className="text-xs text-muted flex gap-1.5">
                            <span className="text-yellow-600">~</span>{t}
                          </li>
                        ))}
                      </ul>
                    </div>
                  </div>
                  <p className="text-xs text-muted bg-surface rounded-btn px-3 py-2 border border-border">
                    <span className="font-medium text-primary">Use when: </span>{s.applicableWhen}
                  </p>
                </Card>
              ))}
            </div>
          )}
        </motion.div>
      </div>
    </AppShell>
  );
}
