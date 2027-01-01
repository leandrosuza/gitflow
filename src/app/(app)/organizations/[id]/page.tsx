"use client";

import { useEffect, useMemo, useState } from "react";
import { useParams } from "next/navigation";
import Link from "next/link";
import { Octicon } from "@/components/ui/octicon";
import { Button, ButtonLink } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Card } from "@/components/ui/card";
import { BackButton } from "@/components/ui/back-button";
import { toast } from "@/components/ui/toaster";
import {
  buildStarterTeamTasks,
  TASK_FILTER_TO_STATUS,
  TeamTasksTab,
  type TaskStatusFilter,
} from "@/components/teams/team-tasks-tab";
import { TeamProjectsTab } from "@/components/teams/team-projects-tab";
import {
  TeamMembersTab,
  type MemberRoleFilter,
} from "@/components/teams/team-members-tab";
import {
  CreateTeamTaskModal,
  type TeamTaskFormState,
} from "@/components/teams/create-team-task-modal";
import { TeamSidebar } from "@/components/teams/team-sidebar";
import { cn, safeExternalUrl } from "@/lib/utils";
import { useTimedFlag } from "@/lib/use-timed-flag";
import { TEAMS_DATA, type TeamDetail } from "@/lib/teams";
import {
  CURRENT_USER,
  prependStoredTask,
  updateStoredTask,
  useTasksStore,
  type TaskDetail,
} from "@/lib/tasks";
import { getTeamLevelProgress, TEAM_LEVEL_TONES } from "@/lib/levels";

type OrganizationTab = "projects" | "members" | "tasks" | "activity" | "about";

interface ExtendedOrganization extends TeamDetail {
  githubSynced?: boolean;
  githubUrl?: string | null;
  isGithubAdmin?: boolean;
}

const UUID_RE =
  /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i;

