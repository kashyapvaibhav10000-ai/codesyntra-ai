import { apiClient } from './client';
import type { User } from '@codesyntra/shared';

export interface AuthResponse {
  user: User;
  token: string;
}

export const authApi = {
  getGithubAuthUrl(): string {
    const base = process.env['NEXT_PUBLIC_API_URL'] ?? 'http://localhost:3001';
    return `${base}/api/v1/auth/github`;
  },

  async getMe(): Promise<User> {
    const { data } = await apiClient.get<{ data: User }>('/auth/me');
    return data.data;
  },

  async logout(): Promise<void> {
    await apiClient.post('/auth/logout');
    if (typeof window !== 'undefined') {
      localStorage.removeItem('auth_token');
    }
  },
};
