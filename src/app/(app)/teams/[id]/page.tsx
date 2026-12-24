"use client";

import { useEffect, useMemo, useState } from "react";
import { useParams } from "next/navigation";
import Link from "next/link";
import { Octicon } from "@/components/ui/octicon";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { FilterPills, SearchInput } from "@/components/ui/filter-bar";
import { toast } from "@/components/ui/toaster";
import {
  buildStarterTeamTasks,
  TASK_FILTER_TO_STATUS,
  TeamTasksTab,
  type TaskStatusFilter,
} from "@/components/teams/team-tasks-tab";
import {
  CreateTeamTaskModal,
  type TeamTaskFormState,
} from "@/components/teams/create-team-task-modal";
import { TeamSidebar } from "@/components/teams/team-sidebar";
import { cn } from "@/lib/utils";
import { findTeamById, TEAMS_DATA, type TeamDetail } from "@/lib/teams";
import {
  CURRENT_USER,
  prependStoredTask,
  updateStoredTask,
  useTasksStore,
  type TaskDetail,
} from "@/lib/tasks";
import { getTeamLevelProgress, TEAM_LEVEL_TONES } from "@/lib/levels";

type TeamTab = "projects" | "members" | "tasks" | "activity" | "about";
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
    projectId: team.teamProjects[0]?.id ?? "",
    priority: "medium",
    estimate: "4h",
    tags: "",
  });

  const isTeamAdmin = isMember && Boolean(team.isAdmin);
  const levelInfo = getTeamLevelProgress(team.xp);
  const displayedMembersCount =
    team.members + (isMember !== team.isMember ? (isMember ? 1 : -1) : 0);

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
    [storeTasks]
  );

  const teamTasks = useMemo(() => {
    const projectIds = new Set(team.teamProjects.map((p) => p.id));
    const repoNames = new Set(team.teamProjects.map((p) => p.name));

    const matchedFromStore = storeTasks.filter(
      (task) => projectIds.has(task.projectId) || repoNames.has(task.repository)
    );

    const starter = buildStarterTeamTasks(team)
      .filter((task) => !storedTaskIds.has(task.id))
      .map((task) => ({
        ...task,
        ...(starterOverrides[task.id] ?? {}),
      }));

    if (matchedFromStore.length >= 3) return matchedFromStore;
    const needed = 3 - matchedFromStore.length;
    return [...matchedFromStore, ...starter.slice(0, needed)];
  }, [starterOverrides, storeTasks, storedTaskIds, team]);

  const filteredTeamTasks = useMemo(() => {
    const q = taskQuery.trim().toLowerCase();
    return teamTasks.filter((task) => {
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
  }, [taskQuery, taskStatusFilter, teamTasks]);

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

  const handleToggleMembership = () => {
    setIsMember((prev) => {
      const next = !prev;
      if (!next && activeTab === "tasks") {
        setActiveTab("projects");
      }
      return next;
    });
  };

  const handleCreateTeamTask = (e: React.FormEvent) => {
    e.preventDefault();
    if (!isTeamAdmin) return;
    const title = newTask.title.trim();
    const description = newTask.description.trim();
    if (!title || !description) return;

    const selectedProject =
      team.teamProjects.find((p) => p.id === newTask.projectId) ??
      team.teamProjects[0];

    const today = new Date().toISOString().split("T")[0];
    const created: TaskDetail = {
      id: `${team.id}-${Date.now()}`,
      title,
      summary: description,
      description,
      status: "available",
      priority: newTask.priority,
      assignee: null,
      createdAt: today,
      dueDate: today,
      estimate: newTask.estimate.trim() || "4h",
      repository: selectedProject?.name ?? team.slug,
      projectId: selectedProject?.id ?? team.id,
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
          detail: `published for ${selectedProject?.name ?? team.name}`,
          timestamp: "Just now",
        },
      ],
      requests: [],
    };

    prependStoredTask(created);
    setNewTask({
      title: "",
      description: "",
      projectId: team.teamProjects[0]?.id ?? "",
      priority: "medium",
      estimate: "4h",
      tags: "",
    });
    setShowCreateTaskModal(false);
    toast("Task published for the team.");
  };

  const updateTeamTaskStatus = (
    taskId: string,
    patch: Partial<TaskDetail>,
    successMessage: string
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
          : `https://gitflow.dev/teams/${team.slug}`;
      if (typeof navigator !== "undefined" && navigator.clipboard) {
        await navigator.clipboard.writeText(shareUrl);
      }
    } catch {
      // Ignore clipboard errors in restricted iframe contexts
    } finally {
      setCopiedShare(true);
      window.setTimeout(() => setCopiedShare(false), 2000);
    }
  };

  const tabs: Array<{ id: TeamTab; label: string; count?: number }> = [
    { id: "projects", label: "Projects", count: team.teamProjects.length },
    ...(isMember
      ? [{ id: "tasks" as const, label: "Tasks", count: teamTasks.length }]
      : []),
    { id: "members", label: "Members", count: team.teamMembers.length },
    { id: "activity", label: "Activity", count: team.activities.length },
    { id: "about", label: "About" },
  ];

  return (
    <div className="min-h-screen bg-bg">
      <div className="max-w-[1200px] mx-auto px-4 sm:px-6 py-6 sm:py-8 space-y-6">
        <div>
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
                      <Octicon
                        name="organization"
                        className="h-10 w-10 text-fg-muted"
                      />
                    )}
                  </div>

                  <div className="flex-1 min-w-0">
                    <div className="flex flex-wrap items-center gap-x-3 gap-y-1.5">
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
                      {isTeamAdmin && (
                        <Badge tone="accent" className="text-[11px] shrink-0">
                          Admin
                        </Badge>
                      )}
                    </div>

                    <p className="text-sm text-fg-muted mt-2.5 leading-relaxed max-w-2xl">
                      {team.description}
                    </p>

                    <div className="flex flex-wrap items-center gap-x-4 gap-y-1.5 mt-3 text-xs text-fg-muted">
                      {team.location && (
                        <span className="inline-flex items-center gap-1.5">
                          <Octicon
                            name="location"
                            className="h-3.5 w-3.5 text-fg-subtle"
                          />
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
                        <Octicon
                          name="calendar"
                          className="h-3.5 w-3.5 text-fg-subtle"
                        />
                        Founded {team.createdAt}
                      </span>
                    </div>
                  </div>
                </div>

                {/* Action Bar */}
                <div className="flex flex-wrap items-center gap-2.5 mt-5 pt-4 border-t border-border-muted">
                  <Button
                    type="button"
                    variant={isMember ? "secondary" : "primary"}
                    onClick={handleToggleMembership}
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
                      <Octicon
                        name="link"
                        className="h-4 w-4 mr-1.5 text-fg-muted"
                      />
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
              <div className="p-4 sm:p-5">
                <div className="flex items-center gap-1.5 text-xs text-fg-muted">
                  <Octicon
                    name="people"
                    className="h-3.5 w-3.5 text-fg-subtle"
                  />
                  <span>Members</span>
                </div>
                <p className="text-xl font-bold text-fg tabular-nums mt-1.5">
                  {displayedMembersCount.toLocaleString("en-US")}
                </p>
              </div>
              <div className="p-4 sm:p-5">
                <div className="flex items-center gap-1.5 text-xs text-fg-muted">
                  <Octicon name="repo" className="h-3.5 w-3.5 text-fg-subtle" />
                  <span>Repositories</span>
                </div>
                <p className="text-xl font-bold text-fg tabular-nums mt-1.5">
                  {team.projects.toLocaleString("en-US")}
                </p>
              </div>
              <div className="p-4 sm:p-5">
                <div className="flex items-center gap-1.5 text-xs text-fg-muted">
                  <Octicon name="star" className="h-3.5 w-3.5 text-fg-subtle" />
                  <span>Total Stars</span>
                </div>
                <p className="text-xl font-bold text-fg tabular-nums mt-1.5">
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
                <p className="text-xl font-bold text-fg tabular-nums mt-1.5">
                  {totalForks.toLocaleString("en-US")}
                </p>
              </div>
            </section>

            {/* Tabbed Content */}
            <section className="space-y-5">
              <div className="flex items-center gap-1 border-b border-border-muted overflow-x-auto overflow-y-hidden">
                {tabs.map((tab) => (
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

              {activeTab === "projects" && (
                <div className="space-y-5">
                  <div className="bg-panel rounded-none border border-border-muted p-4 flex flex-col sm:flex-row sm:items-center justify-between gap-3">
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
                      <Octicon
                        name="repo"
                        className="h-8 w-8 text-fg-subtle mx-auto mb-2"
                      />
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
                                  <Octicon
                                    name="repoForked"
                                    className="h-3.5 w-3.5"
                                  />
                                  {project.forks.toLocaleString("en-US")}
                                </span>
                                <span className="inline-flex items-center gap-1">
                                  <Octicon
                                    name="issueOpened"
                                    className="h-3.5 w-3.5"
                                  />
                                  {project.issues}
                                </span>
                                <span className="inline-flex items-center gap-1">
                                  <Octicon
                                    name="gitPullRequest"
                                    className="h-3.5 w-3.5"
                                  />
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

              {activeTab === "tasks" && isMember && (
                <TeamTasksTab
                  tasks={filteredTeamTasks}
                  storedTaskIds={storedTaskIds}
                  isTeamAdmin={isTeamAdmin}
                  taskQuery={taskQuery}
                  onTaskQueryChange={setTaskQuery}
                  taskStatusFilter={taskStatusFilter}
                  onTaskStatusFilterChange={setTaskStatusFilter}
                  onOpenCreateModal={() => setShowCreateTaskModal(true)}
                  onUpdateStatus={updateTeamTaskStatus}
                />
              )}

              {activeTab === "members" && (
                <div className="space-y-5">
                  <div className="bg-panel rounded-none border border-border-muted p-4 flex flex-col sm:flex-row sm:items-center justify-between gap-3">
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
                      <Octicon
                        name="people"
                        className="h-8 w-8 text-fg-subtle mx-auto mb-2"
                      />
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
                          className="flex flex-wrap sm:flex-nowrap items-center gap-4 p-4 sm:px-5 hover:bg-panel-hover/40 transition-colors"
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
                      <Octicon
                        name="gitCommit"
                        className="h-8 w-8 text-fg-subtle mx-auto mb-2"
                      />
                      <p className="text-sm font-medium text-fg">
                        No recent activity
                      </p>
                      <p className="text-xs text-fg-muted mt-1">
                        New releases, pull requests, and member joins will show up here.
                      </p>
                    </div>
                  ) : (
                    team.activities.map((activity) => (
                      <div
                        key={activity.id}
                        className="flex items-start gap-3.5 p-4 sm:px-5"
                      >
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
                            <span className="font-semibold text-fg">
                              {activity.target}
                            </span>
                          </p>
                          <p className="text-xs text-fg-subtle mt-1">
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
                  <div className="bg-panel rounded-none border border-border-muted p-5 space-y-2">
                    <h2 className="text-base font-semibold text-fg">Mission</h2>
                    <p className="text-sm text-fg-muted leading-relaxed">
                      {team.mission}
                    </p>
                  </div>

                  <div className="bg-panel rounded-none border border-border-muted p-5 space-y-3">
                    <h2 className="text-base font-semibold text-fg">
                      Focus Topics
                    </h2>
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

                  <div className="bg-panel rounded-none border border-border-muted p-5 space-y-2">
                    <h2 className="text-base font-semibold text-fg">
                      Collaboration Guidelines
                    </h2>
                    <p className="text-sm text-fg-muted leading-relaxed">
                      Contributors collaborate via typed pull requests, RFC discussions, and
                      shared release checklists across all repositories maintained by {team.name}.
                    </p>
                  </div>
                </div>
              )}
            </section>
          </div>

          <TeamSidebar
            team={team}
            levelInfo={levelInfo}
            leadsAndMaintainers={leadsAndMaintainers}
            relatedTeams={relatedTeams}
            teamBackPath={teamBackPath}
            onViewAllMembers={() => setActiveTab("members")}
          />
        </div>
      </div>

      {showCreateTaskModal && isTeamAdmin && (
        <CreateTeamTaskModal
          teamName={team.name}
          teamProjects={team.teamProjects}
          form={newTask}
          setForm={setNewTask}
          onClose={() => setShowCreateTaskModal(false)}
          onSubmit={handleCreateTeamTask}
        />
      )}
    </div>
  );
}

export default function TeamProfilePage() {
  const params = useParams<{ id: string }>();
  const team = findTeamById(params?.id);
  const teamBackPath = params?.id ? `/teams/${params.id}` : `/teams/${team.id}`;

  return (
    <TeamProfileContent
      key={team.id}
      team={team}
      teamBackPath={teamBackPath}
    />
  );
}
