"use client";

import { Heading } from "@/components/ui/text";
import { PageBanner } from "@/components/layout/page-banner";
import { ProjectCard } from "@/components/feed/project-card";
import { ShortCard } from "@/components/feed/short-card";
import { RatedCard } from "@/components/feed/rated-card";
import { DiscoveryCard } from "@/components/feed/discovery-card";
import { Carousel, CarouselItem } from "@/components/ui/carousel";
import {
  FilterBar,
  FilterDivider,
  FilterGroup,
  SearchInput,
} from "@/components/ui/filter-bar";
import { TEAMS_DATA } from "@/lib/teams";
import { cn } from "@/lib/utils";
import { useRef, useState } from "react";
import Link from "next/link";
import shortKubernetesImg from "@/assets/images/short_kubernetes_deploy_1797319205472.jpg";
import shortRustImg from "@/assets/images/short_rust_cli_speed_1797319205826.jpg";
import discoveryEdgeImg from "@/assets/images/discovery_edge_profiler_1797319206254.jpg";
import discoveryWasmImg from "@/assets/images/discovery_wasm_playground_1797319206736.jpg";

const recentProjects = [
  {
    id: "pub-1",
    title: "react-architecture",
    description: "Modern React application architecture with best practices",
    language: "TypeScript",
    stars: 1240,
    forks: 234,
    issues: 18,
    pullRequests: 7,
    image:
      "https://images.unsplash.com/photo-1633356122544-f134324a6cee?w=640&h=360&fit=crop",
  },
  {
    id: "pub-2",
    title: "ai-toolkit",
    description: "Collection of AI/ML utilities and helpers",
    language: "Python",
    stars: 892,
    forks: 156,
    issues: 9,
    pullRequests: 4,
    image:
      "https://images.unsplash.com/photo-1555949963-aa79dcee981c?w=640&h=360&fit=crop",
  },
  {
    id: "pub-3",
    title: "design-system",
    description: "Comprehensive UI component library",
    language: "CSS",
    stars: 2341,
    forks: 412,
    issues: 32,
    pullRequests: 11,
  },
  {
    id: "pub-4",
    title: "microservices-patterns",
    description: "Microservices architecture patterns and examples",
    language: "Go",
    stars: 1567,
    forks: 289,
    issues: 24,
    pullRequests: 9,
  },
  {
    id: "pub-5",
    title: "web-security-guide",
    description: "Essential web security practices and tools",
    language: "JavaScript",
    stars: 982,
    forks: 145,
    issues: 12,
    pullRequests: 5,
  },
  {
    id: "pub-6",
    title: "cloud-native-apps",
    description: "Building cloud-native applications with Kubernetes",
    language: "TypeScript",
    stars: 756,
    forks: 98,
    issues: 6,
    pullRequests: 2,
  },
  {
    id: "pub-7",
    title: "rust-cli-starter",
    description: "Fast cross-platform CLI starter kit with Clap and Tokio",
    language: "Rust",
    stars: 1410,
    forks: 173,
    issues: 14,
    pullRequests: 6,
  },
  {
    id: "pub-8",
    title: "graphql-federation",
    description: "Scalable federated GraphQL gateway and subgraph templates",
    language: "TypeScript",
    stars: 1125,
    forks: 204,
    issues: 19,
    pullRequests: 8,
  },
  {
    id: "pub-9",
    title: "ecommerce-core",
    description: "Full-featured e-commerce platform with Stripe integration",
    language: "TypeScript",
    stars: 856,
    forks: 123,
    issues: 12,
    pullRequests: 5,
    visibility: "private" as const,
    price: 49.99,
    image:
      "https://images.unsplash.com/photo-1556742049-0cfed4f6a45d?w=640&h=360&fit=crop",
  },
  {
    id: "pub-10",
    title: "fintech-api",
    description: "Secure financial API with OAuth2 and audit logging",
    language: "Python",
    stars: 1245,
    forks: 187,
    issues: 8,
    pullRequests: 3,
    visibility: "private" as const,
    price: 79.99,
    image:
      "https://images.unsplash.com/photo-1551288049-bebda4e38f71?w=640&h=360&fit=crop",
  },
];

