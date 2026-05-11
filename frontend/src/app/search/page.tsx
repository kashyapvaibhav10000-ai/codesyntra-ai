'use client';

import { useState, useEffect } from 'react';
import { motion } from 'framer-motion';
import { useSearchParams, useRouter } from 'next/navigation';
import { AppShell } from '@/components/layout/AppShell';
import { Badge, SkeletonCard } from '@/components/ui';
import { SearchBar } from '@/components/features/SearchBar';
import { RepoCard } from '@/components/features/RepoCard';
import { useSearch } from '@/hooks/useSearch';
import { TECH_STACKS } from '@codesyntra/shared';

export default function SearchPage(): React.ReactElement {
  const router = useRouter();
  const params = useSearchParams();
  const [query, setQuery] = useState(params.get('q') ?? '');
  const [stack, setStack] = useState(params.get('stack') ?? '');
  const [page] = useState(1);

  const { data, isLoading, isFetching } = useSearch({
    q: query,
    stack: stack || undefined,
    page,
    limit: 20,
  });

  useEffect(() => {
    const q = params.get('q');
    if (q) setQuery(q);
  }, [params]);

  const handleSearch = (q: string): void => {
    setQuery(q);
    router.replace(`/search?q=${encodeURIComponent(q)}${stack ? `&stack=${stack}` : ''}`);
  };

  return (
    <AppShell>
      <div className="p-6 max-w-5xl mx-auto">
        <motion.div initial={{ opacity: 0, y: 12 }} animate={{ opacity: 1, y: 0 }}>
          <h1 className="text-2xl font-bold text-primary mb-6">Search Repositories</h1>

          <div className="mb-6">
            <SearchBar defaultValue={query} onSearch={handleSearch} size="lg" autoFocus />
          </div>

          <div className="flex items-center gap-2 mb-6 flex-wrap">
            <span className="text-xs text-muted">Stack:</span>
            <button
              onClick={() => setStack('')}
              className={`text-xs px-3 py-1 rounded-pill border transition-colors ${
                !stack ? 'bg-primary text-background border-primary' : 'border-border text-muted hover:border-primary hover:text-primary'
              }`}
            >
              All
            </button>
            {TECH_STACKS.map((s) => (
              <button
                key={s}
                onClick={() => setStack(s === stack ? '' : s)}
                className={`text-xs px-3 py-1 rounded-pill border transition-colors capitalize ${
                  stack === s ? 'bg-primary text-background border-primary' : 'border-border text-muted hover:border-primary hover:text-primary'
                }`}
              >
                {s}
              </button>
            ))}
          </div>

          {query && (
            <div className="flex items-center gap-2 mb-4">
              <p className="text-sm text-muted">
                {isFetching ? 'Searching…' : data ? `${data.total} results for` : 'No results for'}
              </p>
              {!isFetching && query && <Badge>&quot;{query}&quot;</Badge>}
              {data?.took && !isFetching && (
                <span className="text-xs text-muted">({data.took}ms)</span>
              )}
            </div>
          )}

          {!query && (
            <p className="text-center text-muted text-sm py-16">
              Type to search repositories, frameworks, or topics
            </p>
          )}

          <div className="grid sm:grid-cols-2 gap-4">
            {isLoading
              ? Array.from({ length: 6 }).map((_, i) => <SkeletonCard key={i} />)
              : data?.repositories.map((repo) => (
                  <RepoCard key={repo.id} repo={repo} />
                ))}
          </div>

          {data && data.repositories.length === 0 && query && !isLoading && (
            <p className="text-center text-muted text-sm py-16">
              No repositories found for &quot;{query}&quot;
            </p>
          )}
        </motion.div>
      </div>
    </AppShell>
  );
}
