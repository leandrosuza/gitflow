"use client";

import { useMemo, useState } from "react";
import { useParams } from "next/navigation";
import Link from "next/link";
import { Octicon } from "@/components/ui/octicon";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { FilterPills, SearchInput } from "@/components/ui/filter-bar";
import { cn } from "@/lib/utils";
import { findTeamById, TEAMS_DATA, type TeamDetail } from "@/lib/teams";
import {
  getTeamLevelProgress,
  TEAM_LEVEL_ORDER,
  TEAM_LEVEL_THRESHOLDS,
  TEAM_LEVEL_TONES,
} from "@/lib/levels";

type TeamTab = "projects" | "members" | "activity" | "about" | "classification";
type RoleFilter = "All" | "Lead" | "Core Member" | "Member";

function TeamProfileContent({
  team,
  teamBackPath,
}: {
  team: TeamDetail;
  teamBackPath: string;
}) {
  const [activeTab, setActiveTab] = useState<TeamTab>("projects");
  const [isMember, setIsMember] = useState(team.isMember);
  const [copiedShare, setCopiedShare] = useState(false);

  const [projectQuery, setProjectQuery] = useState("");
  const [selectedLanguage, setSelectedLanguage] = useState<string>("All");

  const [memberQuery, setMemberQuery] = useState("");
  const [roleFilter, setRoleFilter] = useState<RoleFilter>("All");

  const displayedMembersCount =
    team.members + (isMember !== team.isMember ? (isMember ? 1 : -1) : 0);
  const levelInfo = getTeamLevelProgress(team.xp);

  const totalStars = useMemo(
    () => team.teamProjects.reduce((sum, project) => sum + project.stars, 0),
    [team.teamProjects]
  );

  const totalForks = useMemo(
    () => team.teamProjects.reduce((sum, project) => sum + project.forks, 0),
    [team.teamProjects]
  );

  const availableLanguages = useMemo(() => {
    const unique = Array.from(new Set(team.teamProjects.map((p) => p.language)));
    return ["All", ...unique];
  }, [team.teamProjects]);

  const filteredProjects = useMemo(() => {
    const q = projectQuery.trim().toLowerCase();
    return team.teamProjects.filter((project) => {
      const matchesLanguage =
        selectedLanguage === "All" || project.language === selectedLanguage;
      const matchesQuery =
        !q ||
        project.name.toLowerCase().includes(q) ||
        project.description.toLowerCase().includes(q) ||
        project.language.toLowerCase().includes(q);
      return matchesLanguage && matchesQuery;
    });
  }, [projectQuery, selectedLanguage, team.teamProjects]);

  const filteredMembers = useMemo(() => {
    const q = memberQuery.trim().toLowerCase();
    return team.teamMembers.filter((member) => {
      const matchesRole = roleFilter === "All" || member.role === roleFilter;
      const matchesQuery =
        !q ||
        member.name.toLowerCase().includes(q) ||
        member.username.toLowerCase().includes(q) ||
        member.role.toLowerCase().includes(q);
      return matchesRole && matchesQuery;
    });
  }, [memberQuery, roleFilter, team.teamMembers]);

  const leadsAndMaintainers = useMemo(
    () =>
      team.teamMembers.filter(
        (member) => member.role === "Lead" || member.role === "Core Member"
      ),
    [team.teamMembers]
  );

  const relatedTeams = useMemo(
    () => TEAMS_DATA.filter((other) => other.id !== team.id).slice(0, 3),
    [team.id]
  );

  const handleShare = async () => {
    try {
      const shareUrl =
        typeof window !== "undefined"
          ? window.location.href
          : `https://gitflow.dev/teams/${team.slug}`;
      if (typeof navigator !== "undefined" && navigator.clipboard) {
        await navigator.clipboard.writeText(shareUrl);
      }
      setCopiedShare(true);
      window.setTimeout(() => setCopiedShare(false), 2000);
    } catch {
      setCopiedShare(true);
      window.setTimeout(() => setCopiedShare(false), 2000);
    }
  };

  return (
    <div className="min-h-screen bg-bg">
      <div className="max-w-[1200px] mx-auto px-4 py-6">
        <div className="mb-4">
          <Link
            href="/teams"
            className="inline-flex items-center gap-2 text-sm text-fg-muted hover:text-accent transition-colors"
          >
            <Octicon name="arrowLeft" className="h-4 w-4" />
            Back to Teams
          </Link>
        </div>

        <div className="grid gap-6 lg:grid-cols-[1fr_320px]">
          {/* Main Column */}
          <div className="space-y-6 min-w-0">
            {/* Team Header Card */}
            <section className="bg-panel rounded-none border border-border-muted overflow-hidden">
              <div className="relative h-44 sm:h-52 overflow-hidden border-b border-border-muted bg-gradient-to-br from-accent-emphasis/25 via-canvas-inset to-panel">
                {team.coverImage && (
                  <img
                    src={team.coverImage}
                    alt={`${team.name} cover`}
                    referrerPolicy="no-referrer"
                    className="h-full w-full object-cover"
                  />
                )}
                <div className="absolute inset-0 bg-gradient-to-t from-panel via-panel/35 to-transparent" />
              </div>

              <div className="px-6 pb-6 pt-4">
                <div className="flex flex-col sm:flex-row sm:items-start gap-4 sm:gap-5">
                  <div className="relative z-10 shrink-0 self-start -mt-14 sm:-mt-16 h-24 w-24 sm:h-28 sm:w-28 rounded-none border-4 border-panel bg-canvas-inset overflow-hidden shadow-lg flex items-center justify-center">
                    {team.avatar ? (
                      <img
                        src={team.avatar}
                        alt={team.name}
                        referrerPolicy="no-referrer"
                        className="h-full w-full object-cover"
                      />
                    ) : (
                      <Octicon name="organization" className="h-10 w-10 text-fg-muted" />
                    )}
                  </div>

                  <div className="flex-1 min-w-0">
                    <div className="flex flex-wrap items-center gap-x-3 gap-y-1">
                      <h1 className="text-xl sm:text-2xl font-bold text-fg tracking-tight">
                        {team.name}
                      </h1>
                      <Badge
                        tone={TEAM_LEVEL_TONES[levelInfo.level]}
                        className="text-[11px] shrink-0"
                      >
                        {levelInfo.level}
                      </Badge>
                      <span className="text-xs font-medium text-fg-muted">
                        @{team.slug}
                      </span>
                      {isMember && (
                        <span className="inline-flex items-center gap-1 text-xs font-medium text-success-fg">
                          <Octicon name="check" className="h-3.5 w-3.5" />
                          Member
                        </span>
                      )}
                    </div>

                    <p className="text-sm text-fg-muted mt-2 leading-relaxed max-w-2xl">
                      {team.description}
                    </p>

                    <div className="flex flex-wrap items-center gap-x-4 gap-y-1.5 mt-3 text-xs text-fg-muted">
                      {team.location && (
                        <span className="inline-flex items-center gap-1.5">
                          <Octicon name="location" className="h-3.5 w-3.5 text-fg-subtle" />
                          {team.location}
                        </span>
                      )}
                      {team.website && (
                        <a
                          href={team.website}
                          target="_blank"
                          rel="noopener noreferrer"
                          className="inline-flex items-center gap-1.5 text-accent hover:underline"
                        >
                          <Octicon name="link" className="h-3.5 w-3.5" />
                          {team.website.replace(/^https?:\/\//, "")}
                        </a>
                      )}
                      <span className="inline-flex items-center gap-1.5">
                        <Octicon name="calendar" className="h-3.5 w-3.5 text-fg-subtle" />
                        Founded {team.createdAt}
                      </span>
                    </div>
                  </div>
                </div>

                {/* Action Bar */}
                <div className="flex flex-wrap items-center gap-2 mt-5 pt-4 border-t border-border-muted">
                  <Button
                    type="button"
                    variant={isMember ? "secondary" : "primary"}
                    onClick={() => setIsMember((prev) => !prev)}
                    className="h-9 px-4 text-sm font-medium rounded-none whitespace-nowrap shrink-0"
                  >
                    <Octicon
                      name={isMember ? "check" : "plus"}
                      className="h-4 w-4 mr-1.5"
                    />
                    {isMember ? "Joined" : "Join Team"}
                  </Button>

                  {team.website && (
                    <a
                      href={team.website}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="inline-flex items-center justify-center h-9 px-4 text-sm font-medium rounded-none border border-border-muted bg-canvas-inset text-fg hover:bg-panel-hover transition-colors whitespace-nowrap shrink-0"
                    >
                      <Octicon name="link" className="h-4 w-4 mr-1.5 text-fg-muted" />
                      Website
                    </a>
                  )}

                  <Button
                    type="button"
                    variant="secondary"
                    onClick={handleShare}
                    className="h-9 px-4 text-sm font-medium rounded-none whitespace-nowrap shrink-0"
                  >
                    <Octicon
                      name={copiedShare ? "check" : "share"}
                      className="h-4 w-4 mr-1.5"
                    />
                    {copiedShare ? "Link copied" : "Share"}
                  </Button>
                </div>
              </div>
            </section>

            {/* Team Metrics Strip */}
            <section className="bg-panel rounded-none border border-border-muted grid grid-cols-2 sm:grid-cols-4 divide-y sm:divide-y-0 sm:divide-x divide-border-muted">
              <div className="p-4">
                <div className="flex items-center gap-1.5 text-xs text-fg-muted">
                  <Octicon name="people" className="h-3.5 w-3.5 text-fg-subtle" />
                  <span>Members</span>
                </div>
                <p className="text-xl font-bold text-fg tabular-nums mt-1">
                  {displayedMembersCount.toLocaleString("en-US")}
                </p>
              </div>
              <div className="p-4">
                <div className="flex items-center gap-1.5 text-xs text-fg-muted">
                  <Octicon name="repo" className="h-3.5 w-3.5 text-fg-subtle" />
                  <span>Repositories</span>
                </div>
                <p className="text-xl font-bold text-fg tabular-nums mt-1">
                  {team.projects.toLocaleString("en-US")}
                </p>
              </div>
              <div className="p-4">
                <div className="flex items-center gap-1.5 text-xs text-fg-muted">
                  <Octicon name="star" className="h-3.5 w-3.5 text-fg-subtle" />
                  <span>Total Stars</span>
                </div>
                <p className="text-xl font-bold text-fg tabular-nums mt-1">
                  {totalStars.toLocaleString("en-US")}
                </p>
              </div>
              <div className="p-4">
                <div className="flex items-center gap-1.5 text-xs text-fg-muted">
                  <Octicon name="repoForked" className="h-3.5 w-3.5 text-fg-subtle" />
                  <span>Total Forks</span>
                </div>
                <p className="text-xl font-bold text-fg tabular-nums mt-1">
                  {totalForks.toLocaleString("en-US")}
                </p>
              </div>
            </section>

            {/* Tabbed Content */}
            <section>
              <div className="flex items-center gap-1 border-b border-border-muted overflow-x-auto overflow-y-hidden">
                {[
                  {
                    id: "projects" as const,
                    label: "Projects",
                    count: team.teamProjects.length,
                  },
                  {
                    id: "members" as const,
                    label: "Members",
                    count: team.teamMembers.length,
                  },
                  {
                    id: "activity" as const,
                    label: "Activity",
                    count: team.activities.length,
                  },
                  {
                    id: "about" as const,
                    label: "About",
                  },
                  {
                    id: "classification" as const,
                    label: "Classification",
                  },
                ].map((tab) => (
                  <button
                    key={tab.id}
                    type="button"
                    onClick={() => setActiveTab(tab.id)}
                    className={cn(
                      "px-4 py-3 text-sm font-medium whitespace-nowrap shrink-0 transition-colors cursor-pointer border-b-2 flex items-center gap-2",
                      activeTab === tab.id
                        ? "text-accent border-accent"
                        : "text-fg-muted border-transparent hover:text-fg hover:border-border"
                    )}
                  >
                    <span>{tab.label}</span>
                    {typeof tab.count === "number" && (
                      <span className="text-xs tabular-nums text-fg-subtle">
                        {tab.count}
                      </span>
                    )}
                  </button>
                ))}
              </div>

              <div className="pt-5">
                {activeTab === "projects" && (
                  <div className="space-y-4">
                    {/* Projects Toolbar */}
                    <div className="bg-panel rounded-none border border-border-muted p-3.5 flex flex-col sm:flex-row sm:items-center justify-between gap-3">
                      <SearchInput
                        placeholder="Filter repositories..."
                        value={projectQuery}
                        onChange={setProjectQuery}
                        className="sm:max-w-xs"
                      />

                      <FilterPills
                        options={availableLanguages}
                        value={selectedLanguage}
                        onChange={setSelectedLanguage}
                      />
                    </div>

                    {filteredProjects.length === 0 ? (
                      <div className="bg-panel rounded-none border border-border-muted p-8 text-center">
                        <Octicon name="repo" className="h-8 w-8 text-fg-subtle mx-auto mb-2" />
                        <p className="text-sm font-medium text-fg">
                          No matching repositories
                        </p>
                        <p className="text-xs text-fg-muted mt-1">
                          Try clearing the search query or selecting a different language filter.
                        </p>
                        <Button
                          type="button"
                          variant="secondary"
                          size="sm"
                          className="mt-4"
                          onClick={() => {
                            setProjectQuery("");
                            setSelectedLanguage("All");
                          }}
                        >
                          Reset filters
                        </Button>
                      </div>
                    ) : (
                      <div className="grid gap-4 md:grid-cols-2">
                        {filteredProjects.map((project) => (
                          <Link
                            key={project.id}
                            href={`/projects/${project.id}`}
                            className="group bg-panel rounded-none border border-border-muted hover:border-accent/50 transition-colors overflow-hidden flex flex-col"
                          >
                            <div className="relative h-28 overflow-hidden border-b border-border-muted bg-gradient-to-br from-accent-emphasis/15 via-canvas-inset to-panel">
                              {project.coverImage && (
                                <img
                                  src={project.coverImage}
                                  alt={project.name}
                                  referrerPolicy="no-referrer"
                                  className="h-full w-full object-cover opacity-85 group-hover:opacity-100 transition-opacity"
                                />
                              )}
                              <div className="absolute inset-0 bg-gradient-to-t from-panel/80 to-transparent" />
                            </div>

                            <div className="p-4 flex-1 flex flex-col justify-between gap-3">
                              <div>
                                <div className="flex items-center gap-2">
                                  <Octicon
                                    name="repo"
                                    className="h-4 w-4 text-fg-muted shrink-0"
                                  />
                                  <h3 className="text-sm font-semibold text-fg group-hover:text-accent transition-colors truncate">
                                    {project.name}
                                  </h3>
                                </div>
                                <p className="text-xs text-fg-muted mt-1.5 line-clamp-2 leading-relaxed">
                                  {project.description}
                                </p>
                              </div>

                              <div className="flex flex-wrap items-center justify-between gap-3 pt-3 border-t border-border-muted text-xs text-fg-muted">
                                <span className="inline-flex items-center gap-1.5 font-medium text-fg">
                                  <span
                                    className="h-2.5 w-2.5 rounded-full shrink-0"
                                    style={{ backgroundColor: project.languageColor }}
                                  />
                                  {project.language}
                                </span>

                                <div className="flex items-center gap-3 tabular-nums">
                                  <span className="inline-flex items-center gap-1">
                                    <Octicon name="star" className="h-3.5 w-3.5" />
                                    {project.stars.toLocaleString("en-US")}
                                  </span>
                                  <span className="inline-flex items-center gap-1">
                                    <Octicon name="repoForked" className="h-3.5 w-3.5" />
                                    {project.forks.toLocaleString("en-US")}
                                  </span>
                                  <span className="inline-flex items-center gap-1">
                                    <Octicon name="issueOpened" className="h-3.5 w-3.5" />
                                    {project.issues}
                                  </span>
                                  <span className="inline-flex items-center gap-1">
                                    <Octicon name="gitPullRequest" className="h-3.5 w-3.5" />
                                    {project.pullRequests}
                                  </span>
                                </div>
                              </div>
                            </div>
                          </Link>
                        ))}
                      </div>
                    )}
                  </div>
                )}

                {activeTab === "members" && (
                  <div className="space-y-4">
                    {/* Members Toolbar */}
                    <div className="bg-panel rounded-none border border-border-muted p-3.5 flex flex-col sm:flex-row sm:items-center justify-between gap-3">
                      <SearchInput
                        placeholder="Search team members..."
                        value={memberQuery}
                        onChange={setMemberQuery}
                        className="sm:max-w-xs"
                      />

                      <FilterPills<RoleFilter>
                        options={["All", "Lead", "Core Member", "Member"]}
                        value={roleFilter}
                        onChange={setRoleFilter}
                      />
                    </div>

                    {filteredMembers.length === 0 ? (
                      <div className="bg-panel rounded-none border border-border-muted p-8 text-center">
                        <Octicon name="people" className="h-8 w-8 text-fg-subtle mx-auto mb-2" />
                        <p className="text-sm font-medium text-fg">
                          No members match your filter
                        </p>
                        <p className="text-xs text-fg-muted mt-1">
                          Adjust the search or role filter to see more contributors.
                        </p>
                      </div>
                    ) : (
                      <div className="bg-panel rounded-none border border-border-muted divide-y divide-border-muted">
                        {filteredMembers.map((member) => (
                          <div
                            key={member.id}
                            className="flex flex-wrap sm:flex-nowrap items-center gap-4 p-4 hover:bg-panel-hover/40 transition-colors"
                          >
                            <div className="h-11 w-11 shrink-0 rounded-full overflow-hidden border border-border-muted bg-canvas-inset flex items-center justify-center">
                              {member.avatar ? (
                                <img
                                  src={member.avatar}
                                  alt={member.name}
                                  referrerPolicy="no-referrer"
                                  className="h-full w-full object-cover"
                                />
                              ) : (
                                <span className="text-sm font-bold text-fg">
                                  {member.name.charAt(0).toUpperCase()}
                                </span>
                              )}
                            </div>

                            <div className="flex-1 min-w-0">
                              <div className="flex flex-wrap items-center gap-x-2 gap-y-0.5">
                                <Link
                                  href={`/profile?developer=${member.username}&from=${encodeURIComponent(teamBackPath)}`}
                                  className="text-sm font-semibold text-fg hover:text-accent transition-colors truncate"
                                >
                                  {member.name}
                                </Link>
                                <span
                                  className={cn(
                                    "text-xs font-medium",
                                    member.role === "Lead"
                                      ? "text-accent"
                                      : member.role === "Core Member"
                                      ? "text-success-fg"
                                      : "text-fg-muted"
                                  )}
                                >
                                  · {member.role}
                                </span>
                              </div>
                              <p className="text-xs text-fg-muted mt-0.5">
                                @{member.username} · Joined {member.joinedAt}
                              </p>
                            </div>

                            <Link
                              href={`/profile?developer=${member.username}&from=${encodeURIComponent(teamBackPath)}`}
                              className="inline-flex items-center justify-center h-8 px-3 text-xs font-medium rounded-none border border-border-muted bg-canvas-inset text-fg hover:bg-panel-hover transition-colors whitespace-nowrap shrink-0"
                            >
                              View Profile
                            </Link>
                          </div>
                        ))}
                      </div>
                    )}
                  </div>
                )}

                {activeTab === "activity" && (
                  <div className="bg-panel rounded-none border border-border-muted divide-y divide-border-muted">
                    {team.activities.length === 0 ? (
                      <div className="p-8 text-center">
                        <Octicon name="gitCommit" className="h-8 w-8 text-fg-subtle mx-auto mb-2" />
                        <p className="text-sm font-medium text-fg">No recent activity</p>
                        <p className="text-xs text-fg-muted mt-1">
                          New releases, pull requests, and member joins will show up here.
                        </p>
                      </div>
                    ) : (
                      team.activities.map((activity) => (
                        <div key={activity.id} className="flex items-start gap-3.5 p-4">
                          <div className="h-8 w-8 shrink-0 rounded-none bg-canvas-inset border border-border-muted flex items-center justify-center mt-0.5">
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

                          <div className="flex-1 min-w-0">
                            <p className="text-sm text-fg leading-snug">
                              <Link
                                href={`/profile?developer=${activity.user}&from=${encodeURIComponent(teamBackPath)}`}
                                className="font-semibold hover:text-accent transition-colors"
                              >
                                @{activity.user}
                              </Link>{" "}
                              <span className="text-fg-muted">{activity.action}</span>{" "}
                              <span className="font-semibold text-fg">{activity.target}</span>
                            </p>
                            <p className="text-xs text-fg-subtle mt-1">{activity.timestamp}</p>
                          </div>
                        </div>
                      ))
                    )}
                  </div>
                )}

                {activeTab === "about" && (
                  <div className="space-y-4">
                    <div className="bg-panel rounded-none border border-border-muted p-5">
                      <h2 className="text-base font-semibold text-fg mb-2">Mission</h2>
                      <p className="text-sm text-fg-muted leading-relaxed">{team.mission}</p>
                    </div>

                    <div className="bg-panel rounded-none border border-border-muted p-5">
                      <h2 className="text-base font-semibold text-fg mb-3">Focus Topics</h2>
                      <div className="flex flex-wrap gap-2">
                        {team.topics.map((topic) => (
                          <span
                            key={topic}
                            className="inline-flex items-center gap-1.5 rounded-none bg-canvas-inset border border-border-muted px-2.5 py-1 text-xs font-medium text-fg-muted"
                          >
                            <Octicon name="tag" className="h-3 w-3 text-fg-subtle" />
                            {topic}
                          </span>
                        ))}
                      </div>
                    </div>

                    <div className="bg-panel rounded-none border border-border-muted p-5">
                      <h2 className="text-base font-semibold text-fg mb-2">
                        Collaboration Guidelines
                      </h2>
                      <p className="text-sm text-fg-muted leading-relaxed">
                        Contributors collaborate via typed pull requests, RFC discussions, and
                        shared release checklists across all repositories maintained by {team.name}.
                      </p>
                    </div>
                  </div>
                )}

                {activeTab === "classification" && (() => {
                  const devXp = Math.round(team.xp * 0.4);
                  const reviewXp = Math.round(team.xp * 0.25);
                  const communityXp = Math.round(team.xp * 0.2);
                  const growthXp = Math.max(0, team.xp - devXp - reviewXp - communityXp);
                  const breakdown = [
                    {
                      label: "Projects & Releases",
                      description: `${team.projects.toLocaleString("en-US")} repositories shipped`,
                      xp: devXp,
                      percent: 40,
                    },
                    {
                      label: "Pull Requests & Reviews",
                      description: `${team.teamProjects.reduce((sum, p) => sum + p.pullRequests, 0).toLocaleString("en-US")} active pull requests`,
                      xp: reviewXp,
                      percent: 25,
                    },
                    {
                      label: "Community Impact",
                      description: `${totalStars.toLocaleString("en-US")} stars · ${totalForks.toLocaleString("en-US")} forks`,
                      xp: communityXp,
                      percent: 20,
                    },
                    {
                      label: "Member Collaboration",
                      description: `${displayedMembersCount.toLocaleString("en-US")} team members`,
                      xp: growthXp,
                      percent: 15,
                    },
                  ];

                  return (
                    <div className="space-y-4">
                      <div className="bg-panel rounded-none border border-border-muted p-6 space-y-5">
                        <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4 border-b border-border-muted pb-4">
                          <div>
                            <h2 className="text-base font-semibold text-fg">
                              Team Classification &amp; XP Progression
                            </h2>
                            <p className="text-xs text-fg-muted mt-0.5">
                              Track seniority tiers, collective development XP, and progress milestones across the platform.
                            </p>
                          </div>
                          <div className="inline-flex items-center gap-2 px-3 py-1.5 rounded-none bg-canvas-inset border border-border-muted self-start sm:self-auto shrink-0">
                            <span className="text-xs text-fg-muted">Current Rank:</span>
                            <Badge
                              tone={TEAM_LEVEL_TONES[levelInfo.level]}
                              className="text-xs font-bold"
                            >
                              {levelInfo.level}
                            </Badge>
                          </div>
                        </div>

                        <div className="rounded-none border border-border-muted bg-canvas-inset/60 p-4 space-y-3">
                          <div className="flex flex-wrap items-center justify-between gap-2 text-xs">
                            <span className="font-semibold text-fg">
                              {levelInfo.nextLevel
                                ? `Progress to ${levelInfo.nextLevel}`
                                : "Senior Tier"}
                            </span>
                            <span className="font-mono font-semibold text-accent tabular-nums">
                              XP: {team.xp.toLocaleString("en-US")} ·{" "}
                              {levelInfo.currentInTier.toLocaleString("en-US")} /{" "}
                              {levelInfo.neededForTier.toLocaleString("en-US")}
                            </span>
                          </div>
                          <div className="h-3 w-full overflow-hidden rounded-none border border-border-muted bg-panel p-0.5">
                            <div
                              className="h-full rounded-none bg-success-fg transition-all duration-500 shadow-sm"
                              style={{ width: `${levelInfo.percentage}%` }}
                            />
                          </div>
                          <div className="flex flex-wrap items-center justify-between gap-2 text-xs text-fg-muted">
                            <span className="tabular-nums">
                              {levelInfo.currentInTier.toLocaleString("en-US")} XP in current tier
                            </span>
                            <span className="tabular-nums">
                              {levelInfo.nextLevel
                                ? `${levelInfo.xpToNext.toLocaleString("en-US")} XP remaining`
                                : "Senior tier"}
                            </span>
                          </div>
                        </div>

                        <div className="space-y-3">
                          <h3 className="text-xs font-semibold uppercase tracking-wider text-fg-muted">
                            Development XP Breakdown
                          </h3>
                          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                            {breakdown.map((item) => (
                              <div
                                key={item.label}
                                className="rounded-none border border-border-muted bg-canvas-inset/40 p-3.5 space-y-2"
                              >
                                <div className="flex items-center justify-between gap-2">
                                  <span className="text-xs font-semibold text-fg">
                                    {item.label}
                                  </span>
                                  <span className="font-mono text-xs font-semibold text-fg tabular-nums shrink-0">
                                    {item.xp.toLocaleString("en-US")} XP
                                  </span>
                                </div>
                                <div className="h-1.5 w-full rounded-none bg-border/50 overflow-hidden">
                                  <div
                                    className="h-full rounded-none bg-accent transition-all duration-500"
                                    style={{ width: `${item.percent}%` }}
                                  />
                                </div>
                                <div className="flex items-center justify-between gap-2 text-[11px] text-fg-muted tabular-nums">
                                  <span className="truncate">{item.description}</span>
                                  <span className="font-mono shrink-0">{item.percent}%</span>
                                </div>
                              </div>
                            ))}
                          </div>
                        </div>

                        <div className="space-y-3">
                          <h3 className="text-xs font-semibold uppercase tracking-wider text-fg-muted">
                            Rank Tier Requirements
                          </h3>
                          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                            {TEAM_LEVEL_ORDER.map((tier) => {
                              const threshold = TEAM_LEVEL_THRESHOLDS[tier];
                              const isCurrent = tier === levelInfo.level;
                              const isUnlocked = team.xp >= threshold;

                              return (
                                <div
                                  key={tier}
                                  className={cn(
                                    "rounded-none border p-4 flex flex-col gap-2 transition-colors",
                                    isCurrent
                                      ? "border-accent bg-accent-subtle/30"
                                      : isUnlocked
                                      ? "border-border-muted bg-panel-hover/40"
                                      : "border-border-muted/50 bg-panel opacity-70"
                                  )}
                                >
                                  <div className="flex items-center justify-between">
                                    <span className="text-sm font-semibold text-fg flex items-center gap-2">
                                      {tier}
                                      {isCurrent && (
                                        <span className="rounded-none bg-accent text-white text-[10px] font-bold px-1.5 py-0.2 uppercase">
                                          Current
                                        </span>
                                      )}
                                    </span>
                                    <span className="font-mono text-xs font-semibold text-accent tabular-nums">
                                      {threshold.toLocaleString("en-US")} XP+
                                    </span>
                                  </div>
                                  <p className="text-xs text-fg-muted leading-relaxed">
                                    {tier === "Nova" &&
                                      "Starting tier for newly created teams collaborating on their first repositories."}
                                    {tier === "Junior" &&
                                      "Unlocked at 5,000 XP. Growing teams delivering active projects and pull requests."}
                                    {tier === "Pleno" &&
                                      "Unlocked at 20,000 XP. Established groups maintaining multi-project workflows and reviews."}
                                    {tier === "Senior" &&
                                      "Unlocked at 50,000+ XP. Leading teams driving core architecture and high-impact releases."}
                                  </p>
                                </div>
                              );
                            })}
                          </div>
                        </div>
                      </div>
                    </div>
                  );
                })()}
              </div>
            </section>
          </div>

          {/* Right Sidebar */}
          <aside className="space-y-4">
            {/* Team XP & Seniority */}
            <div className="bg-panel rounded-none border border-border-muted p-4 space-y-4">
              <div className="flex items-center justify-between gap-2">
                <h2 className="text-sm font-semibold text-fg">Seniority & XP</h2>
                <Badge
                  tone={TEAM_LEVEL_TONES[levelInfo.level]}
                  className="text-[11px] shrink-0"
                >
                  {levelInfo.level}
                </Badge>
              </div>

              <div className="space-y-2">
                <div className="flex flex-wrap items-baseline justify-between gap-2 tabular-nums">
                  <span className="text-xl font-bold text-fg">
                    {team.xp.toLocaleString("en-US")}{" "}
                    <span className="text-xs font-medium text-fg-muted">XP</span>
                  </span>
                  <span className="font-mono text-[11px] text-fg-muted">
                    {levelInfo.currentInTier.toLocaleString("en-US")} /{" "}
                    {levelInfo.neededForTier.toLocaleString("en-US")}
                  </span>
                </div>
                <div className="h-2 w-full rounded-none bg-canvas-inset border border-border-muted overflow-hidden">
                  <div
                    className="h-full rounded-none bg-success-fg transition-all duration-500"
                    style={{ width: `${levelInfo.percentage}%` }}
                  />
                </div>
                <p className="text-[11px] text-fg-muted tabular-nums">
                  {levelInfo.nextLevel
                    ? `${levelInfo.xpToNext.toLocaleString("en-US")} XP to ${levelInfo.nextLevel}`
                    : "Senior tier"}
                </p>
              </div>

              <div className="grid grid-cols-2 gap-1.5 pt-1">
                {TEAM_LEVEL_ORDER.map((tier) => {
                  const isCurrent = tier === levelInfo.level;
                  const isReached = team.xp >= TEAM_LEVEL_THRESHOLDS[tier];
                  return (
                    <div
                      key={tier}
                      className={cn(
                        "flex items-center justify-between gap-2 rounded-none border px-2.5 py-1.5 text-[11px]",
                        isCurrent
                          ? "border-accent/60 bg-accent/10 text-fg font-semibold"
                          : isReached
                            ? "border-border-muted bg-canvas-inset text-fg-muted"
                            : "border-border-muted bg-transparent text-fg-subtle"
                      )}
                    >
                      <span>{tier}</span>
                      <span className="font-mono text-[10px] tabular-nums">
                        {TEAM_LEVEL_THRESHOLDS[tier] === 0
                          ? "0"
                          : `${TEAM_LEVEL_THRESHOLDS[tier] / 1000}k`}
                      </span>
                    </div>
                  );
                })}
              </div>
            </div>

            {/* Organization Details */}
            <div className="bg-panel rounded-none border border-border-muted p-4 space-y-3">
              <h2 className="text-sm font-semibold text-fg">Team details</h2>

              <div className="p-2.5 rounded-none border border-border-muted bg-canvas-inset">
                <p className="text-[11px] uppercase tracking-wider text-fg-subtle mb-0.5">
                  Team URL
                </p>
                <p className="text-xs text-fg-muted truncate">
                  gitflow.dev/teams/{team.slug}
                </p>
              </div>

              <dl className="space-y-2.5 text-xs">
                <div className="flex items-center justify-between gap-2">
                  <dt className="text-fg-muted">Seniority</dt>
                  <dd className="text-fg font-medium text-right">{levelInfo.level}</dd>
                </div>
                <div className="flex items-center justify-between gap-2">
                  <dt className="text-fg-muted">Team XP</dt>
                  <dd className="text-fg font-medium font-mono tabular-nums text-right">
                    {team.xp.toLocaleString("en-US")} XP
                  </dd>
                </div>
                <div className="flex items-center justify-between gap-2">
                  <dt className="text-fg-muted">Location</dt>
                  <dd className="text-fg font-medium text-right">{team.location}</dd>
                </div>
                <div className="flex items-center justify-between gap-2">
                  <dt className="text-fg-muted">Founded</dt>
                  <dd className="text-fg font-medium text-right">{team.createdAt}</dd>
                </div>
                {team.website && (
                  <div className="flex items-center justify-between gap-2">
                    <dt className="text-fg-muted">Website</dt>
                    <dd className="text-right truncate max-w-[180px]">
                      <a
                        href={team.website}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="text-accent hover:underline"
                      >
                        {team.website.replace(/^https?:\/\//, "")}
                      </a>
                    </dd>
                  </div>
                )}
              </dl>
            </div>

            {/* Leads & Maintainers */}
            <div className="bg-panel rounded-none border border-border-muted p-4">
              <div className="flex items-center justify-between mb-3">
                <h2 className="text-sm font-semibold text-fg">Leads & Maintainers</h2>
                <button
                  type="button"
                  onClick={() => setActiveTab("members")}
                  className="text-xs text-accent hover:underline cursor-pointer"
                >
                  View all
                </button>
              </div>

              <div className="space-y-3">
                {leadsAndMaintainers.map((member) => (
                  <Link
                    key={member.id}
                    href={`/profile?developer=${member.username}&from=${encodeURIComponent(teamBackPath)}`}
                    className="flex items-center gap-3 group"
                  >
                    <img
                      src={member.avatar}
                      alt={member.name}
                      referrerPolicy="no-referrer"
                      className="h-10 w-10 rounded-full border border-border-muted object-cover shrink-0 bg-canvas-inset"
                    />
                    <div className="flex-1 min-w-0">
                      <p className="text-sm font-medium text-fg group-hover:text-accent transition-colors truncate">
                        {member.name}
                      </p>
                      <p className="text-xs text-fg-muted truncate">
                        @{member.username} · {member.role}
                      </p>
                    </div>
                  </Link>
                ))}
              </div>
            </div>

            {/* Other Teams */}
            <div className="bg-panel rounded-none border border-border-muted p-4">
              <div className="flex items-center justify-between mb-3">
                <h2 className="text-sm font-semibold text-fg">More teams</h2>
                <Link href="/teams" className="text-xs text-accent hover:underline">
                  Explore
                </Link>
              </div>

              <div className="space-y-3">
                {relatedTeams.map((other) => (
                  <Link
                    key={other.id}
                    href={`/teams/${other.id}`}
                    className="flex items-center gap-3 group"
                  >
                    <img
                      src={other.avatar}
                      alt={other.name}
                      referrerPolicy="no-referrer"
                      className="h-10 w-10 rounded-none border border-border-muted object-cover shrink-0 bg-canvas-inset"
                    />
                    <div className="flex-1 min-w-0">
                      <p className="text-sm font-medium text-fg group-hover:text-accent transition-colors truncate">
                        {other.name}
                      </p>
                      <p className="text-xs text-fg-muted tabular-nums truncate">
                        {other.members.toLocaleString("en-US")} members ·{" "}
                        {other.projects.toLocaleString("en-US")} projects
                      </p>
                    </div>
                  </Link>
                ))}
              </div>
            </div>
          </aside>
        </div>
      </div>
    </div>
  );
}

export default function TeamProfilePage() {
  const params = useParams<{ id: string }>();
  const team = findTeamById(params?.id);
  const teamBackPath = params?.id ? `/teams/${params.id}` : `/teams/${team.id}`;

  return <TeamProfileContent key={team.id} team={team} teamBackPath={teamBackPath} />;
}
