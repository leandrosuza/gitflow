export interface TeamMember {
  id: string;
  name: string;
  username: string;
  avatar: string;
  role: "Lead" | "Core Member" | "Member";
  joinedAt: string;
}

export interface TeamProject {
  id: string;
  name: string;
  description: string;
  language: string;
  languageColor: string;
  stars: number;
  forks: number;
  issues: number;
  pullRequests: number;
  coverImage?: string;
  owner?: string;
}

export interface TeamActivity {
  id: string;
  type: "project" | "member" | "update";
  user: string;
  action: string;
  target: string;
  timestamp: string;
}

export interface TeamDetail {
  id: string;
  name: string;
  slug: string;
  description: string;
  avatar: string;
  coverImage: string;
  location: string;
  website?: string;
  createdAt: string;
  members: number;
  projects: number;
  xp: number;
  isMember: boolean;
  isAdmin?: boolean;
  topics: string[];
  teamMembers: TeamMember[];
  teamProjects: TeamProject[];
  activities: TeamActivity[];
}

export const TEAMS_DATA: TeamDetail[] = [];

export function findTeamById(id: string | undefined): TeamDetail | null {
  if (!id) return null;
  return null;
}
