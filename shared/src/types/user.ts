export interface User {
  id: string;
  githubId: string;
  username: string;
  email: string | null;
  avatarUrl: string | null;
  name: string | null;
  createdAt: Date;
  updatedAt: Date;
}

export interface AuthTokenPayload {
  sub: string;
  username: string;
  iat?: number;
  exp?: number;
}

export interface GitHubProfile {
  id: number;
  login: string;
  email: string | null;
  avatar_url: string;
  name: string | null;
}
