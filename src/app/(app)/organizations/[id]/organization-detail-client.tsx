"use client";

import { useEffect, useMemo, useState } from "react";
import Link from "next/link";
import { Octicon } from "@/components/ui/octicon";
import { Button, ButtonLink } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Card } from "@/components/ui/card";
import { BackButton } from "@/components/ui/back-button";
import { toast } from "@/components/ui/toaster";
import {
  TeamProjectsTab,
} from "@/components/teams/team-projects-tab";
import {
  TeamMembersTab,
  type MemberRoleFilter,
} from "@/components/teams/team-members-tab";
import { TeamSidebar } from "@/components/teams/team-sidebar";
import { cn, safeExternalUrl } from "@/lib/utils";
import { useTimedFlag } from "@/lib/use-timed-flag";
import { getTeamLevelProgress, TEAM_LEVEL_TONES } from "@/lib/levels";

type OrganizationTab = "projects" | "members" | "activity" | "about";

interface OrganizationDetail {
  id: string;
  name: string;
  slug: string;
  description: string;
  avatar: string;
  coverImage: string;
  location: string;
  website: string;
  createdAt: string;
  members: number;
  projects: number;
  xp: number;
  isMember: boolean;
  isAdmin: boolean;
  isCreator: boolean;
  creatorUserId: string;
  topics: string[];
  teamMembers: Array<{
    id: string;
    name: string;
    username: string;
    avatar: string;
    role: string;
    joinedAt: string;
  }>;
  teamProjects: Array<{
    id: string;
    name: string;
    description: string;
    language: string;
    languageColor: string;
    stars: number;
    forks: number;
  }>;
  activities: any[];
  githubSynced: boolean;
  githubUrl?: string;
}

