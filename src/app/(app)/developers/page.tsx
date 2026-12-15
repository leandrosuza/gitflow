"use client";

import { PageBanner } from "@/components/layout/page-banner";
import { DeveloperCard } from "@/components/feed/developer-card";
import { Input } from "@/components/ui/input";
import { Heading } from "@/components/ui/text";
import { cn } from "@/lib/utils";
import { useState } from "react";
import Link from "next/link";

type Level = "Aprendiz" | "Junior" | "Pleno" | "Senior";

const LEVEL_THRESHOLDS: Record<Level, number> = {
  Aprendiz: 0,
  Junior: 1000,
  Pleno: 5000,
  Senior: 15000,
};

function getLevelFromXP(xp: number): Level {
  if (xp >= LEVEL_THRESHOLDS.Senior) return "Senior";
  if (xp >= LEVEL_THRESHOLDS.Pleno) return "Pleno";
  if (xp >= LEVEL_THRESHOLDS.Junior) return "Junior";
  return "Aprendiz";
}

const developers = [
  {
    id: "1",
    name: "Sarah Chen",
    username: "sarahchen",
    avatar: "https://images.unsplash.com/photo-1494790108377-be9c29b29330?w=200&h=200&fit=crop",
    bio: "Full-stack developer passionate about React, TypeScript, and building scalable applications. Open source contributor.",
    location: "San Francisco, CA",
    followers: 1240,
    following: 345,
    repositories: 89,
    languages: ["TypeScript", "React", "Node.js"],
    xp: 8750,
    isFollowing: false,
  },
  {
    id: "2",
    name: "Marcus Johnson",
    username: "marcusj",
    avatar: "https://images.unsplash.com/photo-1507003211169-0a1dd7228f2d?w=200&h=200&fit=crop",
    bio: "Backend engineer specializing in distributed systems and microservices architecture. Python and Go enthusiast.",
    location: "New York, NY",
    followers: 892,
    following: 234,
    repositories: 156,
    languages: ["Python", "Go", "Rust"],
    xp: 12300,
    isFollowing: true,
  },
  {
    id: "3",
    name: "Elena Rodriguez",
    username: "elenarod",
    avatar: "https://images.unsplash.com/photo-1438761681033-6461ffad8d80?w=200&h=200&fit=crop",
    bio: "DevOps engineer with expertise in Kubernetes, CI/CD pipelines, and cloud infrastructure. Automating everything.",
    location: "Austin, TX",
    followers: 2341,
    following: 567,
    repositories: 72,
    languages: ["Go", "Docker", "Kubernetes"],
    xp: 18200,
    isFollowing: false,
  },
  {
    id: "4",
    name: "David Kim",
    username: "davidkim",
    avatar: "https://images.unsplash.com/photo-1500648767791-00dcc994a43e?w=200&h=200&fit=crop",
    bio: "Mobile developer focused on iOS and Android applications. Flutter and React Native expert.",
    location: "Seattle, WA",
    followers: 1567,
    following: 423,
    repositories: 45,
    languages: ["Swift", "Kotlin", "Flutter"],
    xp: 3200,
    isFollowing: false,
  },
  {
    id: "5",
    name: "Anna Williams",
    username: "annawilliams",
    avatar: "https://images.unsplash.com/photo-1534528741775-53994a69daeb?w=200&h=200&fit=crop",
    bio: "Frontend developer with a passion for UI/UX design. Creating beautiful and accessible web experiences.",
    location: "Portland, OR",
    followers: 982,
    following: 312,
    repositories: 98,
    languages: ["JavaScript", "CSS", "Figma"],
    xp: 5600,
    isFollowing: true,
  },
  {
    id: "6",
    name: "James Wilson",
    username: "jameswilson",
    avatar: "https://images.unsplash.com/photo-1472099645785-5658abf4ff4e?w=200&h=200&fit=crop",
    bio: "Machine learning engineer working on AI/ML projects. Deep learning, NLP, and computer vision specialist.",
    location: "Boston, MA",
    followers: 3456,
    following: 678,
    repositories: 67,
    languages: ["Python", "TensorFlow", "PyTorch"],
    xp: 24500,
    isFollowing: false,
  },
  {
    id: "7",
    name: "Maria Garcia",
    username: "mariagarcia",
    avatar: "https://images.unsplash.com/photo-1544005313-94ddf0286df2?w=200&h=200&fit=crop",
    bio: "Security researcher and penetration tester. Helping companies secure their applications and infrastructure.",
    location: "Denver, CO",
    followers: 756,
    following: 189,
    repositories: 34,
    languages: ["Python", "C++", "Bash"],
    xp: 850,
    isFollowing: false,
  },
  {
    id: "8",
    name: "Alex Thompson",
    username: "alexthompson",
    avatar: "https://images.unsplash.com/photo-1506794778202-cad84cf45f1d?w=200&h=200&fit=crop",
    bio: "Full-stack developer with a focus on e-commerce and payment systems. Building the future of online shopping.",
    location: "Chicago, IL",
    followers: 1890,
    following: 456,
    repositories: 112,
    languages: ["PHP", "JavaScript", "SQL"],
    xp: 6800,
    isFollowing: false,
  },
  {
    id: "9",
    name: "Sophie Martin",
    username: "sophiemartin",
    avatar: "https://images.unsplash.com/photo-1531746020798-e6953c6e8e04?w=200&h=200&fit=crop",
    bio: "Data scientist and analyst. Turning data into insights and building predictive models.",
    location: "Miami, FL",
    followers: 2134,
    following: 534,
    repositories: 56,
    languages: ["Python", "R", "SQL"],
    xp: 9100,
    isFollowing: true,
  },
  {
    id: "10",
    name: "Chris Lee",
    username: "chrislee",
    avatar: "https://images.unsplash.com/photo-1552058544-f2b08422138a?w=200&h=200&fit=crop",
    bio: "Game developer and graphics programmer. Creating immersive gaming experiences with Unity and Unreal.",
    location: "Los Angeles, CA",
    followers: 4567,
    following: 789,
    repositories: 78,
    languages: ["C#", "C++", "Unity"],
    xp: 31200,
    isFollowing: false,
  },
  {
    id: "11",
    name: "Rachel Green",
    username: "rachelgreen",
    avatar: "https://images.unsplash.com/photo-1487412720507-e7ab37603c6f?w=200&h=200&fit=crop",
    bio: "Technical writer and developer advocate. Making complex technical concepts accessible to everyone.",
    location: "Philadelphia, PA",
    followers: 1234,
    following: 345,
    repositories: 23,
    languages: ["Markdown", "TypeScript", "Python"],
    xp: 2100,
    isFollowing: false,
  },
  {
    id: "12",
    name: "Tom Anderson",
    username: "tomanderson",
    avatar: "https://images.unsplash.com/photo-1560250097-0b93528c311a?w=200&h=200&fit=crop",
    bio: "Blockchain developer and smart contract engineer. Building decentralized applications on Ethereum.",
    location: "Phoenix, AZ",
    followers: 890,
    following: 234,
    repositories: 45,
    languages: ["Solidity", "Rust", "JavaScript"],
    xp: 4100,
    isFollowing: false,
  },
];

