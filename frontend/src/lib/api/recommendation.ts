import { apiClient } from './client';
import type { RecommendationResult, ProjectAnalysisInput, ApiResponse } from '@codesyntra/shared';

export interface RecommendationSession {
  id: string;
  status: 'pending' | 'processing' | 'completed' | 'failed';
  result: RecommendationResult | null;
  createdAt: string;
}

export const recommendationApi = {
  async create(input: ProjectAnalysisInput): Promise<RecommendationSession> {
    const { data } = await apiClient.post<ApiResponse<RecommendationSession>>(
      '/recommendations',
      input
    );
    return data.data;
  },

  async getById(id: string): Promise<RecommendationSession> {
    const { data } = await apiClient.get<ApiResponse<RecommendationSession>>(
      `/recommendations/${id}`
    );
    return data.data;
  },

  async poll(id: string, intervalMs = 2000): Promise<RecommendationSession> {
    return new Promise((resolve, reject) => {
      const timer = setInterval(async () => {
        try {
          const session = await recommendationApi.getById(id);
          if (session.status === 'completed' || session.status === 'failed') {
            clearInterval(timer);
            resolve(session);
          }
        } catch (err: unknown) {
          clearInterval(timer);
          reject(err);
        }
      }, intervalMs);
    });
  },
};