const shorts = [
  {
    title: "Building scalable APIs in 60s",
    author: "@devflow",
    duration: "1:00",
    views: "12K",
    thumbnail: "https://images.unsplash.com/photo-1555066931-4365d14bab8c?w=400&h=700&fit=crop",
  },
  {
    title: "Git workflows explained",
    author: "@gitmaster",
    duration: "0:45",
    views: "8.5K",
    thumbnail: "https://images.unsplash.com/photo-1618401471353-b98afee0b2eb?w=400&h=700&fit=crop",
  },
  {
    title: "VS Code tips you need",
    author: "@codedaily",
    duration: "0:58",
    views: "15K",
    thumbnail: "https://images.unsplash.com/photo-1550745165-9bc0b252726f?w=400&h=700&fit=crop",
  },
  {
    title: "Docker for beginners",
    author: "@containerking",
    duration: "1:15",
    views: "22K",
    thumbnail: "https://images.unsplash.com/photo-1605745341112-85968b19335b?w=400&h=700&fit=crop",
  },
  {
    title: "React hooks mastery",
    author: "@reactninja",
    duration: "0:52",
    views: "18K",
    thumbnail: "https://images.unsplash.com/photo-1633356122544-f134324a6cee?w=400&h=700&fit=crop",
  },
  {
    title: "TypeScript tips",
    author: "@typedev",
    duration: "1:10",
    views: "9.2K",
    thumbnail: "https://images.unsplash.com/photo-1516116216624-53e697fedbea?w=400&h=700&fit=crop",
  },
  {
    title: "Zero-downtime Kubernetes rollouts",
    author: "@kubeflow",
    duration: "0:55",
    views: "14K",
    thumbnail: shortKubernetesImg.src,
  },
  {
    title: "Fast Rust CLIs in 60 seconds",
    author: "@rustcraft",
    duration: "1:04",
    views: "19K",
    thumbnail: shortRustImg.src,
  },
];

const topRated = [
  {
    title: "Awesome DevTools",
    description: "Curated list of developer tools and resources",
    category: "Resources",
    rating: 5,
    reviews: 342,
    image:
      "https://images.unsplash.com/photo-1460925895917-afdab827c52f?w=640&h=360&fit=crop",
  },
  {
    title: "Clean Code Patterns",
    description: "Collection of clean code design patterns",
    category: "Patterns",
    rating: 4,
    reviews: 189,
  },
  {
    title: "Performance Guide",
    description: "Web performance optimization techniques",
    category: "Performance",
    rating: 5,
    reviews: 267,
  },
  {
    title: "Testing Best Practices",
    description: "Comprehensive testing strategies and frameworks",
    category: "Testing",
    rating: 5,
    reviews: 423,
  },
  {
    title: "API Design Handbook",
    description: "RESTful API design principles and examples",
    category: "API",
    rating: 4,
    reviews: 156,
  },
  {
    title: "Frontend Architecture",
    description: "Scalable frontend architecture patterns",
    category: "Architecture",
    rating: 5,
    reviews: 298,
  },
  {
    title: "Distributed Systems Notes",
    description: "Consensus, replication, and fault-tolerance fundamentals",
    category: "Systems",
    rating: 5,
    reviews: 314,
  },
  {
    title: "Database Indexing Guide",
    description: "Practical B-tree, GIN, and query plan tuning reference",
    category: "Databases",
    rating: 4,
    reviews: 221,
  },
];

const discoveries = [
  {
    title: "Neural Network Visualizer",
    description: "Interactive visualization of neural networks",
    tags: ["AI", "Visualization", "Education"],
    image: "https://images.unsplash.com/photo-1555949963-aa79dcee981c?w=400&h=300&fit=crop",
    likes: 234,
  },
  {
    title: "Code Analytics Dashboard",
    description: "Real-time code quality metrics dashboard",
    tags: ["Analytics", "Dashboard", "Metrics"],
    image: "https://images.unsplash.com/photo-1460925895917-afdab827c52f?w=400&h=300&fit=crop",
    likes: 189,
  },
  {
    title: "Smart Code Editor",
    description: "AI-powered code completion and suggestions",
    tags: ["Editor", "AI", "Productivity"],
    image: "https://images.unsplash.com/photo-1555099962-4199c345e5dd?w=400&h=300&fit=crop",
    likes: 312,
  },
  {
    title: "DevOps Pipeline Builder",
    description: "Visual CI/CD pipeline configuration tool",
    tags: ["DevOps", "CI/CD", "Automation"],
    image: "https://images.unsplash.com/photo-1667372393119-3d4c48d07fc9?w=400&h=300&fit=crop",
    likes: 156,
  },
  {
    title: "Database Schema Designer",
    description: "Intuitive database schema modeling tool",
    tags: ["Database", "Design", "Schema"],
    image: "https://images.unsplash.com/photo-1544383835-bda2bc66a55d?w=400&h=300&fit=crop",
    likes: 278,
  },
  {
    title: "API Documentation Generator",
    description: "Auto-generate beautiful API docs from code",
    tags: ["API", "Docs", "Generator"],
    image: "https://images.unsplash.com/photo-1516116216624-53e697fedbea?w=400&h=300&fit=crop",
    likes: 201,
  },
  {
    title: "Edge Latency Profiler",
    description: "Inspect flamegraphs and edge latency across regions",
    tags: ["Performance", "Edge", "Telemetry"],
    image: discoveryEdgeImg.src,
    likes: 264,
  },
  {
    title: "WebAssembly Sandbox",
    description: "Run and benchmark portable binary modules in the browser",
    tags: ["Wasm", "Compiler", "Runtime"],
    image: discoveryWasmImg.src,
    likes: 349,
  },
];

