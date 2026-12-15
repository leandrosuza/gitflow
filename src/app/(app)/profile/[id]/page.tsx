import { ProfileTemplate, type UserProfile } from "@/components/profile/profile-template";
import { use } from "react";

export const instant = false;

// Mock data - in a real app this would be fetched based on params.id
const MOCK_USERS: Record<string, UserProfile> = {
  "1": {
    id: "1",
    name: "Sarah Chen",
    username: "sarahchen",
    headline: "Senior Frontend Engineer · React Architecture Team",
    location: "San Francisco, CA",
    avatar: "https://images.unsplash.com/photo-1494790108377-be9c29b29330?w=400&h=400&fit=crop&crop=face",
    coverImage: "https://images.unsplash.com/photo-1557683316-973673baf926?w=1920&h=400&fit=crop",
    bio: "Senior frontend engineer with 7+ years of experience. I specialize in React, TypeScript, and building scalable design systems. Currently working on open source projects and mentoring junior developers.",
    followers: 5678,
    connections: 234,
    repositories: 156,
    xp: 28450,
    openToWork: false,
    workMode: "Remote",
    workLocation: "San Francisco, CA",
    skills: ["React", "TypeScript", "Next.js", "CSS", "Tailwind", "Figma", "GraphQL", "Testing"],
    experience: [
      {
        company: "Big Tech Co",
        role: "Senior Frontend Engineer",
        period: "2020 - Present",
        description: "Leading frontend architecture for multiple products serving millions of users.",
      },
      {
        company: "Design Agency",
        role: "Frontend Developer",
        period: "2017 - 2020",
        description: "Built interactive web experiences for Fortune 500 clients.",
      },
    ],
    projects: [
      {
        id: "1",
        name: "design-system",
        description: "Comprehensive UI component library with React and TypeScript",
        stars: 2341,
        forks: 412,
        language: "TypeScript",
      },
      {
        id: "2",
        name: "react-animations",
        description: "Collection of smooth and performant React animations",
        stars: 1876,
        forks: 234,
        language: "TypeScript",
      },
    ],
  },
  "2": {
    id: "2",
    name: "Marcus Johnson",
    username: "marcusj",
    headline: "Backend Engineer · Distributed Systems Expert",
    location: "New York, NY",
    avatar: "https://images.unsplash.com/photo-1507003211169-0a1dd7228f2d?w=400&h=400&fit=crop&crop=face",
    coverImage: "https://images.unsplash.com/photo-1517694712202-14dd9538aa97?w=1920&h=400&fit=crop",
    bio: "Backend engineer specializing in distributed systems and microservices architecture. Python and Go enthusiast.",
    followers: 892,
    connections: 156,
    repositories: 234,
    xp: 12300,
    openToWork: true,
    workMode: "Hybrid",
    workLocation: "New York, NY",
    skills: ["Python", "Go", "Rust", "Docker", "Kubernetes", "PostgreSQL", "Redis", "gRPC"],
    experience: [
      {
        company: "Stripe",
        role: "Senior Backend Engineer",
        period: "2021 - Present",
        description: "Building payment infrastructure and financial systems at scale.",
      },
    ],
    projects: [
      {
        id: "1",
        name: "go-microservices",
        description: "Production-ready Go patterns for distributed systems",
        stars: 1567,
        forks: 289,
        language: "Go",
      },
    ],
  },
  "3": {
    id: "3",
    name: "Elena Rodriguez",
    username: "elenarod",
    headline: "DevOps Engineer · Cloud Infrastructure Specialist",
    location: "Austin, TX",
    avatar: "https://images.unsplash.com/photo-1438761681033-6461ffad8d80?w=400&h=400&fit=crop&crop=face",
    coverImage: "https://images.unsplash.com/photo-1451187580459-43490279c0fa?w=1920&h=400&fit=crop",
    bio: "DevOps engineer with expertise in Kubernetes, CI/CD pipelines, and cloud infrastructure. Automating everything.",
    followers: 2341,
    connections: 567,
    repositories: 72,
    xp: 18200,
    openToWork: false,
    workMode: "Remote",
    workLocation: "Austin, TX",
    skills: ["Go", "Docker", "Kubernetes", "Terraform", "AWS", "GCP", "Ansible", "Prometheus"],
    experience: [
      {
        company: "AWS",
        role: "Senior DevOps Engineer",
        period: "2019 - Present",
        description: "Managing cloud infrastructure for enterprise clients.",
      },
    ],
    projects: [
      {
        id: "1",
        name: "k8s-zero-downtime",
        description: "Helm charts and progressive canary rollout manifests",
        stars: 642,
        forks: 87,
        language: "Go",
      },
    ],
  },
};

export default function ProfilePage({ params }: { params: Promise<{ id: string }> }) {
  const { id } = use(params);
  
  // Get user data from mock or use default
  const user = MOCK_USERS[id] || {
    id: id,
    name: "Unknown User",
    username: "unknown",
    headline: "Developer",
    location: "Unknown",
    avatar: "https://images.unsplash.com/photo-1472099645785-5658abf4ff4e?w=400&h=400&fit=crop&crop=face",
    coverImage: "https://images.unsplash.com/photo-1517245386807-bb43f82c33c4?w=1920&h=400&fit=crop",
    bio: "User profile",
    followers: 0,
    connections: 0,
    repositories: 0,
    xp: 0,
    openToWork: false,
    workMode: "Unknown",
    workLocation: "Unknown",
    skills: [],
    experience: [],
    projects: [],
  };

  return <ProfileTemplate user={user} isOwnProfile={false} />;
}
