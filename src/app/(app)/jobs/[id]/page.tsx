"use client";

import { useState, use } from "react";
import Link from "next/link";
import { Octicon } from "@/components/ui/octicon";
import { Button, ButtonLink } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Card } from "@/components/ui/card";
import { toast } from "@/components/ui/toaster";
import { getJob } from "@/lib/jobs";
import {
  CURRENT_USER_LEVEL,
  canApplyToJob,
  formatLevels,
} from "@/lib/levels";
import {
  useSavedJobs,
  useAppliedJobs,
  toggleSavedJob,
  markJobApplied,
} from "@/lib/job-actions";

function Section({
  icon,
  title,
  children,
}: {
  icon: Parameters<typeof Octicon>[0]["name"];
  title: string;
  children: React.ReactNode;
}) {
  return (
    <section className="space-y-3">
      <h2 className="flex items-center gap-2 text-sm font-semibold uppercase tracking-wider text-fg">
        <Octicon name={icon} className="h-4 w-4 text-accent" />
        {title}
      </h2>
      {children}
    </section>
  );
}

export default function JobDetailPage({
  params,
}: {
  params: Promise<{ id: string }>;
}) {
  const { id } = use(params);
  const job = getJob(id);
  const restricted = job ? !canApplyToJob(job) : false;
  const savedIds = useSavedJobs();
  const appliedIds = useAppliedJobs();
  const [appliedNow, setAppliedNow] = useState(false);
  const [shareState, setShareState] = useState<"idle" | "copied">("idle");

  if (!job) {
    return (
      <div className="mx-auto max-w-3xl px-6 py-16">
        <Card className="flex flex-col items-center border-dashed px-6 py-20 text-center">
          <Octicon name="briefcase" className="mb-3 h-8 w-8 text-fg-subtle" />
          <h1 className="text-lg font-semibold uppercase tracking-wider text-fg">
            Job not found
          </h1>
          <p className="mt-2 max-w-sm text-sm text-fg-muted">
            This position may have been filled or the link is invalid.
          </p>
          <ButtonLink href="/jobs" variant="secondary" size="sm" className="mt-6">
            <Octicon name="arrowLeft" className="h-4 w-4" />
            Back to Jobs
          </ButtonLink>
        </Card>
      </div>
    );
  }

  const applied = appliedIds.has(id) || appliedNow;
  const saved = savedIds.has(id);

  const handleApply = () => {
    markJobApplied(id);
    setAppliedNow(true);
    toast(
      `Application sent! Your GitFlow profile was shared as your CV — the ${job.company} team will review it.`
    );
  };

  const handleShare = async () => {
    const url = `${window.location.origin}/jobs/${id}`;
    if (typeof navigator !== "undefined" && navigator.share) {
      try {
        await navigator.share({ title: job?.title ?? "Job", url });
      } catch {
        // user dismissed the share sheet
      }
      return;
    }
    try {
      await navigator.clipboard.writeText(url);
      setShareState("copied");
      setTimeout(() => setShareState("idle"), 2000);
    } catch {
      // clipboard unavailable
    }
  };

  const metaItems = [
    { icon: "location" as const, label: job.location },
    { icon: "briefcase" as const, label: `${job.employmentType} · ${job.seniority}` },
    { icon: "calendar" as const, label: `Posted ${job.postedAt}` },
  ];

  return (
    <div className="mx-auto max-w-6xl px-6 py-8">
      <div className="grid gap-8 lg:grid-cols-[minmax(0,1fr)_320px]">
        {/* Main content */}
        <main className="space-y-8 min-w-0">
          {/* Header */}
          <div className="space-y-4">
            <ButtonLink href="/jobs" variant="ghost" size="sm" className="-ml-2">
              <Octicon name="arrowLeft" className="h-4 w-4" />
              All jobs
            </ButtonLink>

            <div className="flex items-start gap-4">
              <div className="flex h-14 w-14 shrink-0 items-center justify-center rounded-none border border-border bg-canvas-inset text-lg font-bold text-accent">
                {job.company.slice(0, 2).toUpperCase()}
              </div>
              <div className="min-w-0">
                <h1 className="text-2xl font-bold text-fg sm:text-3xl">
                  {job.title}
                </h1>
                <p className="mt-1 text-sm text-fg-muted">
                  {job.company} · {job.location}
                </p>
              </div>
            </div>

            <div className="flex flex-wrap items-center gap-2">
              <Badge tone="accent">{job.workType}</Badge>
              <Badge>{job.employmentType}</Badge>
              <Badge>{job.seniority}</Badge>
              <Badge tone="success">{job.salaryRange}</Badge>
              {job.allowedLevels && (
                <Badge tone={restricted ? "danger" : "default"}>
                  <Octicon name="lock" className="h-3 w-3" />
                  {restricted
                    ? "Restricted"
                    : `${formatLevels(job.allowedLevels)} only`}
                </Badge>
              )}
            </div>

            {restricted && (
              <div className="flex items-start gap-3 rounded-none border border-danger/40 bg-danger/10 p-4">
                <Octicon name="lock" className="mt-0.5 h-5 w-5 shrink-0 text-danger-fg" />
                <div>
                  <p className="text-sm font-semibold text-danger-fg">
                    This job has a restriction rule for{" "}
                    {formatLevels(job.allowedLevels ?? [])} only.
                  </p>
                  <p className="mt-1 text-xs text-fg-muted">
                    You are currently classified as{" "}
                    <span className="font-semibold text-fg">
                      {CURRENT_USER_LEVEL}
                    </span>{" "}
                    and cannot apply for this position.
                  </p>
                </div>
              </div>
            )}

            <div className="flex flex-wrap gap-x-6 gap-y-2 text-xs text-fg-muted">
              {metaItems.map((item) => (
                <span key={item.label} className="inline-flex items-center gap-1.5">
                  <Octicon name={item.icon} className="h-3.5 w-3.5" />
                  {item.label}
                </span>
              ))}
              <span className="inline-flex items-center gap-1.5">
                <Octicon name="eye" className="h-3.5 w-3.5" />
                {job.views.toLocaleString("en-US")} views
              </span>
            </div>
          </div>

          {/* Description */}
          <Section icon="comment" title="About the role">
            <p className="text-sm leading-relaxed text-fg-muted">{job.description}</p>
          </Section>

          {/* Tags */}
          <div className="flex flex-wrap gap-1.5">
            {job.tags.map((tag) => (
              <Badge
                key={tag}
                className="rounded-none border border-border bg-canvas-inset px-2.5 py-1 text-[11px] text-fg"
              >
                {tag}
              </Badge>
            ))}
          </div>

          {/* Responsibilities */}
          {job.responsibilities.length > 0 && (
            <Section icon="checklist" title="What you'll do">
              <ul className="space-y-2">
                {job.responsibilities.map((item) => (
                  <li key={item} className="flex items-start gap-2.5 text-sm text-fg-muted">
                    <Octicon name="check" className="mt-0.5 h-4 w-4 shrink-0 text-success-fg" />
                    {item}
                  </li>
                ))}
              </ul>
            </Section>
          )}

          {/* Requirements */}
          {job.requirements.length > 0 && (
            <Section icon="checklist" title="Requirements">
              <ul className="space-y-2">
                {job.requirements.map((item) => (
                  <li key={item} className="flex items-start gap-2.5 text-sm text-fg-muted">
                    <Octicon name="check" className="mt-0.5 h-4 w-4 shrink-0 text-accent" />
                    {item}
                  </li>
                ))}
              </ul>
            </Section>
          )}

          {/* Benefits */}
          {job.benefits.length > 0 && (
            <Section icon="star" title="Benefits">
              <div className="flex flex-wrap gap-2">
                {job.benefits.map((benefit) => (
                  <Badge
                    key={benefit}
                    className="rounded-none border border-border bg-panel px-2.5 py-1 text-[11px] text-fg"
                  >
                    {benefit}
                  </Badge>
                ))}
              </div>
            </Section>
          )}

        </main>

        {/* Sidebar */}
        <aside className="space-y-4 lg:sticky lg:top-24 lg:self-start">
          <Card className="space-y-4 p-5">
            {restricted ? (
              <Button variant="secondary" className="w-full" disabled>
                <Octicon name="lock" className="h-4 w-4" />
                Restricted for your level
              </Button>
            ) : applied ? (
              <Button variant="secondary" className="w-full" disabled>
                <Octicon name="check" className="h-4 w-4" />
                Applied
              </Button>
            ) : (
              <>
                <Button className="w-full" onClick={handleApply}>
                  <Octicon name="send" className="h-4 w-4" />
                  Apply
                </Button>
                <p className="text-center text-[11px] leading-relaxed text-fg-subtle">
                  Your GitFlow profile will be shared as your CV.
                </p>
              </>
            )}
            <Button
              variant={saved ? "primary" : "secondary"}
              className="w-full"
              onClick={() => {
                toggleSavedJob(id);
                toast(saved ? "Job removed from saved." : "Job saved.");
              }}
            >
              <Octicon name="bookmark" className="h-4 w-4" />
              {saved ? "Saved" : "Save"}
            </Button>
            <Button variant="ghost" className="w-full" onClick={handleShare}>
              <Octicon name="share" className="h-4 w-4" />
              {shareState === "copied" ? "Link copied" : "Share"}
            </Button>
          </Card>

          <Card className="space-y-3 p-5">
            <h3 className="text-xs font-semibold uppercase tracking-wider text-fg-muted">
              Job details
            </h3>
            <dl className="space-y-2.5 text-sm">
              {[
                ["Company", job.company],
                ["Location", job.location],
                ["Work type", job.workType],
                ["Employment", job.employmentType],
                ["Seniority", job.seniority],
                ...(job.allowedLevels
                  ? [["Allowed levels", formatLevels(job.allowedLevels)]]
                  : []),
                ["Your level", CURRENT_USER_LEVEL],
                ["Salary", job.salaryRange],
                ["Applicants", String(job.applicants)],
                ["Posted", job.postedAt],
              ].map(([label, value]) => (
                <div key={label} className="flex items-center justify-between gap-3">
                  <dt className="text-fg-muted">{label}</dt>
                  <dd className="text-right font-medium text-fg">{value}</dd>
                </div>
              ))}
            </dl>
          </Card>

          <Card className="space-y-3 p-5">
            <h3 className="text-xs font-semibold uppercase tracking-wider text-fg-muted">
              About {job.company}
            </h3>
            <p className="text-sm leading-relaxed text-fg-muted">
              {job.company} is hiring on GitFlow. View the company profile to learn
              more about their team, open roles, and culture.
            </p>
            <Link
              href="/developers"
              className="inline-flex items-center gap-1 text-xs font-semibold text-accent hover:underline"
            >
              View company profile
              <Octicon name="chevronRight" className="h-3.5 w-3.5" />
            </Link>
          </Card>
        </aside>
      </div>
    </div>
  );
}