function OrganizationProfileContent({
  organization,
}: {
  organization: OrganizationDetail;
}) {
  const [activeTab, setActiveTab] = useState<OrganizationTab>("projects");
  const [copiedShare, triggerCopiedShare] = useTimedFlag(2000);

  const [projectQuery, setProjectQuery] = useState("");
  const [selectedLanguage, setSelectedLanguage] = useState<string>("All");

  const [memberQuery, setMemberQuery] = useState("");
  const [roleFilter, setRoleFilter] = useState<MemberRoleFilter>("All");

  const isMember = organization.isMember;
  const isOrganizationAdmin = isMember && Boolean(organization.isAdmin);
  const levelInfo = getTeamLevelProgress(organization.xp);
  const safeWebsite = safeExternalUrl(organization.website);

  const totalStars = useMemo(
    () =>
      (organization.teamProjects || []).reduce(
        (sum, project) => sum + project.stars,
        0
      ),
    [organization.teamProjects]
  );

  const totalForks = useMemo(
    () =>
      (organization.teamProjects || []).reduce(
        (sum, project) => sum + project.forks,
        0
      ),
    [organization.teamProjects]
  );

  const availableLanguages = useMemo(() => {
    const unique = Array.from(
      new Set((organization.teamProjects || []).map((p) => p.language))
    );
    return ["All", ...unique];
  }, [organization.teamProjects]);

  const filteredProjects = useMemo(() => {
    const q = projectQuery.trim().toLowerCase();

    return (organization.teamProjects || []).filter((project) => {
      const matchesLanguage =
        selectedLanguage === "All" || project.language === selectedLanguage;
      const matchesQuery =
        !q ||
        project.name.toLowerCase().includes(q) ||
        project.description.toLowerCase().includes(q) ||
        project.language.toLowerCase().includes(q);
      return matchesLanguage && matchesQuery;
    });
  }, [projectQuery, selectedLanguage, organization.teamProjects]);

  const filteredMembers = useMemo(() => {
    const q = memberQuery.trim().toLowerCase();

    return (organization.teamMembers || []).filter((member) => {
      const matchesRole = roleFilter === "All" || member.role === roleFilter;
      const matchesQuery =
        !q ||
        member.name.toLowerCase().includes(q) ||
        member.username.toLowerCase().includes(q) ||
        member.role.toLowerCase().includes(q);
      return matchesRole && matchesQuery;
    });
  }, [memberQuery, roleFilter, organization.teamMembers]);

  const leadsAndMaintainers = useMemo(
    () =>
      (organization.teamMembers || []).filter(
        (member) => member.role === "Lead" || member.role === "Core Member"
      ),
    [organization.teamMembers]
  );

  const handleToggleMembership = async () => {
    try {
      const response = await fetch(`/api/organizations/${organization.id}`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          action: isMember ? "leave" : "join",
        }),
      });

      if (response.ok) {
        const result = await response.json();
        toast(
          result.isMember
            ? `Joined ${organization.name}.`
            : `Left ${organization.name}.`
        );
        // Reload page to reflect changes
        window.location.reload();
      }
    } catch (error) {
      toast("Failed to update membership.");
    }
  };

  const handleShare = async () => {
    try {
      const shareUrl =
        typeof window !== "undefined"
          ? window.location.href
          : `https://gitflow.dev/organizations/${organization.slug}`;
      if (typeof navigator !== "undefined" && navigator.clipboard) {
        await navigator.clipboard.writeText(shareUrl);
      }
    } catch {
      toast("Link ready to share.");
    } finally {
      triggerCopiedShare();
    }
  };

  const tabs: Array<{ id: OrganizationTab; label: string; count?: number }> = [
    {
      id: "projects",
      label: "Projects",
      count: (organization.teamProjects || []).length,
    },
    {
      id: "members",
      label: "Members",
      count: (organization.teamMembers || []).length,
    },
    {
      id: "activity",
      label: "Activity",
      count: (organization.activities || []).length,
    },
    { id: "about", label: "About" },
  ];

  return (
    <div className="min-h-screen bg-bg">
      <div className="mx-auto max-w-[1200px] space-y-6 px-4 py-6 sm:px-6 sm:py-8">
        <div>
          <BackButton
            fallbackHref="/organizations"
            fallbackLabel="Back to Organizations"
          />
        </div>

        <div className="grid gap-6 lg:grid-cols-[1fr_320px]">
          <div className="min-w-0 space-y-6">
            <section className="overflow-hidden rounded-none border border-border-muted bg-panel">
              <div className="relative h-44 overflow-hidden border-b border-border-muted bg-gradient-to-br from-accent-emphasis/25 via-canvas-inset to-panel sm:h-52">
                {organization.coverImage && (
                  <img
                    src={organization.coverImage}
                    alt={`${organization.name} cover`}
                    referrerPolicy="no-referrer"
                    className="h-full w-full object-cover"
                  />
                )}
                <div className="absolute inset-0 bg-gradient-to-t from-panel via-panel/35 to-transparent" />
              </div>

              <div className="px-6 pb-6 pt-4">
                <div className="flex flex-col gap-4 sm:flex-row sm:items-start sm:gap-5">
                  <div className="relative z-10 -mt-14 flex h-24 w-24 shrink-0 items-center justify-center self-start overflow-hidden rounded-none border-4 border-panel bg-canvas-inset shadow-lg sm:-mt-16 sm:h-28 sm:w-28">
                    {organization.avatar ? (
                      <img
                        src={organization.avatar}
                        alt={organization.name}
                        referrerPolicy="no-referrer"
                        className="h-full w-full object-cover"
                      />
                    ) : (
                      <Octicon
                        name="organization"
                        className="h-10 w-10 text-fg-muted"
                      />
                    )}
                  </div>

                  <div className="min-w-0 flex-1">
                    <div className="flex flex-wrap items-center gap-x-3 gap-y-1.5">
                      <h1 className="text-xl font-bold tracking-tight text-fg sm:text-2xl">
                        {organization.name}
                      </h1>
                      <Badge
                        tone={TEAM_LEVEL_TONES[levelInfo.level]}
                        className="shrink-0 text-[11px]"
                      >
                        {levelInfo.level}
                      </Badge>
                      <span className="text-xs font-medium text-fg-muted">
                        @{organization.slug}
                      </span>
                      {isMember && (
                        <span className="inline-flex items-center gap-1 text-xs font-medium text-success-fg">
                          <Octicon name="check" className="h-3.5 w-3.5" />
                          Member
                        </span>
                      )}
                      {isOrganizationAdmin && (
                        <Badge tone="accent" className="shrink-0 text-[11px]">
                          Admin
                        </Badge>
                      )}
                      {organization.githubSynced && (
                        <Badge tone="neutral" className="shrink-0 text-[11px]">
                          <Octicon name="markGithub" className="h-3 w-3 mr-1" />
                          Synced
                        </Badge>
                      )}
                    </div>

                    <p className="mt-2.5 max-w-2xl text-sm leading-relaxed text-fg-muted">
                      {organization.description}
                    </p>

                    <div className="mt-3 flex flex-wrap items-center gap-x-4 gap-y-1.5 text-xs text-fg-muted">
                      {organization.location && (
                        <span className="inline-flex items-center gap-1.5">
                          <Octicon
                            name="location"
                            className="h-3.5 w-3.5 text-fg-subtle"
                          />
                          {organization.location}
                        </span>
                      )}
                      {safeWebsite && (
                        <a
                          href={safeWebsite}
                          target="_blank"
                          rel="noopener noreferrer"
                          className="inline-flex items-center gap-1.5 text-accent hover:underline"
                        >
                          <Octicon name="link" className="h-3.5 w-3.5" />
                          {safeWebsite.replace(/^https?:\/\//, "")}
                        </a>
                      )}
                      {organization.githubUrl && (
                        <a
                          href={organization.githubUrl}
                          target="_blank"
                          rel="noopener noreferrer"
                          className="inline-flex items-center gap-1.5 text-accent hover:underline"
                        >
                          <Octicon name="markGithub" className="h-3.5 w-3.5" />
                          GitHub
                        </a>
                      )}
                      <span className="inline-flex items-center gap-1.5">
                        <Octicon
                          name="calendar"
                          className="h-3.5 w-3.5 text-fg-subtle"
                        />
                        Founded {organization.createdAt}
                      </span>
                    </div>
                  </div>
                </div>

                <div className="mt-5 flex flex-wrap items-center gap-2.5 border-t border-border-muted pt-4">
                  {!organization.isCreator && (
                    <Button
                      type="button"
                      variant={isMember ? "secondary" : "primary"}
                      onClick={handleToggleMembership}
                      className="h-9 shrink-0 whitespace-nowrap rounded-none px-4 text-sm font-medium"
                    >
                      <Octicon
                        name={isMember ? "check" : "plus"}
                        className="mr-1.5 h-4 w-4"
                      />
                      {isMember ? "Leave Organization" : "Join Organization"}
                    </Button>
                  )}

                  {safeWebsite && (
                    <a
                      href={safeWebsite}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="inline-flex h-9 shrink-0 items-center justify-center whitespace-nowrap rounded-none border border-border-muted bg-canvas-inset px-4 text-sm font-medium text-fg transition-colors hover:bg-panel-hover"
                    >
                      <Octicon
                        name="link"
                        className="mr-1.5 h-4 w-4 text-fg-muted"
                      />
                      Website
                    </a>
                  )}

                  <Button
                    type="button"
                    variant="secondary"
                    onClick={handleShare}
                    className="h-9 shrink-0 whitespace-nowrap rounded-none px-4 text-sm font-medium"
                  >
                    <Octicon
                      name={copiedShare ? "check" : "share"}
                      className="mr-1.5 h-4 w-4"
                    />
                    {copiedShare ? "Link copied" : "Share"}
                  </Button>
                </div>
              </div>
            </section>

            <section className="grid grid-cols-2 divide-y divide-border-muted rounded-none border border-border-muted bg-panel sm:grid-cols-4 sm:divide-x sm:divide-y-0">
              <div className="p-4 sm:p-5">
                <div className="flex items-center gap-1.5 text-xs text-fg-muted">
                  <Octicon
                    name="people"
                    className="h-3.5 w-3.5 text-fg-subtle"
                  />
                  <span>Members</span>
                </div>
                <p className="mt-1.5 text-xl font-bold text-fg tabular-nums">
                  {(organization.members || 0).toLocaleString("en-US")}
                </p>
              </div>

              <div className="p-4 sm:p-5">
                <div className="flex items-center gap-1.5 text-xs text-fg-muted">
                  <Octicon
                    name="repo"
                    className="h-3.5 w-3.5 text-fg-subtle"
                  />
                  <span>Repositories</span>
                </div>
                <p className="mt-1.5 text-xl font-bold text-fg tabular-nums">
                  {(organization.projects || 0).toLocaleString("en-US")}
                </p>
              </div>

              <div className="p-4 sm:p-5">
                <div className="flex items-center gap-1.5 text-xs text-fg-muted">
                  <Octicon
                    name="star"
                    className="h-3.5 w-3.5 text-fg-subtle"
                  />
                  <span>Total Stars</span>
                </div>
                <p className="mt-1.5 text-xl font-bold text-fg tabular-nums">
                  {totalStars.toLocaleString("en-US")}
                </p>
              </div>

              <div className="p-4 sm:p-5">
                <div className="flex items-center gap-1.5 text-xs text-fg-muted">
                  <Octicon
                    name="repoForked"
                    className="h-3.5 w-3.5 text-fg-subtle"
                  />
                  <span>Total Forks</span>
                </div>
                <p className="mt-1.5 text-xl font-bold text-fg tabular-nums">
                  {totalForks.toLocaleString("en-US")}
                </p>
              </div>
            </section>

            <section className="space-y-5">
              <div className="flex items-center gap-1 overflow-x-auto overflow-y-hidden border-b border-border-muted">
                {tabs.map((tab) => (
                  <button
                    key={tab.id}
                    type="button"
                    onClick={() => setActiveTab(tab.id)}
                    className={cn(
                      "flex shrink-0 cursor-pointer items-center gap-2 whitespace-nowrap border-b-2 px-4 py-3 text-sm font-medium transition-colors",
                      activeTab === tab.id
                        ? "border-accent text-accent"
                        : "border-transparent text-fg-muted hover:border-border hover:text-fg"
                    )}
                  >
                    <span>{tab.label}</span>
                    {typeof tab.count === "number" && (
                      <span className="text-xs text-fg-subtle tabular-nums">
                        {tab.count}
                      </span>
                    )}
                  </button>
                ))}
              </div>

              {activeTab === "projects" && (
                <TeamProjectsTab
                  projects={filteredProjects}
                  availableLanguages={availableLanguages}
                  projectQuery={projectQuery}
                  onProjectQueryChange={setProjectQuery}
                  selectedLanguage={selectedLanguage}
                  onSelectedLanguageChange={setSelectedLanguage}
                  onResetFilters={() => {
                    setProjectQuery("");
                    setSelectedLanguage("All");
                  }}
                />
              )}

              {activeTab === "members" && (
                <TeamMembersTab
                  members={filteredMembers}
                  memberQuery={memberQuery}
                  onMemberQueryChange={setMemberQuery}
                  roleFilter={roleFilter}
                  onRoleFilterChange={setRoleFilter}
                  teamBackPath={`/organizations/${organization.slug}`}
                />
              )}

              {activeTab === "activity" && (
                <div className="divide-y divide-border-muted rounded-none border border-border-muted bg-panel">
                  {(organization.activities || []).length === 0 ? (
                    <div className="p-8 text-center">
                      <Octicon
                        name="gitCommit"
                        className="mx-auto mb-2 h-8 w-8 text-fg-subtle"
                      />
                      <p className="text-sm font-medium text-fg">
                        No recent activity
                      </p>
                      <p className="mt-1 text-xs text-fg-muted">
                        New releases, pull requests, and member joins will show
                        up here.
                      </p>
                    </div>
                  ) : (
                    (organization.activities || []).map((activity) => (
                      <div
                        key={activity.id}
                        className="flex items-start gap-3.5 p-4 sm:px-5"
                      >
                        <div className="mt-0.5 flex h-8 w-8 shrink-0 items-center justify-center rounded-none border border-border-muted bg-canvas-inset">
                          <Octicon
                            name={
                              activity.type === "project"
                                ? "repo"
                                : activity.type === "member"
                                  ? "person"
                                  : "gitCommit"
                            }
                            className={cn(
                              "h-4 w-4",
                              activity.type === "project"
                                ? "text-accent"
                                : activity.type === "member"
                                  ? "text-success-fg"
                                  : "text-fg-muted"
                            )}
                          />
                        </div>

                        <div className="min-w-0 flex-1">
                          <p className="text-sm leading-snug text-fg">
                            <Link
                              href={`/profile?developer=${activity.user}&from=${encodeURIComponent(`/organizations/${organization.slug}`)}`}
                              className="font-semibold transition-colors hover:text-accent"
                            >
                              @{activity.user}
                            </Link>{" "}
                            <span className="text-fg-muted">
                              {activity.action}
                            </span>{" "}
                            <span className="font-semibold text-fg">
                              {activity.target}
                            </span>
                          </p>
                          <p className="mt-1 text-xs text-fg-subtle">
                            {activity.timestamp}
                          </p>
                        </div>
                      </div>
                    ))
                  )}
                </div>
              )}

              {activeTab === "about" && (
                <div className="space-y-5">
                  <div className="space-y-3 rounded-none border border-border-muted bg-panel p-5">
                    <h2 className="text-base font-semibold text-fg">
                      Focus Topics
                    </h2>
                    <div className="flex flex-wrap gap-2">
                      {organization.topics.map((topic) => (
                        <span
                          key={topic}
                          className="inline-flex items-center gap-1.5 rounded-none border border-border-muted bg-canvas-inset px-2.5 py-1 text-xs font-medium text-fg-muted"
                        >
                          <Octicon
                            name="tag"
                            className="h-3 w-3 text-fg-subtle"
                          />
                          {topic}
                        </span>
                      ))}
                    </div>
                  </div>

                  <div className="space-y-2 rounded-none border border-border-muted bg-panel p-5">
                    <h2 className="text-base font-semibold text-fg">
                      Collaboration Guidelines
                    </h2>
                    <p className="text-sm leading-relaxed text-fg-muted">
                      Contributors collaborate via typed pull requests, RFC
                      discussions, and shared release checklists across all
                      repositories maintained by {organization.name}.
                    </p>
                  </div>
                </div>
              )}
            </section>
          </div>

          <TeamSidebar
            team={organization}
            levelInfo={levelInfo}
            leadsAndMaintainers={leadsAndMaintainers}
            relatedTeams={[]}
            teamBackPath={`/organizations/${organization.slug}`}
            onViewAllMembers={() => setActiveTab("members")}
          />
        </div>
      </div>
    </div>
  );
}

export function OrganizationDetailClient({
  initialOrganization,
}: {
  initialOrganization: OrganizationDetail;
}) {
  return (
    <OrganizationProfileContent organization={initialOrganization} />
  );
}