const teamProjects = TEAMS_DATA.flatMap((team) =>
  team.teamProjects.map((project) => ({
    id: `${team.id}-${project.id}`,
    teamId: team.id,
    teamName: team.name,
    title: project.name,
    description: project.description,
    language: project.language,
    stars: project.stars,
    forks: project.forks,
    issues: project.issues,
    pullRequests: project.pullRequests,
    image: project.coverImage,
  }))
);

// Carousel items sized so ~4 columns are visible with the next one peeking (lg+)
// Standard gap across all sections: gap-6 (1.5rem)
const CAROUSEL_ITEM = "w-[80vw] sm:w-[46vw] lg:w-[calc(25%-1.125rem)] min-h-[340px]";
// Shorts carousel items - sized for crisp 9:16 vertical cards
const CAROUSEL_ITEM_SHORTS = "w-[56vw] sm:w-[32vw] md:w-[23vw] lg:w-[calc(20%-1.2rem)]";

type FeedItem =
  | ({ type: "project" } & (typeof recentProjects)[number])
  | ({ type: "short" } & (typeof shorts)[number])
  | ({ type: "resource" } & (typeof topRated)[number])
  | ({ type: "discovery" } & (typeof discoveries)[number])
  | ({ type: "teamProject" } & (typeof teamProjects)[number]);

const SectionDivider = () => (
  <div className="w-full h-px bg-gradient-to-r from-transparent via-border to-transparent opacity-50" />
);

const FILTER_TAGS = [
  { value: "all", label: "All" },
  { value: "projects", label: "Projects" },
  { value: "teamProjects", label: "Team Projects" },
  { value: "shorts", label: "Shorts" },
  { value: "resources", label: "Resources" },
  { value: "discoveries", label: "Discoveries" },
] as const;

type FeedFilter = (typeof FILTER_TAGS)[number]["value"];