function OrganizationProfileContent({
  initialOrganization,
  allOrganizations,
  organizationBackPath,
}: {
  initialOrganization: ExtendedOrganization;
  allOrganizations: TeamDetail[];
  organizationBackPath: string;
}) {
  const [organization, setOrganization] =
    useState<ExtendedOrganization>(initialOrganization);
  const [isLoading, setIsLoading] = useState(false);
  const [activeTab, setActiveTab] = useState<OrganizationTab>("projects");
  const [copiedShare, triggerCopiedShare] = useTimedFlag(2000);
  const [syncingGithub, setSyncingGithub] = useState(false);

  const [projectQuery, setProjectQuery] = useState("");
  const [selectedLanguage, setSelectedLanguage] = useState<string>("All");

  const [memberQuery, setMemberQuery] = useState("");
  const [roleFilter, setRoleFilter] = useState<MemberRoleFilter>("All");

  const storeTasks = useTasksStore();
  const [starterOverrides, setStarterOverrides] = useState<
    Record<string, Partial<TaskDetail>>
  >({});
  const [taskQuery, setTaskQuery] = useState("");
  const [taskStatusFilter, setTaskStatusFilter] =
    useState<TaskStatusFilter>("All");
  const [showCreateTaskModal, setShowCreateTaskModal] = useState(false);
  const [newTask, setNewTask] = useState<TeamTaskFormState>({
    title: "",
    description: "",
    projectId: organization.teamProjects[0]?.id ?? "",
    priority: "medium",
    estimate: "4h",
    tags: "",
  });

  const isDbBacked = UUID_RE.test(organization.id);
  const isMember = organization.isMember;
  const isOrganizationAdmin = isMember && Boolean(organization.isAdmin);
  const isGithubAdmin = Boolean(organization.isGithubAdmin);
  const levelInfo = getTeamLevelProgress(organization.xp);
  const safeWebsite = safeExternalUrl(organization.website);
  const safeGithubUrl = safeExternalUrl(organization.githubUrl ?? undefined);

  useEffect(() => {
    if (!showCreateTaskModal) return;

    const prevOverflow = document.body.style.overflow;
    document.body.style.overflow = "hidden";
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === "Escape") setShowCreateTaskModal(false);
    };

    window.addEventListener("keydown", onKeyDown);

    return () => {
      document.body.style.overflow = prevOverflow;
      window.removeEventListener("keydown", onKeyDown);
    };
  }, [showCreateTaskModal]);

  const storedTaskIds = useMemo(
    () => new Set(storeTasks.map((t) => t.id)),
    [storeTasks],
  );

  const organizationTasks = useMemo(() => {
    const projectIds = new Set(organization.teamProjects.map((p) => p.id));
    const repoNames = new Set(organization.teamProjects.map((p) => p.name));

    const matchedFromStore = storeTasks.filter(
      (task) =>
        projectIds.has(task.projectId) || repoNames.has(task.repository),
    );

    const starter = buildStarterTeamTasks(organization)
      .filter((task) => !storedTaskIds.has(task.id))
      .map((task) => ({
        ...task,
        ...(starterOverrides[task.id] ?? {}),
      }));

    if (matchedFromStore.length >= 3) return matchedFromStore;
    const needed = 3 - matchedFromStore.length;
    return [...matchedFromStore, ...starter.slice(0, needed)];
  }, [starterOverrides, storeTasks, storedTaskIds, organization]);

  const filteredTasks = useMemo(() => {
    const q = taskQuery.trim().toLowerCase();

    return organizationTasks.filter((task) => {
      const matchesStatus =
        taskStatusFilter === "All" ||
        task.status === TASK_FILTER_TO_STATUS[taskStatusFilter];
      const matchesQuery =
        !q ||
        task.title.toLowerCase().includes(q) ||
        task.description.toLowerCase().includes(q) ||
        task.repository.toLowerCase().includes(q) ||
        task.tags.some((tag) => tag.toLowerCase().includes(q));
      return matchesStatus && matchesQuery;
    });
  }, [taskQuery, taskStatusFilter, organizationTasks]);

  const totalStars = useMemo(
    () =>
      organization.teamProjects.reduce(
        (sum, project) => sum + project.stars,
        0,
      ),
    [organization.teamProjects],
  );

  const totalForks = useMemo(
    () =>
      organization.teamProjects.reduce(
        (sum, project) => sum + project.forks,
        0,
      ),
    [organization.teamProjects],
  );

  const availableLanguages = useMemo(() => {
    const unique = Array.from(
      new Set(organization.teamProjects.map((p) => p.language)),
    );
    return ["All", ...unique];
  }, [organization.teamProjects]);

  const filteredProjects = useMemo(() => {
    const q = projectQuery.trim().toLowerCase();

    return organization.teamProjects.filter((project) => {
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

    return organization.teamMembers.filter((member) => {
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
      organization.teamMembers.filter(
        (member) => member.role === "Lead" || member.role === "Core Member",
      ),
    [organization.teamMembers],
  );

  const relatedOrganizations = useMemo(
    () =>
      allOrganizations
        .filter((other) => other.id !== organization.id)
        .slice(0, 3),
    [allOrganizations, organization.id],
  );

  const handleToggleMembership = async () => {
    const nextIsMember = !isMember;

    if (isDbBacked) {
      setIsLoading(true);
      try {
        const res = await fetch(
          `/api/organizations/${encodeURIComponent(organization.id)}`,
          {
            method: "POST",
            headers: { "Content-Type": "application/json" },
            body: JSON.stringify({ action: nextIsMember ? "join" : "leave" }),
          },
        );
        if (!res.ok) {
          toast("Failed to update membership.");
          setIsLoading(false);
          return;
        }
        const data = (await res.json()) as {
          isMember: boolean;
          membersCount: number;
        };
        setOrganization((prev) => ({
          ...prev,
          isMember: data.isMember,
          members: data.membersCount,
        }));
        // Refresh organization data to get updated members
        const refreshed = await fetch(
          `/api/organizations/${encodeURIComponent(organization.slug)}`,
          { cache: "no-store" },
        );
        if (refreshed.ok) {
          const payload = (await refreshed.json()) as {
            organization?: ExtendedOrganization;
          };
          if (payload.organization) {
            setOrganization(payload.organization);
          }
        }
        if (!data.isMember && activeTab === "tasks") {
          setActiveTab("projects");
        }
        toast(
          data.isMember
            ? `Joined ${organization.name}.`
            : `Left ${organization.name}.`,
        );
        return;
      } catch {
        toast("Failed to update membership.");
        return;
      } finally {
        setIsLoading(false);
      }
    }

    setOrganization((prev) => ({
      ...prev,
      isMember: nextIsMember,
      members: nextIsMember
        ? prev.members + 1
        : Math.max(0, prev.members - 1),
    }));
    if (!nextIsMember && activeTab === "tasks") {
      setActiveTab("projects");
    }
    toast(
      nextIsMember
        ? `Joined ${organization.name}.`
        : `Left ${organization.name}.`,
    );
  };

  // Auto-refresh on mount to ensure admin/owner role is correct
  useEffect(() => {
    if (isDbBacked && isGithubAdmin) {
      const refreshOrg = async () => {
        try {
          const refreshed = await fetch(
            `/api/organizations/${encodeURIComponent(organization.slug)}`,
            { cache: "no-store" },
          );
          if (refreshed.ok) {
            const payload = (await refreshed.json()) as {
              organization?: ExtendedOrganization;
            };
            if (payload.organization) {
              setOrganization(payload.organization);
            }
          }
        } catch {
          // Silently fail
        }
      };
      refreshOrg();
    }
  }, [isDbBacked, isGithubAdmin, organization.slug]);

  const handleSyncFromGitHub = async () => {
    if (!isDbBacked) return;
    setSyncingGithub(true);
    try {
      const response = await fetch(
        `/api/organizations/${encodeURIComponent(organization.id)}`,
        {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({ action: "sync_github" }),
        },
      );
      if (!response.ok) {
        const err = (await response.json().catch(() => null)) as {
          error?: string;
        } | null;
        toast(err?.error || "Organization could not be synced from GitHub.");
        return;
      }

      const refreshed = await fetch(
        `/api/organizations/${encodeURIComponent(organization.slug)}`,
        { cache: "no-store" },
      );
      if (refreshed.ok) {
        const payload = (await refreshed.json()) as {
          organization?: ExtendedOrganization;
        };
        if (payload.organization) {
          setOrganization(payload.organization);
        }
      }
      toast("Synchronized with GitHub.");
    } finally {
      setSyncingGithub(false);
    }
  };

  const handleCreateTask = (e: React.FormEvent) => {
    e.preventDefault();
    if (!isOrganizationAdmin) return;

    const title = newTask.title.trim();
    const description = newTask.description.trim();
    if (!title || !description) return;

    const selectedProject =
      organization.teamProjects.find((p) => p.id === newTask.projectId) ??
      organization.teamProjects[0];

    const today = new Date().toISOString().split("T")[0];
    const created: TaskDetail = {
      id: `${organization.id}-${Date.now()}`,
      title,
      summary: description,
      description,
      status: "available",
      priority: newTask.priority,
      assignee: null,
      createdAt: today,
      dueDate: today,
      estimate: newTask.estimate.trim() || "4h",
      repository: selectedProject?.name ?? organization.slug,
      projectId: selectedProject?.id ?? organization.id,
      tags: newTask.tags
        .split(",")
        .map((tag) => tag.trim())
        .filter(Boolean),
      createdBy: {
        name: CURRENT_USER.name,
        username: CURRENT_USER.username,
        avatar: CURRENT_USER.avatar,
      },
      subtasks: [],
      comments: [],
      activities: [
        {
          id: `act-${Date.now()}`,
          type: "created",
          user: CURRENT_USER.username,
          detail: `published for ${selectedProject?.name ?? organization.name}`,
          timestamp: "Just now",
        },
      ],
      requests: [],
    };

    prependStoredTask(created);
    setNewTask({
      title: "",
      description: "",
      projectId: organization.teamProjects[0]?.id ?? "",
      priority: "medium",
      estimate: "4h",
      tags: "",
    });
    setShowCreateTaskModal(false);
    toast("Task published for the organization.");
  };

  const updateOrganizationTaskStatus = (
    taskId: string,
    patch: Partial<TaskDetail>,
    successMessage: string,
  ) => {
    if (storedTaskIds.has(taskId)) {
      updateStoredTask(taskId, (task) => ({ ...task, ...patch }));
    } else {
      setStarterOverrides((prev) => ({
        ...prev,
        [taskId]: { ...(prev[taskId] ?? {}), ...patch },
      }));
    }
    toast(successMessage);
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
      count: organization.teamProjects.length,
    },
    ...(isMember
      ? [
          {
            id: "tasks" as const,
            label: "Tasks",
            count: organizationTasks.length,
          },
        ]
      : []),
    {
      id: "members",
      label: "Members",
      count: organization.teamMembers.length,
    },
    {
      id: "activity",
      label: "Activity",
      count: organization.activities.length,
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
                      {organization.githubSynced && (
                        <Badge tone="accent" className="shrink-0 text-[11px]">
                          GitHub Synced
                        </Badge>
                      )}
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
                  {!organization.isAdmin && !isGithubAdmin && (
                    <Button
                      type="button"
                      variant={isMember ? "secondary" : "primary"}
                      onClick={() => void handleToggleMembership()}
                      className="h-9 shrink-0 whitespace-nowrap rounded-none px-4 text-sm font-medium"
                    >
                      <Octicon
                        name={isMember ? "x" : "plus"}
                        className="mr-1.5 h-4 w-4"
                      />
                      {isMember ? "Leave Organization" : "Join Organization"}
                    </Button>
                  )}

                  {safeGithubUrl && (
                    <a
                      href={safeGithubUrl}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="inline-flex h-9 shrink-0 items-center justify-center whitespace-nowrap rounded-none border border-border-muted bg-canvas-inset px-4 text-sm font-medium text-fg transition-colors hover:bg-panel-hover"
                    >
                      <Octicon
                        name="markGithub"
                        className="mr-1.5 h-4 w-4 text-fg-muted"
                      />
                      GitHub
                    </a>
                  )}

                  {isDbBacked && (
                    <Button
                      type="button"
                      variant="secondary"
                      onClick={() => void handleSyncFromGitHub()}
                      disabled={syncingGithub}
                      className="h-9 shrink-0 whitespace-nowrap rounded-none px-4 text-sm font-medium"
                    >
                      <Octicon name="sync" className="mr-1.5 h-4 w-4" />
                      {syncingGithub ? "Syncing..." : "Sync GitHub"}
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
                  {organization.members.toLocaleString("en-US")}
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
                  {organization.projects.toLocaleString("en-US")}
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
                        : "border-transparent text-fg-muted hover:border-border hover:text-fg",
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

              {activeTab === "tasks" && isMember && (
                <TeamTasksTab
                  tasks={filteredTasks}
                  storedTaskIds={storedTaskIds}
                  isTeamAdmin={isOrganizationAdmin}
                  taskQuery={taskQuery}
                  onTaskQueryChange={setTaskQuery}
                  taskStatusFilter={taskStatusFilter}
                  onTaskStatusFilterChange={setTaskStatusFilter}
                  onOpenCreateModal={() => setShowCreateTaskModal(true)}
                  onUpdateStatus={updateOrganizationTaskStatus}
                />
              )}

              {activeTab === "members" && (
                <>
                  {isLoading ? (
                    <div className="bg-panel rounded-none border border-border-muted p-4 space-y-4">
                      {[1, 2, 3].map((i) => (
                        <div key={i} className="flex items-center gap-4 animate-pulse">
                          <div className="h-11 w-11 shrink-0 rounded-full bg-border-muted" />
                          <div className="flex-1 space-y-2">
                            <div className="h-4 w-1/3 rounded-none bg-border-muted" />
                            <div className="h-3 w-1/4 rounded-none bg-border-muted/70" />
                          </div>
                          <div className="h-8 w-20 rounded-none bg-border-muted shrink-0" />
                        </div>
                      ))}
                    </div>
                  ) : (
                    <TeamMembersTab
                      members={filteredMembers}
                      memberQuery={memberQuery}
                      onMemberQueryChange={setMemberQuery}
                      roleFilter={roleFilter}
                      onRoleFilterChange={setRoleFilter}
                      teamBackPath={organizationBackPath}
                    />
                  )}
                </>
              )}

              {activeTab === "activity" && (
                <div className="divide-y divide-border-muted rounded-none border border-border-muted bg-panel">
                  {organization.activities.length === 0 ? (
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
                    organization.activities.map((activity) => (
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
                                  : "text-fg-muted",
                            )}
                          />
                        </div>

                        <div className="min-w-0 flex-1">
                          <p className="text-sm leading-snug text-fg">
                            <Link
                              href={`/profile?developer=${activity.user}&from=${encodeURIComponent(organizationBackPath)}`}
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
                  <div className="space-y-2 rounded-none border border-border-muted bg-panel p-5">
                    <h2 className="text-base font-semibold text-fg">Mission</h2>
                    <p className="text-sm leading-relaxed text-fg-muted">
                      {organization.mission}
                    </p>
                  </div>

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
            relatedTeams={relatedOrganizations}
            teamBackPath={organizationBackPath}
            onViewAllMembers={() => setActiveTab("members")}
          />
        </div>
      </div>

      {showCreateTaskModal && isOrganizationAdmin && (
        <CreateTeamTaskModal
          teamName={organization.name}
          teamProjects={organization.teamProjects}
          form={newTask}
          setForm={setNewTask}
          onClose={() => setShowCreateTaskModal(false)}
          onSubmit={handleCreateTask}
        />
      )}
    </div>
  );
}

export default function OrganizationProfilePage() {
  const params = useParams<{ id: string }>();
  const rawId = params?.id;
  const [loadedOrg, setLoadedOrg] = useState<ExtendedOrganization | null>(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    let active = true;
    async function load() {
      if (!rawId) {
        setLoading(false);
        return;
      }

      setLoading(true);
      try {
        const res = await fetch(
          `/api/organizations/${encodeURIComponent(rawId)}`,
          { cache: "no-store" },
        );
        if (active && res.ok) {
          const data = (await res.json()) as {
            organization?: ExtendedOrganization;
          };
          if (data.organization) {
            setLoadedOrg(data.organization);
            setLoading(false);
            return;
          }
        }
      } catch {
        // Fall through to starter fallback
      }

      const decoded = decodeURIComponent(rawId);
      const fallback =
        TEAMS_DATA.find(
          (item) => item.id === decoded || item.slug === decoded,
        ) ?? null;

      if (active) {
        setLoadedOrg(fallback);
        setLoading(false);
      }
    }

    void load();
    return () => {
      active = false;
    };
  }, [rawId]);

  if (loading) {
    return (
      <div className="min-h-screen bg-bg">
        <div className="mx-auto max-w-[1200px] px-4 py-12 text-sm text-fg-muted sm:px-6">
          Loading organization...
        </div>
      </div>
    );
  }

  if (!loadedOrg) {
    return (
      <div className="min-h-screen bg-bg">
        <div className="mx-auto max-w-2xl space-y-6 px-6 py-16">
          <BackButton
            fallbackHref="/organizations"
            fallbackLabel="Back to Organizations"
          />
          <Card className="flex flex-col items-center justify-center border-dashed px-6 py-16 text-center">
            <Octicon
              name="organization"
              className="mb-3 h-8 w-8 text-fg-subtle"
            />
            <h1 className="text-base font-semibold text-fg">
              Organization not found
            </h1>
            <p className="mt-1 max-w-sm text-xs text-fg-muted">
              This organization does not exist in GitFlow yet.
            </p>
            <div className="mt-5 flex items-center gap-3">
              <ButtonLink href="/organizations" variant="secondary" size="sm">
                Browse organizations
              </ButtonLink>
              <ButtonLink href="/organizations/new" size="sm">
                <Octicon name="plus" className="h-4 w-4" />
                New organization
              </ButtonLink>
            </div>
          </Card>
        </div>
      </div>
    );
  }

  const organizationBackPath = `/organizations/${rawId ?? loadedOrg.slug}`;

  return (
    <OrganizationProfileContent
      key={loadedOrg.id}
      initialOrganization={loadedOrg}
      allOrganizations={TEAMS_DATA}
      organizationBackPath={organizationBackPath}
    />
  );
}
