"use client";

import { useMemo, useState } from "react";
import Link from "next/link";
import { Octicon } from "@/components/ui/octicon";
import { Button } from "@/components/ui/button";
import { cn } from "@/lib/utils";
import type {
  ContributionRequest,
  ContributionStatus,
  TaskDetail,
} from "@/lib/tasks";
import {
  buildSplitPairs,
  REQUEST_STATUS_META,
} from "@/components/tasks/task-meta";

type RequestFilter = "all" | ContributionStatus;
type InspectorSubTab = "files" | "commits" | "reviews";
type DiffMode = "unified" | "split";

interface TaskDiffInspectorProps {
  task: TaskDetail;
  isOwner: boolean;
  taskBackPath: string;
  selectedRequestId: string | null;
  onSelectRequestId: (id: string | null) => void;
  onSubmitInlineComment: (
    requestId: string,
    filePath: string,
    lineNumber: number,
    comment: string
  ) => void;
  onReviewDecision: (
    request: ContributionRequest,
    decision: "approved" | "changes_requested" | "rejected" | "commented",
    comment: string,
    completeOnApprove: boolean
  ) => void;
}

export function TaskDiffInspector({
  task,
  isOwner,
  taskBackPath,
  selectedRequestId,
  onSelectRequestId,
  onSubmitInlineComment,
  onReviewDecision,
}: TaskDiffInspectorProps) {
  const [requestFilter, setRequestFilter] = useState<RequestFilter>("all");
  const [requestQuery, setRequestQuery] = useState("");
  const [inspectorTab, setInspectorTab] = useState<InspectorSubTab>("files");
  const [diffMode, setDiffMode] = useState<DiffMode>("unified");
  const [selectedFilePath, setSelectedFilePath] = useState<string>("all");
  const [collapsedFiles, setCollapsedFiles] = useState<Record<string, boolean>>(
    {}
  );

  const [inlineTarget, setInlineTarget] = useState<{
    filePath: string;
    lineNumber: number;
  } | null>(null);
  const [inlineCommentText, setInlineCommentText] = useState("");

  const [reviewComment, setReviewComment] = useState("");
  const [reviewFeedbackNotice, setReviewFeedbackNotice] = useState<
    string | null
  >(null);
  const [completeOnApprove, setCompleteOnApprove] = useState(
    task.status !== "completed"
  );

  const filteredRequests = useMemo(() => {
    const q = requestQuery.trim().toLowerCase();

    return task.requests.filter((req) => {
      const matchesStatus =
        requestFilter === "all" || req.status === requestFilter;
      const matchesQuery =
        !q ||
        req.title.toLowerCase().includes(q) ||
        String(req.number).includes(q) ||
        req.author.name.toLowerCase().includes(q) ||
        req.author.username.toLowerCase().includes(q) ||
        req.branch.toLowerCase().includes(q) ||
        req.files.some((file) => file.path.toLowerCase().includes(q));

      return matchesStatus && matchesQuery;
    });
  }, [requestFilter, requestQuery, task.requests]);

  const activeRequest: ContributionRequest | null = useMemo(() => {
    if (filteredRequests.length === 0) return null;
    return (
      filteredRequests.find((r) => r.id === selectedRequestId) ??
      filteredRequests[0]
    );
  }, [filteredRequests, selectedRequestId]);

  const visibleFiles = useMemo(() => {
    if (!activeRequest) return [];
    if (selectedFilePath === "all") return activeRequest.files;
    return activeRequest.files.filter((file) => file.path === selectedFilePath);
  }, [activeRequest, selectedFilePath]);

  const handleInlineSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!activeRequest || !inlineTarget) return;

    const body = inlineCommentText.trim();
    if (!body) return;

    onSubmitInlineComment(
      activeRequest.id,
      inlineTarget.filePath,
      inlineTarget.lineNumber,
      body
    );
    setInlineCommentText("");
    setInlineTarget(null);
  };

  const handleDecisionClick = (
    decision: "approved" | "changes_requested" | "rejected" | "commented"
  ) => {
    if (!activeRequest) return;
    const trimmed = reviewComment.trim();

    if (
      (decision === "changes_requested" ||
        decision === "rejected" ||
        decision === "commented") &&
      !trimmed
    ) {
      setReviewFeedbackNotice(
        "Add a review note explaining what should be changed or why."
      );
      return;
    }

    setReviewFeedbackNotice(null);
    onReviewDecision(activeRequest, decision, trimmed, completeOnApprove);
    setReviewComment("");
  };

  return (
    <div className="space-y-4">
      <div className="flex flex-col justify-between gap-3 rounded-none border border-border-muted bg-panel p-3.5 sm:flex-row sm:items-center">
        <div className="relative min-w-0 flex-1">
          <svg
            viewBox="0 0 16 16"
            width="15"
            height="15"
            fill="currentColor"
            aria-hidden="true"
            className="pointer-events-none absolute left-3 top-1/2 -translate-y-1/2 text-fg-subtle"
          >
            <path d="M10.68 11.74a6 6 0 0 1-7.922-8.982 6 6 0 0 1 8.982 7.922l3.04 3.04a.749.749 0 0 1-.326 1.275.749.749 0 0 1-.734-.215ZM11.5 7a4.499 4.499 0 1 0-8.997 0A4.499 4.499 0 0 0 11.5 7Z" />
          </svg>
          <input
            type="search"
            value={requestQuery}
            onChange={(e) => setRequestQuery(e.target.value)}
            placeholder="Search requests by PR, contributor, branch, or file..."
            className="w-full rounded-none border border-border-muted bg-canvas-inset py-2 pl-9 pr-3 text-sm text-fg placeholder:text-fg-subtle outline-none focus:border-accent"
          />
        </div>

        <div className="flex flex-wrap items-center gap-1.5">
          {(
            [
              { id: "all", label: "All" },
              { id: "pending", label: "Pending" },
              { id: "changes_requested", label: "Changes" },
              { id: "approved", label: "Approved" },
              { id: "rejected", label: "Rejected" },
            ] as const
          ).map((item) => (
            <button
              key={item.id}
              type="button"
              onClick={() => setRequestFilter(item.id)}
              className={cn(
                "cursor-pointer whitespace-nowrap shrink-0 rounded-none px-3 py-1.5 text-xs font-medium transition-colors",
                requestFilter === item.id
                  ? "bg-accent-emphasis text-white"
                  : "border border-border-muted bg-canvas-inset text-fg-muted hover:bg-panel-hover hover:text-fg"
              )}
            >
              {item.label}
            </button>
          ))}
        </div>
      </div>

      {task.requests.length === 0 ? (
        <div className="rounded-none border border-border-muted bg-panel p-10 text-center">
          <Octicon
            name="gitPullRequest"
            className="mx-auto mb-2.5 h-8 w-8 text-fg-subtle"
          />
          <p className="text-sm font-medium text-fg">
            No contribution requests submitted yet
          </p>
          <p className="mx-auto mt-1 max-w-md text-xs text-fg-muted">
            When developers submit pull requests against{" "}
            <span className="font-medium text-fg">{task.repository}</span> for
            this task, you can inspect diffs, leave line comments, and approve
            merges here.
          </p>
        </div>
      ) : filteredRequests.length === 0 ? (
        <div className="rounded-none border border-border-muted bg-panel p-8 text-center">
          <p className="text-sm font-medium text-fg">
            No requests match your filter
          </p>
          <Button
            type="button"
            variant="secondary"
            size="sm"
            className="mt-3"
            onClick={() => {
              setRequestFilter("all");
              setRequestQuery("");
            }}
          >
            Reset filter
          </Button>
        </div>
      ) : (
        <>
          <div
            className={cn(
              "divide-y divide-border-muted rounded-none border border-border-muted bg-panel",
              filteredRequests.length > 5 &&
                "primer-scrollbar max-h-[372px] overflow-y-auto"
            )}
          >
            {filteredRequests.map((req) => {
              const reqMeta = REQUEST_STATUS_META[req.status];
              const isSelected = activeRequest?.id === req.id;
              const totalAdditions = req.files.reduce(
                (sum, f) => sum + f.additions,
                0
              );
              const totalDeletions = req.files.reduce(
                (sum, f) => sum + f.deletions,
                0
              );
              const passedChecks = req.checks.filter(
                (c) => c.status === "passed"
              ).length;

              return (
                <button
                  key={req.id}
                  type="button"
                  onClick={() => {
                    onSelectRequestId(req.id);
                    setSelectedFilePath("all");
                    setInlineTarget(null);
                    setReviewFeedbackNotice(null);
                  }}
                  className={cn(
                    "flex w-full cursor-pointer flex-col justify-between gap-3 p-4 text-left transition-colors sm:flex-row sm:items-center",
                    isSelected
                      ? "bg-accent-subtle/40"
                      : "hover:bg-panel-hover/40"
                  )}
                >
                  <div className="flex min-w-0 items-start gap-3">
                    <Octicon
                      name={reqMeta.icon}
                      className={cn("mt-1 h-4 w-4 shrink-0", reqMeta.colorClass)}
                    />
                    <div className="min-w-0">
                      <div className="flex flex-wrap items-center gap-x-2 gap-y-0.5">
                        <span className="font-mono text-xs text-fg-subtle tabular-nums">
                          #{req.number}
                        </span>
                        <span className="truncate text-sm font-semibold text-fg">
                          {req.title}
                        </span>
                      </div>
                      <div className="mt-1 flex flex-wrap items-center gap-x-2 gap-y-0.5 text-xs text-fg-muted">
                        <span className="font-medium text-fg">
                          @{req.author.username}
                        </span>
                        <span aria-hidden="true">·</span>
                        <span className="font-mono text-[11px]">
                          {req.branch} → {req.targetBranch}
                        </span>
                        <span aria-hidden="true">·</span>
                        <span className="tabular-nums">{req.submittedAt}</span>
                      </div>
                    </div>
                  </div>

                  <div className="flex shrink-0 flex-wrap items-center gap-3 text-xs sm:pl-4">
                    <span className="font-mono tabular-nums">
                      <span className="text-success-fg">+{totalAdditions}</span>{" "}
                      <span className="text-danger-fg">-{totalDeletions}</span>
                    </span>
                    <span className="text-fg-muted tabular-nums">
                      {req.files.length} file{req.files.length !== 1 ? "s" : ""}
                    </span>
                    <span className="text-fg-muted tabular-nums">
                      {passedChecks}/{req.checks.length} checks
                    </span>
                    <span
                      className={cn(
                        "whitespace-nowrap font-semibold",
                        reqMeta.colorClass
                      )}
                    >
                      {reqMeta.label}
                    </span>
                  </div>
                </button>
              );
            })}
          </div>

          {activeRequest && (
            <div className="overflow-hidden rounded-none border border-border-muted bg-panel">
              <div className="border-b border-border-muted p-5">
                <div className="flex flex-col gap-4 md:flex-row md:items-start md:justify-between">
                  <div className="min-w-0">
                    <div className="flex flex-wrap items-center gap-x-2.5 gap-y-1 text-xs">
                      <span
                        className={cn(
                          "inline-flex items-center gap-1.5 font-semibold",
                          REQUEST_STATUS_META[activeRequest.status].colorClass
                        )}
                      >
                        <Octicon
                          name={REQUEST_STATUS_META[activeRequest.status].icon}
                          className="h-3.5 w-3.5"
                        />
                        {REQUEST_STATUS_META[activeRequest.status].label}
                      </span>
                      <span aria-hidden="true" className="text-fg-subtle">
                        ·
                      </span>
                      <span className="font-mono text-fg-muted tabular-nums">
                        #{activeRequest.number} · {activeRequest.commitSha}
                      </span>
                      <span aria-hidden="true" className="text-fg-subtle">
                        ·
                      </span>
                      <span className="font-mono text-fg-muted">
                        {activeRequest.branch} → {activeRequest.targetBranch}
                      </span>
                    </div>

                    <h3 className="mt-1.5 text-base font-semibold text-fg sm:text-lg">
                      {activeRequest.title}
                    </h3>
                    <p className="mt-1.5 text-sm leading-relaxed text-fg-muted">
                      {activeRequest.summary}
                    </p>
                  </div>

                  <Link
                    href={`/profile?developer=${activeRequest.author.username}&from=${encodeURIComponent(taskBackPath)}`}
                    className="flex shrink-0 items-center gap-2.5 rounded-none border border-border-muted bg-canvas-inset p-2.5 transition-colors hover:border-accent/50"
                  >
                    <div className="flex h-9 w-9 shrink-0 items-center justify-center overflow-hidden rounded-full border border-border-muted bg-panel">
                      {activeRequest.author.avatar ? (
                        <img
                          src={activeRequest.author.avatar}
                          alt={activeRequest.author.name}
                          referrerPolicy="no-referrer"
                          className="h-full w-full object-cover"
                        />
                      ) : (
                        <span className="text-xs font-bold text-fg">
                          {activeRequest.author.name.charAt(0).toUpperCase()}
                        </span>
                      )}
                    </div>
                    <div className="min-w-0">
                      <p className="truncate text-xs font-semibold text-fg">
                        {activeRequest.author.name}
                      </p>
                      <p className="truncate text-[11px] text-fg-muted">
                        @{activeRequest.author.username} ·{" "}
                        {activeRequest.author.role}
                      </p>
                    </div>
                  </Link>
                </div>

                <div className="mt-4 flex flex-wrap items-center gap-x-4 gap-y-2 border-t border-border-muted pt-3 text-xs">
                  <span className="font-medium text-fg-muted">
                    Verification checks:
                  </span>
                  {activeRequest.checks.map((check) => (
                    <span
                      key={check.name}
                      className={cn(
                        "inline-flex items-center gap-1.5 tabular-nums",
                        check.status === "passed"
                          ? "text-success-fg"
                          : check.status === "warning"
                            ? "text-attention"
                            : "text-danger-fg"
                      )}
                    >
                      <Octicon
                        name={
                          check.status === "passed"
                            ? "check"
                            : check.status === "warning"
                              ? "issueOpened"
                              : "x"
                        }
                        className="h-3.5 w-3.5"
                      />
                      <span>{check.name}</span>
                      <span className="text-fg-subtle">({check.duration})</span>
                    </span>
                  ))}
                </div>
              </div>

              <div className="flex flex-wrap items-center justify-between gap-3 border-b border-border-muted bg-canvas-inset/40 px-5">
                <div className="flex items-center gap-1 overflow-x-auto overflow-y-hidden">
                  {[
                    {
                      id: "files" as const,
                      label: "Changed Files",
                      count: activeRequest.files.length,
                    },
                    {
                      id: "commits" as const,
                      label: "Commits",
                      count: activeRequest.commits.length,
                    },
                    {
                      id: "reviews" as const,
                      label: "Review History",
                      count: activeRequest.reviews.length,
                    },
                  ].map((sub) => (
                    <button
                      key={sub.id}
                      type="button"
                      onClick={() => setInspectorTab(sub.id)}
                      className={cn(
                        "flex cursor-pointer whitespace-nowrap shrink-0 items-center gap-1.5 border-b-2 px-3 py-2.5 text-xs font-medium transition-colors",
                        inspectorTab === sub.id
                          ? "border-accent text-accent"
                          : "border-transparent text-fg-muted hover:text-fg"
                      )}
                    >
                      <span>{sub.label}</span>
                      <span className="text-fg-subtle tabular-nums">
                        {sub.count}
                      </span>
                    </button>
                  ))}
                </div>

                {inspectorTab === "files" && (
                  <div className="flex items-center gap-1 py-1.5">
                    <button
                      type="button"
                      onClick={() => setDiffMode("unified")}
                      className={cn(
                        "cursor-pointer whitespace-nowrap rounded-none px-2.5 py-1 text-xs font-medium transition-colors",
                        diffMode === "unified"
                          ? "bg-accent-emphasis text-white"
                          : "text-fg-muted hover:text-fg"
                      )}
                    >
                      Unified
                    </button>
                    <button
                      type="button"
                      onClick={() => setDiffMode("split")}
                      className={cn(
                        "cursor-pointer whitespace-nowrap rounded-none px-2.5 py-1 text-xs font-medium transition-colors",
                        diffMode === "split"
                          ? "bg-accent-emphasis text-white"
                          : "text-fg-muted hover:text-fg"
                      )}
                    >
                      Split
                    </button>
                  </div>
                )}
              </div>

              <div className="space-y-4 p-5">
                {inspectorTab === "files" && (
                  <>
                    <div className="flex flex-wrap items-center gap-1.5">
                      <button
                        type="button"
                        onClick={() => setSelectedFilePath("all")}
                        className={cn(
                          "cursor-pointer whitespace-nowrap rounded-none px-2.5 py-1 text-xs font-medium transition-colors",
                          selectedFilePath === "all"
                            ? "bg-accent-emphasis text-white"
                            : "border border-border-muted bg-canvas-inset text-fg-muted hover:text-fg"
                        )}
                      >
                        All files ({activeRequest.files.length})
                      </button>

                      {activeRequest.files.map((file) => (
                        <button
                          key={file.path}
                          type="button"
                          onClick={() => setSelectedFilePath(file.path)}
                          className={cn(
                            "flex cursor-pointer whitespace-nowrap items-center gap-1.5 rounded-none px-2.5 py-1 font-mono text-xs transition-colors",
                            selectedFilePath === file.path
                              ? "bg-accent-emphasis text-white"
                              : "border border-border-muted bg-canvas-inset text-fg-muted hover:text-fg"
                          )}
                        >
                          <span>{file.path}</span>
                          <span className="opacity-85 tabular-nums">
                            +{file.additions} -{file.deletions}
                          </span>
                        </button>
                      ))}
                    </div>

                    <div className="space-y-4">
                      {visibleFiles.map((file) => {
                        const isCollapsed = Boolean(collapsedFiles[file.path]);

                        return (
                          <div
                            key={file.path}
                            className="overflow-hidden rounded-none border border-border-muted bg-canvas-inset"
                          >
                            <div className="flex flex-wrap items-center justify-between gap-2 border-b border-border-muted bg-panel-hover/40 px-3.5 py-2.5">
                              <div className="flex min-w-0 items-center gap-2">
                                <button
                                  type="button"
                                  onClick={() =>
                                    setCollapsedFiles((prev) => ({
                                      ...prev,
                                      [file.path]: !prev[file.path],
                                    }))
                                  }
                                  className="cursor-pointer px-1 text-xs text-fg-muted hover:text-fg"
                                  aria-label={
                                    isCollapsed
                                      ? `Expand ${file.path}`
                                      : `Collapse ${file.path}`
                                  }
                                >
                                  {isCollapsed ? "▸" : "▾"}
                                </button>
                                <span className="truncate font-mono text-xs font-medium text-fg">
                                  {file.path}
                                </span>
                                <span className="text-[11px] text-fg-subtle">
                                  ({file.status})
                                </span>
                              </div>
                              <div className="flex items-center gap-2 font-mono text-xs tabular-nums">
                                <span className="text-success-fg">
                                  +{file.additions}
                                </span>
                                <span className="text-danger-fg">
                                  -{file.deletions}
                                </span>
                              </div>
                            </div>

                            {!isCollapsed && (
                              <div className="overflow-x-auto">
                                {file.hunks.map((hunk, hunkIdx) => (
                                  <div key={hunkIdx}>
                                    <div className="border-b border-border-muted bg-accent-subtle/20 px-3.5 py-1 font-mono text-[11px] text-fg-muted">
                                      {hunk.header}
                                    </div>

                                    {diffMode === "unified" ? (
                                      <div className="font-mono text-xs leading-5">
                                        {hunk.lines.map((line, lineIdx) => {
                                          const lineNumber =
                                            line.newLine ??
                                            line.oldLine ??
                                            lineIdx + 1;
                                          const lineReviews =
                                            activeRequest.reviews.filter(
                                              (rev) =>
                                                rev.filePath === file.path &&
                                                rev.lineNumber === lineNumber
                                            );
                                          const isCommentingHere =
                                            inlineTarget?.filePath ===
                                              file.path &&
                                            inlineTarget?.lineNumber ===
                                              lineNumber;

                                          return (
                                            <div key={lineIdx}>
                                              <div
                                                className={cn(
                                                  "group/line flex items-stretch border-b border-border-muted/40 last:border-b-0",
                                                  line.type === "add"
                                                    ? "bg-success-emphasis/10"
                                                    : line.type === "del"
                                                      ? "bg-danger-emphasis/10"
                                                      : "hover:bg-panel-hover/30"
                                                )}
                                              >
                                                <span className="w-10 shrink-0 select-none border-r border-border-muted/40 py-0.5 pr-2 text-right text-fg-subtle tabular-nums">
                                                  {line.oldLine ?? ""}
                                                </span>
                                                <span className="w-10 shrink-0 select-none border-r border-border-muted/40 py-0.5 pr-2 text-right text-fg-subtle tabular-nums">
                                                  {line.newLine ?? ""}
                                                </span>
                                                <span
                                                  className={cn(
                                                    "w-6 shrink-0 select-none py-0.5 text-center",
                                                    line.type === "add"
                                                      ? "text-success-fg"
                                                      : line.type === "del"
                                                        ? "text-danger-fg"
                                                        : "text-fg-subtle"
                                                  )}
                                                >
                                                  {line.type === "add"
                                                    ? "+"
                                                    : line.type === "del"
                                                      ? "-"
                                                      : " "}
                                                </span>
                                                <pre className="flex-1 whitespace-pre py-0.5 pr-2 text-fg">
                                                  {line.content}
                                                </pre>
                                                <button
                                                  type="button"
                                                  onClick={() => {
                                                    setInlineTarget({
                                                      filePath: file.path,
                                                      lineNumber,
                                                    });
                                                    setInlineCommentText("");
                                                  }}
                                                  className="shrink-0 cursor-pointer px-2 text-accent opacity-0 transition-opacity hover:bg-accent-subtle focus:opacity-100 group-hover/line:opacity-100"
                                                  title={`Add review comment on line ${lineNumber}`}
                                                >
                                                  +
                                                </button>
                                              </div>

                                              {lineReviews.map((rev) => (
                                                <div
                                                  key={rev.id}
                                                  className="border-y border-border-muted bg-panel px-4 py-2.5 font-sans text-xs"
                                                >
                                                  <div className="flex items-center gap-2">
                                                    <span className="font-semibold text-fg">
                                                      {rev.reviewer}
                                                    </span>
                                                    <span className="text-fg-subtle">
                                                      @{rev.username} · line{" "}
                                                      {rev.lineNumber} ·{" "}
                                                      {rev.timestamp}
                                                    </span>
                                                  </div>
                                                  <p className="mt-1 text-fg-muted">
                                                    {rev.comment}
                                                  </p>
                                                </div>
                                              ))}

                                              {isCommentingHere && (
                                                <form
                                                  onSubmit={handleInlineSubmit}
                                                  className="space-y-2 border-y border-accent/40 bg-panel p-3 font-sans"
                                                >
                                                  <p className="text-xs font-medium text-fg">
                                                    Review note on{" "}
                                                    <span className="font-mono text-accent">
                                                      {file.path}:{lineNumber}
                                                    </span>
                                                  </p>
                                                  <textarea
                                                    rows={2}
                                                    value={inlineCommentText}
                                                    onChange={(e) =>
                                                      setInlineCommentText(
                                                        e.target.value
                                                      )
                                                    }
                                                    placeholder="Write feedback for this line..."
                                                    className="w-full rounded-none border border-border-muted bg-canvas-inset px-3 py-2 text-xs text-fg placeholder:text-fg-subtle outline-none focus:border-accent"
                                                  />
                                                  <div className="flex justify-end gap-2">
                                                    <Button
                                                      type="button"
                                                      variant="ghost"
                                                      size="sm"
                                                      onClick={() =>
                                                        setInlineTarget(null)
                                                      }
                                                    >
                                                      Cancel
                                                    </Button>
                                                    <Button
                                                      type="submit"
                                                      variant="primary"
                                                      size="sm"
                                                      disabled={
                                                        !inlineCommentText.trim()
                                                      }
                                                    >
                                                      Save note
                                                    </Button>
                                                  </div>
                                                </form>
                                              )}
                                            </div>
                                          );
                                        })}
                                      </div>
                                    ) : (
                                      <div className="divide-y divide-border-muted/40 font-mono text-xs leading-5">
                                        {buildSplitPairs(hunk.lines).map(
                                          (pair, pairIdx) => (
                                            <div
                                              key={pairIdx}
                                              className="grid grid-cols-2 divide-x divide-border-muted"
                                            >
                                              <div
                                                className={cn(
                                                  "flex min-w-0 items-stretch",
                                                  pair.left?.type === "del" &&
                                                    "bg-danger-emphasis/10"
                                                )}
                                              >
                                                <span className="w-10 shrink-0 select-none border-r border-border-muted/40 py-0.5 pr-2 text-right text-fg-subtle tabular-nums">
                                                  {pair.left?.oldLine ?? ""}
                                                </span>
                                                <pre className="flex-1 overflow-x-auto whitespace-pre px-2 py-0.5 text-fg">
                                                  {pair.left?.content ?? ""}
                                                </pre>
                                              </div>
                                              <div
                                                className={cn(
                                                  "flex min-w-0 items-stretch",
                                                  pair.right?.type === "add" &&
                                                    "bg-success-emphasis/10"
                                                )}
                                              >
                                                <span className="w-10 shrink-0 select-none border-r border-border-muted/40 py-0.5 pr-2 text-right text-fg-subtle tabular-nums">
                                                  {pair.right?.newLine ?? ""}
                                                </span>
                                                <pre className="flex-1 overflow-x-auto whitespace-pre px-2 py-0.5 text-fg">
                                                  {pair.right?.content ?? ""}
                                                </pre>
                                              </div>
                                            </div>
                                          )
                                        )}
                                      </div>
                                    )}
                                  </div>
                                ))}
                              </div>
                            )}
                          </div>
                        );
                      })}
                    </div>
                  </>
                )}

                {inspectorTab === "commits" && (
                  <div className="divide-y divide-border-muted rounded-none border border-border-muted bg-canvas-inset">
                    {activeRequest.commits.map((commit) => (
                      <div
                        key={commit.sha}
                        className="flex flex-wrap items-center justify-between gap-2 p-3.5"
                      >
                        <div className="flex min-w-0 items-center gap-2.5">
                          <Octicon
                            name="gitCommit"
                            className="h-4 w-4 shrink-0 text-fg-muted"
                          />
                          <span className="truncate text-sm font-medium text-fg">
                            {commit.message}
                          </span>
                        </div>
                        <div className="flex shrink-0 items-center gap-3 text-xs text-fg-muted">
                          <span>@{commit.author}</span>
                          <span className="font-mono text-accent tabular-nums">
                            {commit.sha}
                          </span>
                          <span className="tabular-nums">
                            {commit.timestamp}
                          </span>
                        </div>
                      </div>
                    ))}
                  </div>
                )}

                {inspectorTab === "reviews" && (
                  <div className="divide-y divide-border-muted rounded-none border border-border-muted bg-canvas-inset">
                    {activeRequest.reviews.length === 0 ? (
                      <div className="p-6 text-center text-xs text-fg-muted">
                        No owner reviews recorded on this request yet.
                      </div>
                    ) : (
                      activeRequest.reviews.map((rev) => (
                        <div key={rev.id} className="space-y-1 p-4">
                          <div className="flex flex-wrap items-center justify-between gap-2 text-xs">
                            <div className="flex items-center gap-2">
                              <span className="font-semibold text-fg">
                                {rev.reviewer}
                              </span>
                              <span className="text-fg-subtle">
                                @{rev.username}
                              </span>
                              <span
                                className={cn(
                                  "font-semibold",
                                  rev.decision === "approved"
                                    ? "text-success-fg"
                                    : rev.decision === "changes_requested"
                                      ? "text-attention"
                                      : rev.decision === "rejected"
                                        ? "text-danger-fg"
                                        : "text-fg-muted"
                                )}
                              >
                                ·{" "}
                                {rev.decision === "approved"
                                  ? "Approved & Merged"
                                  : rev.decision === "changes_requested"
                                    ? "Requested Changes"
                                    : rev.decision === "rejected"
                                      ? "Rejected"
                                      : "Commented"}
                              </span>
                            </div>
                            <span className="text-fg-subtle tabular-nums">
                              {rev.timestamp}
                            </span>
                          </div>
                          {rev.filePath && (
                            <p className="font-mono text-[11px] text-accent">
                              {rev.filePath}
                              {rev.lineNumber ? `:${rev.lineNumber}` : ""}
                            </p>
                          )}
                          <p className="text-sm leading-relaxed text-fg-muted">
                            {rev.comment}
                          </p>
                        </div>
                      ))
                    )}
                  </div>
                )}
              </div>

              <div className="space-y-3 border-t border-border-muted bg-canvas-inset/60 p-5">
                <div className="flex flex-wrap items-center justify-between gap-2">
                  <h4 className="text-sm font-semibold text-fg">
                    {isOwner
                      ? "Owner Review & Approval"
                      : "Request Review Comment"}
                  </h4>
                  <span className="text-xs text-fg-muted">
                    {isOwner
                      ? `Reviewing #${activeRequest.number} by @${activeRequest.author.username}`
                      : `Only @${task.createdBy.username} (task owner) can approve or merge`}
                  </span>
                </div>

                <textarea
                  rows={3}
                  value={reviewComment}
                  onChange={(e) => {
                    setReviewComment(e.target.value);
                    if (reviewFeedbackNotice) {
                      setReviewFeedbackNotice(null);
                    }
                  }}
                  placeholder={
                    isOwner
                      ? "Write review notes, requested adjustments, or approval summary..."
                      : "Leave a code review comment on this submission..."
                  }
                  className="w-full resize-y rounded-none border border-border-muted bg-panel px-3 py-2.5 text-sm text-fg placeholder:text-fg-subtle outline-none focus:border-accent"
                />

                {reviewFeedbackNotice && (
                  <p className="text-xs font-medium text-danger-fg">
                    {reviewFeedbackNotice}
                  </p>
                )}

                <div className="flex flex-col justify-between gap-3 pt-1 sm:flex-row sm:items-center">
                  {isOwner ? (
                    <label className="inline-flex cursor-pointer items-center gap-2 text-xs text-fg-muted">
                      <input
                        type="checkbox"
                        checked={completeOnApprove}
                        onChange={(e) =>
                          setCompleteOnApprove(e.target.checked)
                        }
                        className="h-4 w-4 cursor-pointer rounded-none border-border-muted accent-accent"
                      />
                      <span>Mark task as Completed upon approval</span>
                    </label>
                  ) : (
                    <span className="text-xs text-fg-subtle">
                      Feedback is visible to @{task.createdBy.username} and
                      contributors.
                    </span>
                  )}

                  <div className="flex flex-wrap items-center gap-2">
                    <Button
                      type="button"
                      variant="secondary"
                      size="sm"
                      onClick={() => handleDecisionClick("commented")}
                      className="whitespace-nowrap shrink-0"
                    >
                      Comment
                    </Button>
                    {isOwner && (
                      <>
                        <Button
                          type="button"
                          variant="secondary"
                          size="sm"
                          onClick={() =>
                            handleDecisionClick("changes_requested")
                          }
                          className="whitespace-nowrap shrink-0 text-attention"
                        >
                          Request Changes
                        </Button>
                        <Button
                          type="button"
                          variant="secondary"
                          size="sm"
                          onClick={() => handleDecisionClick("rejected")}
                          className="whitespace-nowrap shrink-0 text-danger-fg"
                        >
                          Reject
                        </Button>
                        <Button
                          type="button"
                          variant="primary"
                          size="sm"
                          onClick={() => handleDecisionClick("approved")}
                          disabled={activeRequest.status === "approved"}
                          className="whitespace-nowrap shrink-0"
                        >
                          <Octicon name="check" className="mr-1 h-3.5 w-3.5" />
                          {activeRequest.status === "approved"
                            ? "Approved"
                            : "Approve & Merge"}
                        </Button>
                      </>
                    )}
                  </div>
                </div>
              </div>
            </div>
          )}
        </>
      )}
    </div>
  );
}
