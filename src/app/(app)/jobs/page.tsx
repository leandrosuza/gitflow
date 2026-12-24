"use client";

import { useCallback, useMemo, useRef, useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { PageBanner } from "@/components/layout/page-banner";
import { Octicon } from "@/components/ui/octicon";
import { Button } from "@/components/ui/button";
import { toast } from "@/components/ui/toaster";
import { Badge } from "@/components/ui/badge";
import { Card } from "@/components/ui/card";
import { InfiniteScrollSentinel } from "@/components/ui/infinite-scroll-sentinel";
import {
  ClearFiltersButton,
  FilterBar,
  FilterDivider,
  FilterGroup,
  SearchInput,
} from "@/components/ui/filter-bar";
import { cn } from "@/lib/utils";
import { JOBS, type Job } from "@/lib/jobs";
import { canApplyToJob, formatLevels } from "@/lib/levels";
import {
  useSavedJobs,
  useAppliedJobs,
  toggleSavedJob,
  markJobApplied,
} from "@/lib/job-actions";

type WorkTypeFilter = "All" | Job["workType"];
type TypeFilter = "All" | Job["employmentType"];
type JobView = "all" | "saved" | "applied";

const JOB_VIEWS: JobView[] = ["all", "saved", "applied"];

const WORK_TYPES: WorkTypeFilter[] = ["All", "Remote", "Hybrid", "On-site"];
const TYPES: TypeFilter[] = ["All", "Full-time", "Part-time", "Contract", "Internship"];
const SENIORITIES: Job["seniority"][] = ["Junior", "Mid", "Senior", "Staff"];

function JobCard({ job }: { job: Job }) {
  const router = useRouter();
  const restricted = !canApplyToJob(job);
  const savedIds = useSavedJobs();
  const appliedIds = useAppliedJobs();
  const saved = savedIds.has(job.id);
  const applied = appliedIds.has(job.id);

  const handleSave = (e: React.MouseEvent) => {
    e.preventDefault();
    e.stopPropagation();
    toggleSavedJob(job.id);
    toast(saved ? "Job removed from saved." : "Job saved.");
  };

  const handleApply = (e: React.MouseEvent) => {
    e.preventDefault();
    e.stopPropagation();
    markJobApplied(job.id);
    toast(
      `Application sent for "${job.title}" — your GitFlow profile was shared as your CV.`
    );
  };

  return (
    <Card
      onClick={() => router.push(`/jobs/${job.id}`)}
      className="group relative flex cursor-pointer flex-col gap-4 p-5 transition-colors hover:border-accent/50"
    >
      <div className="flex items-start justify-between gap-4">
        <div className="flex items-center gap-3 min-w-0">
          <div className="flex h-11 w-11 shrink-0 items-center justify-center rounded-none border border-border bg-canvas-inset text-sm font-bold text-accent">
            {job.company.slice(0, 2).toUpperCase()}
          </div>
          <div className="min-w-0">
            <Link
              href={`/jobs/${job.id}`}
              className="block truncate text-sm font-semibold text-fg transition-colors group-hover:text-accent"
            >
              {job.title}
            </Link>
            <p className="truncate text-xs text-fg-muted">
              {job.company} · {job.location}
            </p>
          </div>
        </div>
        <div className="flex shrink-0 flex-col items-end gap-1.5">
          <Badge tone="accent">{job.workType}</Badge>
          {job.allowedLevels && (
            <Badge
              tone={restricted ? "danger" : "default"}
              title={`Allowed classifications: ${formatLevels(job.allowedLevels)}`}
            >
              <Octicon name="lock" className="h-3 w-3" />
              {restricted ? "Restricted" : `${formatLevels(job.allowedLevels)} only`}
            </Badge>
          )}
        </div>
      </div>

      <div className="flex flex-wrap items-center gap-x-4 gap-y-1 text-xs text-fg-muted">
        <span className="font-semibold text-success-fg">{job.salaryRange}</span>
        <span className="inline-flex items-center gap-1">
          <Octicon name="calendar" className="h-3.5 w-3.5" />
          {job.postedAt}
        </span>
        <span className="inline-flex items-center gap-1">
          <Octicon name="people" className="h-3.5 w-3.5" />
          {job.applicants} applicants
        </span>
      </div>

      <div className="flex flex-wrap gap-1.5">
        {job.tags.slice(0, 4).map((tag) => (
          <Badge key={tag} className="rounded-none border border-border bg-canvas-inset px-2 py-0.5 text-[10px]">
            {tag}
          </Badge>
        ))}
      </div>

      <div className="mt-auto flex items-center justify-between border-t border-border-muted pt-3">
        <span className="text-xs text-fg-muted">
          {job.employmentType} · {job.seniority}
        </span>
        <div className="flex items-center gap-1.5">
          <button
            type="button"
            onClick={handleSave}
            aria-label={saved ? "Unsave job" : "Save job"}
            className={cn(
              "inline-flex h-8 w-8 items-center justify-center rounded-none border transition-colors cursor-pointer",
              saved
                ? "border-accent/50 bg-accent/10 text-accent"
                : "border-border bg-panel text-fg-muted hover:border-border-emphasis hover:text-fg"
            )}
          >
            <Octicon name="bookmark" className="h-4 w-4" />
          </button>
          {restricted ? (
            <Button size="sm" variant="secondary" disabled>
              <Octicon name="lock" className="h-3.5 w-3.5" />
              Restricted
            </Button>
          ) : applied ? (
            <Button size="sm" variant="secondary" disabled>
              <Octicon name="check" className="h-3.5 w-3.5" />
              Applied
            </Button>
          ) : (
            <Button size="sm" onClick={handleApply}>
              Apply
            </Button>
          )}
        </div>
      </div>
    </Card>
  );
}

export default function JobsPage() {
  const [jobsList, setJobsList] = useState<Job[]>(JOBS);
  const batchRef = useRef(1);
  const [hasMore, setHasMore] = useState(true);
  const MAX_BATCHES = 4;

  const handleLoadMore = useCallback(() => {
    batchRef.current += 1;
    const nextBatch = batchRef.current;
    if (nextBatch >= MAX_BATCHES) setHasMore(false);
    setJobsList((curr) => [
      ...curr,
      ...JOBS.map((j, idx) => ({
        ...j,
        id: `${j.id}-batch-${nextBatch}-${idx}`,
      })),
    ]);
  }, []);

  const [query, setQuery] = useState("");
  const [workType, setWorkType] = useState<WorkTypeFilter>("All");
  const [type, setType] = useState<TypeFilter>("All");
  const [seniority, setSeniority] = useState<Job["seniority"] | "All">("All");
  const [view, setView] = useState<JobView>("all");
  const savedIds = useSavedJobs();
  const appliedIds = useAppliedJobs();

  const filteredJobs = useMemo(() => {
    const q = query.trim().toLowerCase();
    return jobsList.filter((job) => {
      const matchesQuery =
        !q ||
        job.title.toLowerCase().includes(q) ||
        job.company.toLowerCase().includes(q) ||
        job.location.toLowerCase().includes(q) ||
        job.tags.some((tag) => tag.toLowerCase().includes(q));
      const matchesView =
        view === "all" ||
        (view === "saved" && savedIds.has(job.id)) ||
        (view === "applied" && appliedIds.has(job.id));
      return (
        matchesQuery &&
        matchesView &&
        (workType === "All" || job.workType === workType) &&
        (type === "All" || job.employmentType === type) &&
        (seniority === "All" || job.seniority === seniority)
      );
    });
  }, [jobsList, query, workType, type, seniority, view, savedIds, appliedIds]);

  return (
    <div>
      <PageBanner
        eyebrow="Careers"
        title="Jobs"
        description="Discover open positions from companies on GitFlow and apply in one click."
      />

      <div className="mx-auto max-w-7xl space-y-8 px-6 py-8">
        {/* Search + filters toolbar */}
        <FilterBar>
          <SearchInput
            placeholder="Search jobs, companies, skills..."
            value={query}
            onChange={setQuery}
          />

          <FilterDivider />

          <FilterGroup
            label="Type"
            options={TYPES}
            value={type}
            onChange={setType}
          />
          <FilterGroup
            label="Location"
            options={WORK_TYPES}
            value={workType}
            onChange={setWorkType}
          />
          <FilterGroup
            label="Level"
            options={["All", ...SENIORITIES] as const}
            value={seniority}
            onChange={setSeniority}
          />

          <FilterDivider className="hidden lg:block" />

          <FilterGroup
            label="Show"
            options={JOB_VIEWS}
            value={view}
            onChange={setView}
          />

          <ClearFiltersButton
            visible={Boolean(
              query || workType !== "All" || type !== "All" || seniority !== "All"
            )}
            onClick={() => {
              setQuery("");
              setWorkType("All");
              setType("All");
              setSeniority("All");
            }}
          />
        </FilterBar>

        {/* Results */}
        <div className="flex items-center justify-between border-b border-border-muted pb-3">
          <h2 className="text-base font-semibold text-fg">
            {view === "saved"
              ? "Saved Jobs"
              : view === "applied"
              ? "Applied Jobs"
              : "Open Positions"}
          </h2>
          <span className="font-mono text-xs text-fg-muted tabular-nums">
            {filteredJobs.length} jobs
          </span>
        </div>

        {filteredJobs.length === 0 ? (
          <Card className="flex flex-col items-center justify-center border-dashed px-6 py-16 text-center">
            <Octicon name="briefcase" className="mb-3 h-8 w-8 text-fg-subtle" />
            <p className="text-sm font-medium text-fg">No jobs match your filters.</p>
            <p className="mt-1 text-xs text-fg-muted">
              Try adjusting your search or clearing the filters.
            </p>
            <Button
              variant="secondary"
              size="sm"
              className="mt-4"
              onClick={() => {
                setQuery("");
                setWorkType("All");
                setType("All");
                setSeniority("All");
              }}
            >
              Clear filters
            </Button>
          </Card>
        ) : (
          <>
          <div className="grid gap-5 md:grid-cols-2">
            {filteredJobs.map((job) => (
              <JobCard key={job.id} job={job} />
            ))}
          </div>

          {filteredJobs.length > 0 && (
            <InfiniteScrollSentinel
              onLoadMore={handleLoadMore}
              hasMore={hasMore}
              totalLoaded={filteredJobs.length}
              itemLabel="jobs"
            />
          )}
          </>
        )}
      </div>
    </div>
  );
}
