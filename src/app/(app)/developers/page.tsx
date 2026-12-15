"use client";

import { PageBanner } from "@/components/layout/page-banner";
import { DeveloperCard } from "@/components/feed/developer-card";
import {
  FilterBar,
  FilterDivider,
  FilterGroup,
  SearchInput,
} from "@/components/ui/filter-bar";
import { Heading } from "@/components/ui/text";
import { useCallback, useRef, useState } from "react";
import Link from "next/link";
import { InfiniteScrollSentinel } from "@/components/ui/infinite-scroll-sentinel";

import { getLevelFromXP } from "@/lib/levels";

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

const SHOW_FILTERS = ["all", "following", "popular", "recent"] as const;
const LEVEL_FILTERS = ["All", "Senior", "Pleno", "Junior", "Aprendiz"] as const;

type ShowFilter = (typeof SHOW_FILTERS)[number];
type LevelFilter = (typeof LEVEL_FILTERS)[number];

export default function DevelopersPage() {
  const [developerList, setDeveloperList] = useState(developers);
  const [hasMore, setHasMore] = useState(true);
  const batchRef = useRef(1);
  const MAX_BATCHES = 4;

  const handleLoadMore = useCallback(() => {
    batchRef.current += 1;
    const nextBatch = batchRef.current;
    if (nextBatch >= MAX_BATCHES) {
      setHasMore(false);
    }
    setDeveloperList((curr) => [
      ...curr,
      ...developers.map((dev, idx) => ({
        ...dev,
        id: `${dev.id}-batch-${nextBatch}-${idx}`,
        username: dev.username,
      })),
    ]);
  }, []);

  const [searchQuery, setSearchQuery] = useState("");
  const [showFilter, setShowFilter] = useState<ShowFilter>("all");
  const [levelFilter, setLevelFilter] = useState<LevelFilter>("All");

  const filteredDevelopers = developerList.filter((developer) => {
    const matchesSearch =
      searchQuery === "" ||
      developer.name.toLowerCase().includes(searchQuery.toLowerCase()) ||
      developer.username.toLowerCase().includes(searchQuery.toLowerCase());

    const level = getLevelFromXP(developer.xp);
    const matchesShow =
      showFilter === "all" ||
      (showFilter === "following" && developer.isFollowing) ||
      (showFilter === "popular" && developer.followers > 2000) ||
      (showFilter === "recent" && developer.repositories > 50);
    const matchesLevel = levelFilter === "All" || level === levelFilter;

    return matchesSearch && matchesShow && matchesLevel;
  });

  return (
    <div>
      <PageBanner
        eyebrow="Community"
        title="Developers"
        description="Connect with talented developers, view profiles, and collaborate on amazing projects together."
      />

      <div className="max-w-7xl mx-auto px-6 py-8 space-y-8">
        {/* Search + filters toolbar */}
        <FilterBar>
          <SearchInput
            placeholder="Search developers by name or @username..."
            value={searchQuery}
            onChange={setSearchQuery}
          />
          <FilterDivider />
          <FilterGroup
            label="Show"
            options={SHOW_FILTERS}
            value={showFilter}
            onChange={setShowFilter}
          />
          <FilterGroup
            label="Level"
            options={LEVEL_FILTERS}
            value={levelFilter}
            onChange={setLevelFilter}
          />
        </FilterBar>

        {/* Results count */}
        <div className="flex items-center justify-between">
          <Heading variant="h3">
            {filteredDevelopers.length} Developer{filteredDevelopers.length !== 1 ? "s" : ""}
          </Heading>
        </div>

        {/* Developers Grid */}
        {filteredDevelopers.length > 0 ? (
          <>
            <div className="grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
              {filteredDevelopers.map((developer) => (
                <Link key={developer.id} href={`/profile?developer=${developer.username}&from=developers`}>
                  <div className="h-full">
                    <DeveloperCard {...developer} />
                  </div>
                </Link>
              ))}
            </div>

            <InfiniteScrollSentinel
              onLoadMore={handleLoadMore}
              hasMore={hasMore}
              totalLoaded={filteredDevelopers.length}
              itemLabel="developers"
            />
          </>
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
