export interface User {
  id: string;
  username: string;
  name: string;
  email: string;
  avatarUrl?: string;
}

export interface Repository {
  id: string;
  owner: string;
  name: string;
  description: string;
  isPrivate: boolean;
  stars: number;
  forks: number;
  language?: string;
  updatedAt: string;
}
