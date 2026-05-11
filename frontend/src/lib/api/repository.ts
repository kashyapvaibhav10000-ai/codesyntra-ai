import { apiClient } from './client';
import type { Repository, ApiResponse, ApiMeta } from '@codesyntra/shared';

export interface RepositoryListResponse {
  data: Repository[];
  meta: ApiMeta;
}

export interface ScanRepoRequest {
  url: string;
}

export interface ScanRepoResponse {
  jobId: string;
  message: string;
}

export const repositoryApi = {
  async list(page = 1, limit = 20): Promise<RepositoryListResponse> {
    const { data } = await apiClient.get<RepositoryListResponse>('/repositories', {
      params: { page, limit },
    });
    return data;
  },

  async getById(id: string): Promise<Repository> {
    const { data } = await apiClient.get<ApiResponse<Repository>>(`/repositories/${id}`);
    return data.data;
  },

  async scan(request: ScanRepoRequest): Promise<ScanRepoResponse> {
    const { data } = await apiClient.post<ApiResponse<ScanRepoResponse>>(
      '/repositories/scan',
      request
    );
    return data.data;
  },

  async uploadZip(file: File, onProgress?: (pct: number) => void): Promise<{ projectId: string }> {
    const form = new FormData();
    form.append('file', file);
    const { data } = await apiClient.post<ApiResponse<{ projectId: string }>>(
      '/upload/zip',
      form,
      {
        headers: { 'Content-Type': 'multipart/form-data' },
        onUploadProgress: (e) => {
          if (onProgress && e.total) {
            onProgress(Math.round((e.loaded * 100) / e.total));
          }
        },
      }
    );
    return data.data;
  },
};
