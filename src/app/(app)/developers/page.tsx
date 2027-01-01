import { Suspense } from "react";
import { PageBanner } from "@/components/layout/page-banner";
import { DeveloperCard } from "@/components/feed/developer-card";
import {
  FilterBar,
  FilterDivider,
  FilterGroup,
  SearchInput,
} from "@/components/ui/filter-bar";
import { Heading } from "@/components/ui/text";
import { DevelopersFilter } from "./developers-filter";
import { getDevelopers, getDeveloperCount } from "@/lib/db/queries";
import { getCurrentUser } from "@/lib/auth";

const SHOW_FILTERS = ["all", "following", "popular", "recent"] as const;
const LEVEL_FILTERS = ["All", "Senior", "Pleno", "Junior", "Aprendiz"] as const;

type ShowFilter = (typeof SHOW_FILTERS)[number];
type LevelFilter = (typeof LEVEL_FILTERS)[number];

interface DevelopersPageProps {
  searchParams: Promise<{
    search?: string;
    show?: ShowFilter;
    level?: LevelFilter;
  }>;
}

function DevelopersPageContent(props: DevelopersPageProps) {
  return (
    <Suspense fallback={<div className="min-h-screen bg-bg flex items-center justify-center"><p className="text-fg-muted">Loading...</p></div>}>
      <DevelopersPageAsync {...props} />
    </Suspense>
  );
}

async function DevelopersPageAsync({ searchParams }: DevelopersPageProps) {
  const params = await searchParams;
  const { search, show = "all", level = "All" } = params;
  const currentUser = await getCurrentUser();

  const developers = await getDevelopers({
    search,
    show,
    level,
    currentUserId: currentUser?.id,
    limit: 30,
    offset: 0,
  });

  const totalCount = await getDeveloperCount({
    search,
    show,
    level,
    currentUserId: currentUser?.id,
  });

  return (
    <div>
      <PageBanner
        eyebrow="Community"
        title="Developers"
        description="Connect with talented developers, view profiles, and collaborate on amazing projects together."
      />

      <div className="max-w-7xl mx-auto px-6 py-8 space-y-8">
        <DevelopersFilter
          search={search ?? ""}
          show={show}
          level={level}
          showOptions={SHOW_FILTERS}
          levelOptions={LEVEL_FILTERS}
        />

        <div className="flex items-center justify-between">
          <Heading variant="h3">
            {totalCount} Developer{totalCount !== 1 ? "s" : ""}
          </Heading>
        </div>

        {developers.length > 0 ? (
          <div className="grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
            {developers.map((developer) => (
              <a
                key={developer.id}
                href={`/profile?developer=${developer.username}&from=developers`}
                className="h-full block"
              >
                <DeveloperCard
                  id={developer.id}
                  name={developer.name}
                  username={developer.username}
                  avatar={developer.avatar ?? undefined}
                  bio={developer.bio ?? undefined}
                  location={developer.location ?? undefined}
                  followers={developer.githubFollowers ?? 0}
                  following={developer.githubFollowing ?? 0}
                  repositories={developer.githubPublicRepos ?? 0}
                  languages={developer.skills ?? []}
                  xp={developer.xp ?? 0}
                  isFollowing={false}
                  isOwnProfile={developer.id === currentUser?.id}
                />
              </a>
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

export default DevelopersPageContent;
