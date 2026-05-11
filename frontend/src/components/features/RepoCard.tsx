import Link from 'next/link';
import { Card, Badge } from '@/components/ui';
import type { Repository } from '@codesyntra/shared';

interface RepoCardProps {
  repo: Repository;
  onClick?: () => void;
}

export function RepoCard({ repo, onClick }: RepoCardProps): React.ReactElement {
  return (
    <Card hover padding="md" onClick={onClick}>
      <div className="flex items-start justify-between gap-3 mb-3">
        <div className="min-w-0">
          <Link
            href={repo.url}
            target="_blank"
            rel="noopener noreferrer"
            className="text-sm font-semibold text-primary hover:underline truncate block"
            onClick={(e) => e.stopPropagation()}
          >
            {repo.fullName}
          </Link>
          {repo.description && (
            <p className="text-xs text-muted mt-0.5 line-clamp-2">{repo.description}</p>
          )}
        </div>
        <div className="flex-shrink-0 flex items-center gap-1 text-xs text-muted">
          <svg width="12" height="12" viewBox="0 0 24 24" fill="currentColor">
            <path d="M12 2l3.09 6.26L22 9.27l-5 4.87 1.18 6.88L12 17.77l-6.18 3.25L7 14.14 2 9.27l6.91-1.01L12 2z"/>
          </svg>
          {repo.stars.toLocaleString()}
        </div>
      </div>
      <div className="flex flex-wrap gap-1.5">
        {repo.language && (
          <Badge>{repo.language}</Badge>
        )}
        {repo.topics.slice(0, 4).map((topic) => (
          <Badge key={topic}>{topic}</Badge>
        ))}
        {repo.hasDockerfile && <Badge variant="info">Docker</Badge>}
        {repo.hasCiCd && <Badge variant="success">CI/CD</Badge>}
      </div>
    </Card>
  );
}