export default function FeedPage() {
  const [searchQuery, setSearchQuery] = useState("");
  const [activeFilter, setActiveFilter] = useState<FeedFilter>("all");
  const [currentPage, setCurrentPage] = useState(1);
  const contentTopRef = useRef<HTMLDivElement>(null);
  const itemsPerPage = 6;

  const query = searchQuery.trim().toLowerCase();
  const matchesQuery = (text?: string) =>
    !query || (text ? text.toLowerCase().includes(query) : false);

  const filteredProjects = recentProjects.filter(
    (p) =>
      matchesQuery(p.title) ||
      matchesQuery(p.description) ||
      matchesQuery(p.language)
  );
  const filteredShorts = shorts.filter(
    (s) => matchesQuery(s.title) || matchesQuery(s.author)
  );
  const filteredTopRated = topRated.filter(
    (r) =>
      matchesQuery(r.title) ||
      matchesQuery(r.description) ||
      matchesQuery(r.category)
  );
  const filteredDiscoveries = discoveries.filter(
    (d) =>
      matchesQuery(d.title) ||
      matchesQuery(d.description) ||
      d.tags.some((t) => matchesQuery(t))
  );
  const filteredTeamProjects = teamProjects.filter(
    (p) =>
      matchesQuery(p.title) ||
      matchesQuery(p.description) ||
      matchesQuery(p.language) ||
      matchesQuery(p.teamName)
  );

  // Get filtered data based on active filter
  const getFilteredData = (): FeedItem[] => {
    switch (activeFilter) {
      case "projects":
        return filteredProjects.map((item) => ({ ...item, type: "project" }));
      case "teamProjects":
        return filteredTeamProjects.map((item) => ({ ...item, type: "teamProject" }));
      case "shorts":
        return filteredShorts.map((item) => ({ ...item, type: "short" }));
      case "resources":
        return filteredTopRated.map((item) => ({ ...item, type: "resource" }));
      case "discoveries":
        return filteredDiscoveries.map((item) => ({ ...item, type: "discovery" }));
      default:
        return [];
    }
  };

  const filteredData = getFilteredData();
  const totalPages = Math.ceil(filteredData.length / itemsPerPage);
  const startIndex = (currentPage - 1) * itemsPerPage;
  const endIndex = startIndex + itemsPerPage;
  const paginatedData = filteredData.slice(startIndex, endIndex);

  const handleViewAll = (filterId: FeedFilter) => {
    setActiveFilter(filterId);
    setCurrentPage(1);
    contentTopRef.current?.scrollIntoView({ behavior: "smooth", block: "start" });
  };

  const renderCard = (item: FeedItem) => {
    switch (item.type) {
      case "project":
        return (
          <Link href={`/projects/${item.id}`} className="block w-full h-full min-w-0">
            <ProjectCard {...item} className="w-full h-full" />
          </Link>
        );
      case "short":
        return <ShortCard {...item} variant="vertical" />;
      case "resource":
        return <RatedCard {...item} className="w-full h-full" />;
      case "discovery":
        return <DiscoveryCard {...item} className="w-full h-full" />;
      case "teamProject":
        return (
          <Link href={`/teams/${item.teamId}`} className="block w-full h-full min-w-0">
            <ProjectCard
              title={item.title}
              description={item.description}
              language={item.language}
              stars={item.stars}
              forks={item.forks}
              issues={item.issues}
              pullRequests={item.pullRequests}
              image={item.image}
              className="w-full h-full"
            />
          </Link>
        );
      default:
        return null;
    }
  };

  return (
    <div>
      {/* Hero Section */}
      <PageBanner
        eyebrow="Home"
        title="Discover. Collaborate. Build."
        description="Explore thousands of projects, connect with developers, and contribute to the open source community. Your next great project awaits."
      />

      {/* Content Container */}
      <div ref={contentTopRef} className="max-w-7xl mx-auto px-6 py-8 space-y-24 scroll-mt-20">
        {/* Search Header */}
        <div className="mb-6!">
          <FilterBar>
            <SearchInput
              placeholder="Search projects, team projects, resources, discoveries..."
              value={searchQuery}
              onChange={(value) => {
                setSearchQuery(value);
                setCurrentPage(1);
              }}
            />
            <FilterDivider />
            <FilterGroup
              label="Feed"
              options={FILTER_TAGS}
              value={activeFilter}
              onChange={(value) => {
                setActiveFilter(value);
                setCurrentPage(1);
              }}
            />
          </FilterBar>
        </div>

        {/* Filtered View */}
        {activeFilter !== "all" ? (
          <section className="space-y-8">
            <div className="flex items-center justify-between">
              <Heading variant="h3">
                {FILTER_TAGS.find(t => t.value === activeFilter)?.label}
              </Heading>
              <button
                type="button"
                onClick={() => setActiveFilter("all")}
                className="text-xs font-semibold uppercase tracking-wider text-accent hover:underline cursor-pointer"
              >
                Clear filter
              </button>
            </div>
            <div
              className={cn(
                "grid gap-6",
                activeFilter === "shorts"
                  ? "grid-cols-2 sm:grid-cols-3 lg:grid-cols-5"
                  : "sm:grid-cols-2 lg:grid-cols-3"
              )}
            >
              {paginatedData.map((item, index) => (
                <div key={`${item.type}-${index}`} className="min-w-0 h-full">
                  {renderCard(item)}
                </div>
              ))}
            </div>
            {/* Pagination */}
            {totalPages > 1 && (
              <div className="flex items-center justify-center gap-4 pt-4">
                <button
                  onClick={() => setCurrentPage(p => Math.max(1, p - 1))}
                  disabled={currentPage === 1}
                  className="px-4 py-2 rounded-lg border border-border bg-panel text-xs font-semibold uppercase tracking-wider text-fg-muted hover:text-fg hover:border-accent disabled:opacity-50 disabled:cursor-not-allowed transition-colors"
                >
                  Previous
                </button>
                <span className="text-xs font-semibold uppercase tracking-wider text-fg-muted">
                  {currentPage} de {totalPages}
                </span>
                <button
                  onClick={() => setCurrentPage(p => Math.min(totalPages, p + 1))}
                  disabled={currentPage === totalPages}
                  className="px-4 py-2 rounded-lg border border-border bg-panel text-xs font-semibold uppercase tracking-wider text-fg-muted hover:text-fg hover:border-accent disabled:opacity-50 disabled:cursor-not-allowed transition-colors"
                >
                  Next
                </button>
              </div>
            )}
          </section>
        ) : (
          <>
            {/* Recent Projects */}
            <section className="space-y-8">
              <div className="flex items-center justify-between">
                <Heading variant="h3">Recent Projects</Heading>
                <button
                  type="button"
                  onClick={() => handleViewAll("projects")}
                  className="text-xs font-semibold uppercase tracking-wider text-accent hover:underline cursor-pointer"
                >
                  View all
                </button>
              </div>
              <Carousel gap="gap-6">
                {filteredProjects.map((project) => (
                  <CarouselItem
                    key={project.id}
                    minWidth="min-w-0"
                    className={CAROUSEL_ITEM}
                  >
                    <Link
                      href={`/projects/${project.id}`}
                      className="flex w-full h-full min-w-0"
                    >
                      <ProjectCard {...project} className="w-full h-full" />
                    </Link>
                  </CarouselItem>
                ))}
              </Carousel>
            </section>

            <SectionDivider />

            {/* Team Projects */}
            <section className="space-y-8">
              <div className="flex items-center justify-between">
                <Heading variant="h3">Team Projects</Heading>
                <button
                  type="button"
                  onClick={() => handleViewAll("teamProjects")}
                  className="text-xs font-semibold uppercase tracking-wider text-accent hover:underline cursor-pointer"
                >
                  View all
                </button>
              </div>
              <Carousel gap="gap-6">
                {filteredTeamProjects.map((project) => (
                  <CarouselItem
                    key={project.id}
                    minWidth="min-w-0"
                    className={CAROUSEL_ITEM}
                  >
                    <ProjectCard
                      title={project.title}
                      description={project.description}
                      language={project.language}
                      stars={project.stars}
                      forks={project.forks}
                      issues={project.issues}
                      pullRequests={project.pullRequests}
                      image={project.image}
                      className="w-full h-full"
                    />
                  </CarouselItem>
                ))}
              </Carousel>
            </section>

            <SectionDivider />

            {/* Shorts */}
            <section className="space-y-8">
              <div className="flex items-center justify-between gap-4">
                <Heading variant="h3">Shorts</Heading>
                <button
                  type="button"
                  onClick={() => handleViewAll("shorts")}
                  className="text-xs font-semibold uppercase tracking-wider text-accent hover:underline whitespace-nowrap cursor-pointer"
                >
                  View all
                </button>
              </div>
              <Carousel gap="gap-6">
                {filteredShorts.map((short) => (
                  <CarouselItem
                    key={short.title}
                    minWidth="min-w-0"
                    className={CAROUSEL_ITEM_SHORTS}
                  >
                    <ShortCard {...short} variant="vertical" />
                  </CarouselItem>
                ))}
              </Carousel>
            </section>

            <SectionDivider />

            {/* Top Rated - Grid */}
            <section className="space-y-8">
              <div className="flex items-center justify-between">
                <Heading variant="h3">Top Rated</Heading>
                <button
                  type="button"
                  onClick={() => handleViewAll("resources")}
                  className="text-xs font-semibold uppercase tracking-wider text-accent hover:underline cursor-pointer"
                >
                  View all
                </button>
              </div>
              <Carousel gap="gap-6">
                {filteredTopRated.map((item) => (
                  <CarouselItem
                    key={item.title}
                    minWidth="min-w-0"
                    className={CAROUSEL_ITEM}
                  >
                    <RatedCard {...item} className="w-full h-full" />
                  </CarouselItem>
                ))}
              </Carousel>
            </section>

            <SectionDivider />

            {/* Discoveries - Carousel */}
            <section className="space-y-8">
              <div className="flex items-center justify-between">
                <Heading variant="h3">Discoveries</Heading>
                <button
                  type="button"
                  onClick={() => handleViewAll("discoveries")}
                  className="text-xs font-semibold uppercase tracking-wider text-accent hover:underline cursor-pointer"
                >
                  View all
                </button>
              </div>
              <Carousel gap="gap-6">
                {filteredDiscoveries.map((discovery) => (
                  <CarouselItem
                    key={discovery.title}
                    minWidth="min-w-0"
                    className={CAROUSEL_ITEM}
                  >
                    <DiscoveryCard {...discovery} className="w-full h-full" />
                  </CarouselItem>
                ))}
              </Carousel>
            </section>
          </>
        )}
      </div>
    </div>
  );
}
