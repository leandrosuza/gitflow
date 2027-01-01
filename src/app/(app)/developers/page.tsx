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
import { getDevelopers, getDeveloperCount, DEVELOPER_SHOW_FILTERS, DEVELOPER_LEVEL_FILTERS } from "@/lib/db/queries";
import { getCurrentUser } from "@/lib/auth";

function DevelopersSkeleton() {
  return (
    <div className="max-w-7xl mx-auto px-6 py-8 space-y-8">
      <div className="h-8 w-48 bg-border-muted rounded animate-pulse" />
      <div className="h-6 w-32 bg-border-muted rounded animate-pulse" />
      <div className="grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
        {[1, 2, 3, 4, 5, 6].map((i) => (
          <div key={i} className="border border-border bg-panel p-5 space-y-4">
            <div className="flex items-center gap-4">
              <div className="h-12 w-12 bg-border-muted rounded-full animate-pulse" />
              <div className="flex-1 space-y-2">
                <div className="h-4 w-3/4 bg-border-muted rounded animate-pulse" />
                <div className="h-3 w-1/2 bg-border-muted rounded animate-pulse" />
              </div>
            </div>
            <div className="h-3 w-full bg-border-muted rounded animate-pulse" />
            <div className="h-3 w-2/3 bg-border-muted rounded animate-pulse" />
            <div className="grid grid-cols-3 gap-4 pt-4 border-t border-border-muted">
              <div className="h-8 bg-border-muted rounded animate-pulse" />
              <div className="h-8 bg-border-muted rounded animate-pulse" />
              <div className="h-8 bg-border-muted rounded animate-pulse" />
            </div>
          </div>
        ))}
      </div>
    </div>
  );
}

interface DevelopersPageProps {
  searchParams: Promise<{
    search?: string;
    show?: (typeof DEVELOPER_SHOW_FILTERS)[number];
    level?: (typeof DEVELOPER_LEVEL_FILTERS)[number];
  }>;
}

function DevelopersPageContent(props: DevelopersPageProps) {
  return (
    <Suspense fallback={<DevelopersSkeleton />}>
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
    show: show as any,
    level: level as any,
    currentUserId: currentUser?.id,
    limit: 30,
    offset: 0,
  });

  const totalCount = await getDeveloperCount({
    search,
    show: show as any,
    level: level as any,
    currentUserId: currentUser?.id,
  });

  // Extract GitHub usernames for batch fetch
  const githubUsernames = developers
    .map(d => d.githubUsername)
    .filter((username): username is string => username !== null && username !== undefined);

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
          showOptions={DEVELOPER_SHOW_FILTERS}
          levelOptions={DEVELOPER_LEVEL_FILTERS}
        />

        <div className="flex items-center justify-between">
          <Heading variant="h3">
            {totalCount} Developer{totalCount !== 1 ? "s" : ""}
          </Heading>
        </div>

        {developers.length > 0 ? (
          <div className="grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
            {developers.map((developer) => (
              <DeveloperCard
                key={developer.id}
                id={developer.id}
                name={developer.name}
                username={developer.username}
                avatar={developer.avatar ?? undefined}
                bio={developer.bio ?? undefined}
                location={developer.location ?? undefined}
                teamsCount={developer.teamsCount}
                languages={developer.skills}
                xp={developer.xp}
                isOwnProfile={developer.id === currentUser?.id}
                userId={developer.id}
                githubRepos={[]}
                githubUsername={developer.githubUsername ?? undefined}
              />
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
