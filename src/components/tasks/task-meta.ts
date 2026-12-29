import type {
  ContributionStatus,
  DiffLine,
  TaskActivity,
  TaskPriority,
  TaskStatus,
} from "@/lib/tasks";

export const STATUS_META: Record<
  TaskStatus,
  { label: string; colorClass: string; icon: "circle" | "issueOpened" | "check" }
> = {
  available: {
    label: "Open",
    colorClass: "text-fg-muted",
    icon: "circle",
  },
  in_progress: {
    label: "In Progress",
    colorClass: "text-attention",
    icon: "issueOpened",
  },
  completed: {
    label: "Completed",
    colorClass: "text-success-fg",
    icon: "check",
  },
};

export const PRIORITY_META: Record<
  TaskPriority,
  { label: string; colorClass: string }
> = {
  low: { label: "Low priority", colorClass: "text-fg-muted" },
  medium: { label: "Medium priority", colorClass: "text-attention" },
  high: { label: "High priority", colorClass: "text-danger-fg" },
};

export const REQUEST_STATUS_META: Record<
  ContributionStatus,
  {
    label: string;
    colorClass: string;
    icon: "gitPullRequest" | "pencil" | "check" | "x";
  }
> = {
  pending: {
    label: "Pending Review",
    colorClass: "text-accent",
    icon: "gitPullRequest",
  },
  changes_requested: {
    label: "Changes Requested",
    colorClass: "text-attention",
    icon: "pencil",
  },
  approved: {
    label: "Approved & Merged",
    colorClass: "text-success-fg",
    icon: "check",
  },
  rejected: {
    label: "Rejected",
    colorClass: "text-danger-fg",
    icon: "x",
  },
};

export function formatNowTimestamp(): string {
  return new Date().toLocaleDateString("en-US", {
    month: "short",
    day: "numeric",
    year: "numeric",
    hour: "2-digit",
    minute: "2-digit",
  });
}

export function buildSplitPairs(lines: DiffLine[]) {
  const pairs: { left: DiffLine | null; right: DiffLine | null }[] = [];
  let i = 0;

  while (i < lines.length) {
    const line = lines[i];

    if (line.type === "context") {
      pairs.push({ left: line, right: line });
      i += 1;
    } else if (line.type === "del") {
      const next = lines[i + 1];
      if (next && next.type === "add") {
        pairs.push({ left: line, right: next });
        i += 2;
      } else {
        pairs.push({ left: line, right: null });
        i += 1;
      }
    } else {
      pairs.push({ left: null, right: line });
      i += 1;
    }
  }

  return pairs;
}

export function getActivityCopy(activity: TaskActivity): string {
  if (activity.detail) return activity.detail;

  switch (activity.type) {
    case "created":
      return "published this task";
    case "claimed":
      return "claimed this task";
    case "released":
      return "released this task";
    case "completed":
      return "marked this task as completed";
    case "commented":
      return "commented on this task";
    case "pr_submitted":
      return "submitted a contribution request";
    case "pr_approved":
      return "approved a contribution request";
    case "pr_changes_requested":
      return "requested changes on a contribution request";
    case "pr_rejected":
      return "rejected a contribution request";
    default:
      return "updated this task";
  }
}

export function getActivityIcon(
  type: TaskActivity["type"]
):
  | "plus"
  | "person"
  | "x"
  | "check"
  | "comment"
  | "gitCommit"
  | "gitPullRequest"
  | "pencil" {
  switch (type) {
    case "created":
      return "plus";
    case "claimed":
      return "person";
    case "released":
    case "pr_rejected":
      return "x";
    case "completed":
    case "pr_approved":
      return "check";
    case "commented":
      return "comment";
    case "pr_submitted":
      return "gitPullRequest";
    case "pr_changes_requested":
      return "pencil";
    default:
      return "gitCommit";
  }
}
