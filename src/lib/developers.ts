export interface DeveloperExperience {
  id: string;
  company: string;
  role: string;
  startDate: string;
  endDate: string | null;
  isCurrent: boolean;
  description: string;
}

export interface DeveloperProject {
  id: string;
  name: string;
  description: string;
  stars: number;
  forks: number;
  language: string;
}

export interface DeveloperActivity {
  type: "commit" | "pr" | "star" | "fork";
  message: string;
  repo: string;
  time: string;
}

export interface DeveloperPost {
  id: string;
  projectId?: string;
  author: string;
  authorAvatar: string;
  timestamp: string;
  content: string;
  media: {
    type: "carousel";
    current: number;
    total: number;
    image: string;
  } | null;
  likes: number;
  comments: number;
  shares: number;
  impressions: string;
}

export interface ProfileData {
  id: string;
  name: string;
  username: string;
  headline: string;
  location: string;
  avatar: string;
  coverImage: string;
  bio: string;
  followers: number;
  connections: number;
  repositories: number;
  xp: number;
  openToWork: boolean;
  workMode: string;
  workLocation: string;
  isFollowing?: boolean;
  skills: string[];
  experience: DeveloperExperience[];
  projects: DeveloperProject[];
  activity: DeveloperActivity[];
  posts: DeveloperPost[];
}

// TODO: Remove these exports once all usages are migrated to database
export const OWN_PROFILE: ProfileData = {
  id: "me",
  name: "",
  username: "",
  headline: "",
  location: "",
  avatar: "",
  coverImage: "",
  bio: "",
  followers: 0,
  connections: 0,
  repositories: 0,
  xp: 0,
  openToWork: false,
  workMode: "",
  workLocation: "",
  skills: [],
  experience: [],
  projects: [],
  activity: [],
  posts: [],
};

export const DEVELOPER_PROFILES: ProfileData[] = [];

export function findDeveloperProfile(_identifier?: string | null): ProfileData | null {
  return null;
}

