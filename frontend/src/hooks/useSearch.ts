'use client';

import { useQuery } from '@tanstack/react-query';
import { searchApi, type SearchParams } from '@/lib/api/search';

export function useSearch(params: SearchParams) {
  return useQuery({
    queryKey: ['search', params],
    queryFn: () => searchApi.search(params),
    enabled: params.q.length > 0,
    staleTime: 15 * 60 * 1000,
    placeholderData: (prev) => prev,
  });
}
