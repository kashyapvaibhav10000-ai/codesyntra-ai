import { apiClient } from './client';
import type { Repository, ApiResponse } from '@codesyntra/shared';

export interface SearchParams {
  q: string;
  stack?: string;
  language?: string;
  minStars?: number;
  page?: number;
  limit?: number;
}

export interface SearchResult {
  repositories: Repository[];
  total: number;
  took: number;
}

export const searchApi = {
  async search(params: SearchParams): Promise<SearchResult> {
    const { data } = await apiClient.get<ApiResponse<SearchResult>>('/search', { params });
    return data.data;
  },

  async autocomplete(q: string): Promise<string[]> {
    if (q.length < 2) return [];
    const { data } = await apiClient.get<ApiResponse<string[]>>('/search/autocomplete', {
      params: { q },
    });
    return data.data;
  },
};
