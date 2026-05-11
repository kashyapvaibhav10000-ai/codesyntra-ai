import Link from 'next/link';
import { motion } from 'framer-motion';
import { Card, Badge, ScoreBadge } from '@/components/ui';
import type { RankedRepository } from '@codesyntra/shared';

interface RecommendationCardProps {
  item: RankedRepository;
  rank: number;
}

export function RecommendationCard({ item, rank }: RecommendationCardProps): React.ReactElement {
  const { repository, scores, reason } = item;
  return (
    <motion.div
      initial={{ opacity: 0, y: 12 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ delay: rank * 0.05 }}
    >
      <Card padding="md" className="hover:border-primary/40 transition-colors">
        <div className="flex items-start gap-3 mb-3">
          <span className="flex-shrink-0 w-6 h-6 rounded-full bg-surface border border-border flex items-center justify-center text-xs font-semibold text-muted">
            {rank + 1}
          </span>
          <div className="min-w-0 flex-1">
            <div className="flex items-start justify-between gap-2">
              <Link
                href={repository.url}
                target="_blank"
                rel="noopener noreferrer"
                className="text-sm font-semibold text-primary hover:underline"
              >
                {repository.fullName}
              </Link>
              <ScoreBadge score={scores.combined} />
            </div>
            {repository.description && (
              <p className="text-xs text-muted mt-0.5 line-clamp-2">{repository.description}</p>
            )}
          </div>
        </div>

        <p className="text-xs text-muted bg-surface rounded-btn px-3 py-2 mb-3 border border-border">
          <span className="font-medium text-primary">Why: </span>{reason}
        </p>

        <div className="flex items-center justify-between">
          <div className="flex flex-wrap gap-1.5">
            {repository.language && <Badge>{repository.language}</Badge>}
            {repository.topics.slice(0, 3).map((t) => <Badge key={t}>{t}</Badge>)}
          </div>
          <div className="flex items-center gap-1 text-xs text-muted">
            <svg width="11" height="11" viewBox="0 0 24 24" fill="currentColor">
              <path d="M12 2l3.09 6.26L22 9.27l-5 4.87 1.18 6.88L12 17.77l-6.18 3.25L7 14.14 2 9.27l6.91-1.01L12 2z" />
            </svg>
            {repository.stars.toLocaleString()}
          </div>
        </div>

        <div className="mt-3 pt-3 border-t border-border grid grid-cols-3 gap-2 text-center">
          {[
            { label: 'Semantic', value: scores.semantic },
            { label: 'Compat', value: scores.compatibility },
            { label: 'Arch', value: scores.architecture },
          ].map(({ label, value }) => (
            <div key={label}>
              <p className="text-xs text-muted">{label}</p>
              <p className="text-xs font-medium text-primary">{Math.round(value * 100)}%</p>
            </div>
          ))}
        </div>
      </Card>
    </motion.div>
  );
}
