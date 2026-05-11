'use client';

import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { recommendationApi, type RecommendationSession } from '@/lib/api/recommendation';
import type { ProjectAnalysisInput } from '@codesyntra/shared';

export function useRecommendation(id: string | null) {
  return useQuery({
    queryKey: ['recommendation', id],
    queryFn: () => recommendationApi.getById(id!),
    enabled: id !== null,
    refetchInterval: (query) => {
      const data = query.state.data as RecommendationSession | undefined;
      if (data?.status === 'pending' || data?.status === 'processing') return 2000;
      return false;
    },
    staleTime: 60 * 60 * 1000,
  });
}

export function useCreateRecommendation() {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: (input: ProjectAnalysisInput) => recommendationApi.create(input),
    onSuccess: (data) => {
      qc.setQueryData(['recommendation', data.id], data);
    },
  });
}