const FILTER_TAGS = [
  { id: "all", label: "All" },
  { id: "following", label: "Following" },
  { id: "popular", label: "Popular" },
  { id: "recent", label: "Recent" },
  { id: "senior", label: "Senior" },
  { id: "pleno", label: "Pleno" },
  { id: "junior", label: "Junior" },
  { id: "aprendiz", label: "Aprendiz" },
];

export default function DevelopersPage() {
  const [searchQuery, setSearchQuery] = useState("");
  const [activeFilter, setActiveFilter] = useState("all");

  const filteredDevelopers = developers.filter((developer) => {
    const matchesSearch =
      searchQuery === "" ||
      developer.name.toLowerCase().includes(searchQuery.toLowerCase()) ||
      developer.username.toLowerCase().includes(searchQuery.toLowerCase());

    const level = getLevelFromXP(developer.xp);
    const matchesFilter =
      activeFilter === "all" ||
      (activeFilter === "following" && developer.isFollowing) ||
      (activeFilter === "popular" && developer.followers > 2000) ||
      (activeFilter === "recent" && developer.repositories > 50) ||
      (activeFilter === "senior" && level === "Senior") ||
      (activeFilter === "pleno" && level === "Pleno") ||
      (activeFilter === "junior" && level === "Junior") ||
      (activeFilter === "aprendiz" && level === "Aprendiz");

    return matchesSearch && matchesFilter;
  });

  return (
    <div>
      <PageBanner
        title="Developers"
        description="Connect with talented developers, view profiles, and collaborate on amazing projects together."
      />

      <div className="max-w-7xl mx-auto px-6 py-8 space-y-8">
        {/* Search Header */}
        <div className="space-y-6">
          <div className="relative">
            <svg
              className="absolute left-4 top-1/2 -translate-y-1/2 h-5 w-5 text-fg-muted"
              fill="none"
              viewBox="0 0 24 24"
              stroke="currentColor"
            >
              <path
                strokeLinecap="round"
                strokeLinejoin="round"
                strokeWidth={2}
                d="M21 21l-6-6m2-5a7 7 0 11-14 0 7 7 0 0114 0z"
              />
            </svg>
            <Input
              type="text"
              placeholder="Search developers by name or @username..."
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              className="pl-12 py-4 text-base"
            />
          </div>
          <div className="flex flex-wrap gap-2">
            {FILTER_TAGS.map((tag) => (
              <button
                key={tag.id}
                onClick={() => setActiveFilter(tag.id)}
                className={cn(
                  "px-4 py-2 rounded-full text-xs font-semibold uppercase tracking-wider transition-all duration-200",
                  activeFilter === tag.id
                    ? "bg-accent text-white hover:bg-accent-emphasis"
                    : "bg-panel border border-border text-fg-muted hover:text-fg hover:border-accent"
                )}
              >
                {tag.label}
              </button>
            ))}
          </div>
        </div>

        {/* Results count */}
        <div className="flex items-center justify-between">
          <Heading variant="h3">
            {filteredDevelopers.length} Developer{filteredDevelopers.length !== 1 ? "s" : ""}
          </Heading>
        </div>

        {/* Developers Grid */}
        {filteredDevelopers.length > 0 ? (
          <div className="grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
            {filteredDevelopers.map((developer) => (
              <Link key={developer.id} href={`/profile?developer=${developer.id}&from=developers`}>
                <div className="h-full">
                  <DeveloperCard {...developer} />
                </div>
              </Link>
            ))}
          </div>
        ) : (
          <div className="text-center py-12">
            <p className="text-fg-muted text-sm uppercase tracking-wider">
              No developers found matching your search.
            </p>
          </div>
        )}
      </div>
    </div>
  );
}
