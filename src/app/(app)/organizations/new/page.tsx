"use client";

import { useCallback, useEffect, useMemo, useState, type FormEvent } from "react";
import { useRouter } from "next/navigation";
import Link from "next/link";
import { BackButton } from "@/components/ui/back-button";
import { Button, ButtonLink } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Input } from "@/components/ui/input";
import { Octicon } from "@/components/ui/octicon";
import { toast } from "@/components/ui/toaster";
import { signOut } from "@/lib/actions/auth";
import { slugifyOrganizationName } from "@/lib/organizations-store";
import { cn, safeExternalUrl, safeMediaUrl } from "@/lib/utils";

interface GitHubOrgOption {
  id: number;
  login: string;
  name: string | null;
  description: string | null;
  avatar_url: string | null;
  blog: string | null;
  location: string | null;
  html_url: string;
  public_repos: number;
  role?: "admin" | "member" | null;
}

interface HandleCheckResult {
  valid: boolean;
  existsInGitFlow: boolean;
  githubStatus:
    | "available"
    | "admin_org"
    | "member_org"
    | "taken_other"
    | "unknown"
    | "invalid";
  githubOrg?: GitHubOrgOption;
}

interface FormErrors {
  name?: string;
  slug?: string;
  description?: string;
  website?: string;
  avatar?: string;
  coverImage?: string;
}

const SUGGESTED_TOPICS = [
  "TypeScript",
  "Open Source",
  "React",
  "Infrastructure",
  "Security",
  "Design Systems",
  "AI",
  "Rust",
];

const GITHUB_NEW_ORG_URL = "https://github.com/account/organizations/new?plan=free";

export default function NewOrganizationPage() {
  const router = useRouter();

  const [mode, setMode] = useState<"github_sync" | "gitflow">("github_sync");
  const [githubOrgs, setGithubOrgs] = useState<GitHubOrgOption[]>([]);
  const [loadingGithubOrgs, setLoadingGithubOrgs] = useState(true);
  const [missingOrgScope, setMissingOrgScope] = useState(false);
  const [selectedGithubLogin, setSelectedGithubLogin] = useState<string | null>(null);
  const [pushToGitHub, setPushToGitHub] = useState(true);

  const [name, setName] = useState("");
  const [slug, setSlug] = useState("");
  const [slugManuallyEdited, setSlugManuallyEdited] = useState(false);
  const [description, setDescription] = useState("");
  const [mission, setMission] = useState("");
  const [location, setLocation] = useState("");
  const [website, setWebsite] = useState("");
  const [topicsInput, setTopicsInput] = useState("");
  const [avatar, setAvatar] = useState("");
  const [coverImage, setCoverImage] = useState("");
  const [confirmedOwnership, setConfirmedOwnership] = useState(false);
  const [errors, setErrors] = useState<FormErrors>({});

  const [handleCheckState, setHandleCheckState] = useState<{
    slug: string;
    result: HandleCheckResult;
  } | null>(null);
  const [checkingHandle, setCheckingHandle] = useState(false);
  const [submitting, setSubmitting] = useState(false);
  const [submitError, setSubmitError] = useState<{
    message: string;
    needsReconnect?: boolean;
    notOnGitHub?: boolean;
  } | null>(null);

  const normalizedSlug = slugifyOrganizationName(slug);
  const handleCheck =
    normalizedSlug.length >= 2 && handleCheckState?.slug === normalizedSlug
      ? handleCheckState.result
      : null;

  const fetchGithubOrgsData = useCallback(async () => {
    try {
      const response = await fetch("/api/organizations/github", {
        cache: "no-store",
      });
      if (!response.ok) {
        return { orgs: [] as GitHubOrgOption[], missingScope: false };
      }
      const data = (await response.json()) as {
        orgs?: GitHubOrgOption[];
        missingScope?: boolean;
      };
      return {
        orgs: Array.isArray(data.orgs) ? data.orgs : [],
        missingScope: Boolean(data.missingScope),
      };
    } catch {
      return { orgs: [] as GitHubOrgOption[], missingScope: false };
    }
  }, []);

  const loadGithubOrgs = useCallback(async () => {
    setLoadingGithubOrgs(true);
    try {
      const result = await fetchGithubOrgsData();
      setGithubOrgs(result.orgs);
      setMissingOrgScope(result.missingScope);
    } finally {
      setLoadingGithubOrgs(false);
    }
  }, [fetchGithubOrgsData]);

  useEffect(() => {
    let active = true;
    fetchGithubOrgsData().then((result) => {
      if (!active) return;
      setGithubOrgs(result.orgs);
      setMissingOrgScope(result.missingScope);
      setLoadingGithubOrgs(false);
    });
    return () => {
      active = false;
    };
  }, [fetchGithubOrgsData]);

  // Debounced check against both GitFlow PostgreSQL and GitHub API
  useEffect(() => {
    if (!normalizedSlug || normalizedSlug.length < 2) {
      return;
    }

    const controller = new AbortController();
    const timer = window.setTimeout(async () => {
      setCheckingHandle(true);
      try {
        const res = await fetch(
          `/api/organizations/check?slug=${encodeURIComponent(normalizedSlug)}`,
          { cache: "no-store", signal: controller.signal },
        );
        if (res.ok) {
          const data = (await res.json()) as HandleCheckResult;
          setHandleCheckState({ slug: normalizedSlug, result: data });
        }
      } catch (err) {
        if (err instanceof DOMException && err.name === "AbortError") return;
      } finally {
        setCheckingHandle(false);
      }
    }, 350);

    return () => {
      window.clearTimeout(timer);
      controller.abort();
    };
  }, [normalizedSlug]);

  const applyGithubOrg = useCallback((org: GitHubOrgOption) => {
    setMode("github_sync");
    setSelectedGithubLogin(org.login);
    setSlugManuallyEdited(true);
    setSlug(org.login.toLowerCase());
    setName(org.name || org.login);
    setDescription(
      org.description?.trim() ||
        `Engineering organization @${org.login} synchronized with GitHub.`,
    );
    setLocation(org.location ?? "");
    setWebsite(org.blog ?? "");
    setAvatar(org.avatar_url ?? "");
    setPushToGitHub(org.role === "admin");
    setConfirmedOwnership(true);
    setErrors({});
    setSubmitError(null);
  }, []);

  const parsedTopics = useMemo(
    () =>
      Array.from(
        new Set(
          topicsInput
            .split(",")
            .map((topic) => topic.trim())
            .filter(Boolean),
        ),
      ).slice(0, 8),
    [topicsInput],
  );

  const previewAvatar = safeMediaUrl(avatar.trim());
  const previewCover = safeMediaUrl(coverImage.trim());
  const previewWebsite = safeExternalUrl(website.trim());

  const handleNameChange = (value: string) => {
    setName(value);
    if (!slugManuallyEdited) {
      setSlug(slugifyOrganizationName(value));
    }
    if (errors.name) {
      setErrors((prev) => ({ ...prev, name: undefined }));
    }
  };

  const handleSlugChange = (value: string) => {
    setSlugManuallyEdited(true);
    setSelectedGithubLogin(null);
    setSlug(
      value
        .toLowerCase()
        .replace(/[^a-z0-9\s-]/g, "")
        .replace(/\s+/g, "-"),
    );
    if (errors.slug) {
      setErrors((prev) => ({ ...prev, slug: undefined }));
    }
    setSubmitError(null);
  };

  const handleAddTopic = (topic: string) => {
    if (parsedTopics.some((t) => t.toLowerCase() === topic.toLowerCase())) {
      return;
    }
    const next = [...parsedTopics, topic].slice(0, 8);
    setTopicsInput(next.join(", "));
  };

  const handleVerifySlugOnGitHub = async () => {
    if (!normalizedSlug || normalizedSlug.length < 2) {
      setErrors((prev) => ({
        ...prev,
        slug: "Enter the organization handle you created on GitHub first.",
      }));
      return;
    }

    setCheckingHandle(true);
    setSubmitError(null);
    try {
      const res = await fetch(
        `/api/organizations/check?slug=${encodeURIComponent(normalizedSlug)}`,
        { cache: "no-store" },
      );
      if (!res.ok) return;
      const data = (await res.json()) as HandleCheckResult;
      setHandleCheckState({ slug: normalizedSlug, result: data });

      if (data.githubOrg && (data.githubStatus === "admin_org" || data.githubStatus === "member_org")) {
        applyGithubOrg(data.githubOrg);
        toast(`Loaded @${data.githubOrg.login} from GitHub.`);
      } else if (data.githubStatus === "available") {
        toast(`@${normalizedSlug} is not on GitHub yet. Create it on GitHub first, then verify again.`);
      } else if (data.githubStatus === "taken_other") {
        toast(`@${normalizedSlug} already belongs to another account on GitHub.`);
      }
      void loadGithubOrgs();
    } finally {
      setCheckingHandle(false);
    }
  };

  const validate = (): FormErrors => {
    const nextErrors: FormErrors = {};
    const cleanName = name.trim();
    const cleanDesc = description.trim();
    const cleanWebsite = website.trim();
    const cleanAvatar = avatar.trim();
    const cleanCover = coverImage.trim();

    if (cleanName.length < 2) {
      nextErrors.name = "Organization name must be at least 2 characters.";
    }

    if (!normalizedSlug || normalizedSlug.length < 2) {
      nextErrors.slug = "Choose a valid URL handle (letters, numbers, hyphens).";
    } else if (mode === "gitflow" && handleCheck?.existsInGitFlow) {
      nextErrors.slug = `The handle "@${normalizedSlug}" already exists in GitFlow.`;
    }

    if (cleanDesc.length < 10) {
      nextErrors.description =
        "Write a brief description (at least 10 characters).";
    }

    if (cleanWebsite && !safeExternalUrl(cleanWebsite)) {
      nextErrors.website = "Enter a valid http:// or https:// URL.";
    }

    if (cleanAvatar && !safeMediaUrl(cleanAvatar)) {
      nextErrors.avatar = "Enter a valid http:// or https:// image URL.";
    }

    if (cleanCover && !safeMediaUrl(cleanCover)) {
      nextErrors.coverImage = "Enter a valid http:// or https:// image URL.";
    }

    return nextErrors;
  };

  const handleSubmit = async (e: FormEvent) => {
    e.preventDefault();
    setSubmitError(null);

    const nextErrors = validate();
    if (Object.keys(nextErrors).length > 0) {
      setErrors(nextErrors);
      return;
    }

    if (!confirmedOwnership) {
      toast("Confirm the organization terms to continue.");
      return;
    }

    setSubmitting(true);
    try {
      const response = await fetch("/api/organizations", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          mode,
          name: name.trim(),
          slug: normalizedSlug,
          description: description.trim(),
          mission: mission.trim(),
          location: location.trim(),
          website: website.trim(),
          topics: parsedTopics,
          avatar: avatar.trim(),
          coverImage: coverImage.trim(),
          pushToGitHub: mode === "github_sync" && pushToGitHub,
        }),
      });

      const payload = (await response.json().catch(() => null)) as {
        error?: string;
        code?: string;
        organization?: { slug: string; name: string };
        githubSynced?: boolean;
        githubUpdated?: boolean;
      } | null;

      if (!response.ok || !payload?.organization) {
        setSubmitError({
          message: payload?.error || "Failed to save organization.",
          needsReconnect: payload?.code === "missing_scope",
          notOnGitHub: payload?.code === "not_on_github",
        });
        return;
      }

      toast(
        payload.githubSynced
          ? payload.githubUpdated
            ? `Organization "${payload.organization.name}" synced and updated on GitHub.`
            : `Organization "${payload.organization.name}" synced from GitHub.`
          : `Organization "${payload.organization.name}" created in GitFlow.`,
      );
      router.push(
        `/organizations/${encodeURIComponent(payload.organization.slug)}`,
      );
      router.refresh();
    } catch {
      setSubmitError({
        message: "Network error while creating organization.",
      });
    } finally {
      setSubmitting(false);
    }
  };

  const handleReconnect = async () => {
    await signOut();
  };

  return (
    <div className="min-h-screen bg-bg">
      <div className="border-b border-border-muted bg-panel">
        <div className="mx-auto max-w-6xl px-6 py-8">
          <div className="mb-5">
            <BackButton
              fallbackHref="/organizations"
              fallbackLabel="Back to Organizations"
            />
          </div>

          <div className="flex flex-col gap-3 sm:flex-row sm:items-end sm:justify-between">
            <div className="space-y-2">
              <p className="font-mono text-xs uppercase tracking-widest text-accent">
                Organizations · GitHub Sync
              </p>
              <h1 className="text-2xl font-bold tracking-tight text-fg sm:text-3xl">
                Set up your organization
              </h1>
              <p className="max-w-2xl text-sm leading-relaxed text-fg-muted">
                Sync an organization with your GitHub account or create one in
                GitFlow. Updates to name, description, location, and website can
                be pushed directly to GitHub.
              </p>
            </div>
            <div className="flex shrink-0 items-center gap-2 text-xs text-fg-subtle">
              <Octicon name="organization" className="h-4 w-4 text-fg-muted" />
              <span>GitHub + GitFlow sync</span>
            </div>
          </div>
        </div>
      </div>

      <form
        onSubmit={handleSubmit}
        noValidate
        className="mx-auto max-w-6xl px-6 py-8"
      >
        <div className="grid gap-8 lg:grid-cols-[minmax(0,1fr)_340px]">
          <div className="space-y-6">
            {/* GitHub Sync & Import Section */}
            <section className="space-y-4 rounded-none border border-border-muted bg-panel p-6">
              <div className="flex flex-wrap items-start justify-between gap-3 border-b border-border-muted pb-4">
                <div>
                  <div className="flex items-center gap-2">
                    <Octicon name="markGithub" className="h-4 w-4 text-fg" />
                    <h2 className="text-base font-semibold text-fg">
                      GitHub Organization Sync
                    </h2>
                  </div>
                  <p className="mt-1 text-xs text-fg-muted">
                    Import an existing GitHub organization, or create one on
                    GitHub first and sync it here immediately.
                  </p>
                </div>

                <div className="flex flex-wrap items-center gap-2">
                  <Button
                    type="button"
                    variant="secondary"
                    size="sm"
                    onClick={() => void loadGithubOrgs()}
                    disabled={loadingGithubOrgs}
                  >
                    <Octicon name="sync" className="h-3.5 w-3.5" />
                    {loadingGithubOrgs ? "Loading..." : "Refresh"}
                  </Button>
                  <a
                    href={GITHUB_NEW_ORG_URL}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="inline-flex items-center gap-1.5 rounded-none border border-accent/50 bg-accent/10 px-3 py-1.5 text-xs font-semibold uppercase tracking-wider text-accent transition-colors hover:bg-accent/20"
                  >
                    <Octicon name="plus" className="h-3.5 w-3.5" />
                    Create on GitHub ↗
                  </a>
                </div>
              </div>

              <div className="rounded-none border border-border-muted bg-canvas-inset p-3.5 text-xs leading-relaxed text-fg-muted">
                <strong className="text-fg">How GitHub creation works:</strong>{" "}
                GitHub.com requires completing plan confirmation on GitHub
                itself to register a new organization (GitHub&apos;s public API
                does not allow third-party apps to run <code className="text-fg">POST /orgs</code>).
                Click <strong className="text-fg">Create on GitHub ↗</strong> to
                register the handle on GitHub, then click{" "}
                <strong className="text-fg">Refresh</strong> or{" "}
                <strong className="text-fg">Verify &amp; Sync</strong> below to
                import it and synchronize profile changes.
              </div>

              <div className="grid grid-cols-1 gap-2 sm:grid-cols-2">
                <button
                  type="button"
                  onClick={() => setMode("github_sync")}
                  className={cn(
                    "cursor-pointer rounded-none border p-3 text-left transition-colors",
                    mode === "github_sync"
                      ? "border-accent bg-accent/10"
                      : "border-border-muted bg-canvas-inset hover:border-border",
                  )}
                >
                  <div className="flex items-center justify-between gap-2">
                    <span className="text-xs font-semibold uppercase tracking-wider text-fg">
                      Sync with GitHub
                    </span>
                    {mode === "github_sync" && (
                      <Octicon name="check" className="h-3.5 w-3.5 text-accent" />
                    )}
                  </div>
                  <p className="mt-1 text-[11px] text-fg-muted">
                    Links to github.com/@handle, imports metadata &amp; pushes edits via GitHub API.
                  </p>
                </button>

                <button
                  type="button"
                  onClick={() => {
                    setMode("gitflow");
                    setSelectedGithubLogin(null);
                  }}
                  className={cn(
                    "cursor-pointer rounded-none border p-3 text-left transition-colors",
                    mode === "gitflow"
                      ? "border-accent bg-accent/10"
                      : "border-border-muted bg-canvas-inset hover:border-border",
                  )}
                >
                  <div className="flex items-center justify-between gap-2">
                    <span className="text-xs font-semibold uppercase tracking-wider text-fg">
                      GitFlow Workspace Only
                    </span>
                    {mode === "gitflow" && (
                      <Octicon name="check" className="h-3.5 w-3.5 text-accent" />
                    )}
                  </div>
                  <p className="mt-1 text-[11px] text-fg-muted">
                    Creates the organization immediately in GitFlow without requiring a GitHub org first.
                  </p>
                </button>
              </div>

              {missingOrgScope && (
                <div className="flex flex-wrap items-center justify-between gap-3 rounded-none border border-attention/50 bg-attention/10 p-3.5">
                  <div className="space-y-0.5">
                    <p className="text-xs font-semibold text-fg">
                      GitHub organization permissions required
                    </p>
                    <p className="text-[11px] text-fg-muted">
                      Reconnect your GitHub session to grant{" "}
                      <code className="text-fg">admin:org</code> permission to
                      list and update organizations.
                    </p>
                  </div>
                  <Button
                    type="button"
                    size="sm"
                    variant="secondary"
                    onClick={() => void handleReconnect()}
                  >
                    Reconnect GitHub
                  </Button>
                </div>
              )}

              {loadingGithubOrgs ? (
                <p className="text-xs text-fg-muted">
                  Loading your GitHub organizations...
                </p>
              ) : githubOrgs.length > 0 ? (
                <div className="space-y-2">
                  <p className="text-[11px] font-semibold uppercase tracking-wider text-fg-subtle">
                    Your GitHub organizations ({githubOrgs.length})
                  </p>
                  <div className="grid gap-2.5 sm:grid-cols-2">
                    {githubOrgs.map((org) => {
                      const isSelected = selectedGithubLogin === org.login;
                      return (
                        <button
                          key={org.id}
                          type="button"
                          onClick={() => applyGithubOrg(org)}
                          className={cn(
                            "flex cursor-pointer items-center gap-3 rounded-none border p-3 text-left transition-colors",
                            isSelected
                              ? "border-accent bg-accent/10"
                              : "border-border-muted bg-canvas-inset hover:border-border-emphasis",
                          )}
                        >
                          {org.avatar_url ? (
                            <img
                              src={org.avatar_url}
                              alt={org.login}
                              referrerPolicy="no-referrer"
                              className="h-9 w-9 shrink-0 rounded-none border border-border-muted object-cover"
                            />
                          ) : (
                            <div className="flex h-9 w-9 shrink-0 items-center justify-center rounded-none border border-border-muted bg-panel">
                              <Octicon name="organization" className="h-4 w-4 text-fg-muted" />
                            </div>
                          )}
                          <div className="min-w-0 flex-1">
                            <div className="flex items-center gap-1.5">
                              <span className="truncate text-xs font-semibold text-fg">
                                {org.name || org.login}
                              </span>
                              {org.role === "admin" && (
                                <Badge tone="accent" className="text-[10px]">
                                  Owner
                                </Badge>
                              )}
                            </div>
                            <p className="truncate font-mono text-[11px] text-fg-muted">
                              @{org.login} · {org.public_repos} repos
                            </p>
                          </div>
                        </button>
                      );
                    })}
                  </div>
                </div>
              ) : (
                !missingOrgScope && (
                  <p className="text-xs text-fg-subtle">
                    No GitHub organizations found on your account yet. Use{" "}
                    <strong className="text-fg-muted">Create on GitHub ↗</strong>{" "}
                    and click <strong className="text-fg-muted">Refresh</strong>,
                    or type any organization handle you created below.
                  </p>
                )
              )}
            </section>

            {/* Section 1: Identity */}
            <section className="space-y-5 rounded-none border border-border-muted bg-panel p-6">
              <div className="border-b border-border-muted pb-4">
                <h2 className="text-base font-semibold text-fg">
                  Organization identity
                </h2>
                <p className="mt-1 text-xs text-fg-muted">
                  Choose the name and handle developers will see across GitFlow
                  and GitHub.
                </p>
              </div>

              <div className="grid gap-5 sm:grid-cols-2">
                <div className="space-y-1.5">
                  <label
                    htmlFor="org-name"
                    className="block text-xs font-semibold uppercase tracking-wider text-fg"
                  >
                    Organization account name{" "}
                    <span className="text-danger-fg">*</span>
                  </label>
                  <Input
                    id="org-name"
                    type="text"
                    required
                    placeholder="e.g., Acme Engineering"
                    value={name}
                    onChange={(e) => handleNameChange(e.target.value)}
                    className="h-10 text-sm"
                  />
                  {errors.name ? (
                    <p className="text-xs text-danger-fg">{errors.name}</p>
                  ) : (
                    <p className="text-xs text-fg-subtle">
                      This will be your organization&apos;s display name.
                    </p>
                  )}
                </div>

                <div className="space-y-1.5">
                  <div className="flex items-center justify-between gap-2">
                    <label
                      htmlFor="org-slug"
                      className="block text-xs font-semibold uppercase tracking-wider text-fg"
                    >
                      URL handle <span className="text-danger-fg">*</span>
                    </label>
                    <button
                      type="button"
                      onClick={() => void handleVerifySlugOnGitHub()}
                      disabled={checkingHandle || !normalizedSlug}
                      className="cursor-pointer font-mono text-[11px] font-semibold text-accent hover:underline disabled:cursor-not-allowed disabled:opacity-50"
                    >
                      {checkingHandle ? "Checking..." : "Verify on GitHub"}
                    </button>
                  </div>
                  <Input
                    id="org-slug"
                    type="text"
                    required
                    placeholder="e.g., acme-engineering"
                    value={slug}
                    onChange={(e) => handleSlugChange(e.target.value)}
                    className="h-10 font-mono text-sm"
                  />
                  {errors.slug ? (
                    <p className="text-xs text-danger-fg">{errors.slug}</p>
                  ) : handleCheck?.existsInGitFlow && mode === "gitflow" ? (
                    <p className="text-xs text-danger-fg">
                      Already registered in GitFlow. Switch to Sync with GitHub
                      if you want to update it.
                    </p>
                  ) : handleCheck?.githubStatus === "admin_org" ||
                    handleCheck?.githubStatus === "member_org" ? (
                    <p className="text-xs text-success-fg">
                      Found on GitHub under your account (@{normalizedSlug}) — ready to sync!
                    </p>
                  ) : handleCheck?.githubStatus === "taken_other" ? (
                    <p className="text-xs text-attention">
                      @{normalizedSlug} is already used by another account on GitHub.
                    </p>
                  ) : handleCheck?.githubStatus === "available" ? (
                    <p className="text-xs text-success-fg">
                      Handle @{normalizedSlug} is available on GitHub &amp; GitFlow.
                    </p>
                  ) : (
                    <p className="truncate font-mono text-[11px] text-fg-subtle">
                      gitflow.dev/organizations/
                      <span className="text-fg-muted">
                        {normalizedSlug || "your-org"}
                      </span>
                    </p>
                  )}
                </div>
              </div>

              {mode === "github_sync" && (
                <label className="flex cursor-pointer items-start gap-2.5 rounded-none border border-border-muted bg-canvas-inset p-3">
                  <input
                    type="checkbox"
                    checked={pushToGitHub}
                    onChange={(e) => setPushToGitHub(e.target.checked)}
                    className="mt-0.5 h-4 w-4 shrink-0 cursor-pointer accent-accent"
                  />
                  <span className="text-xs leading-relaxed text-fg-muted">
                    Push <strong className="text-fg">name, description, location, and website</strong>{" "}
                    directly to GitHub (<code className="text-fg">PATCH /orgs/{normalizedSlug || "org"}</code>). Requires you to be an organization Owner on GitHub.
                  </span>
                </label>
              )}

              <div className="space-y-1.5">
                <div className="flex items-center justify-between gap-2">
                  <label
                    htmlFor="org-description"
                    className="block text-xs font-semibold uppercase tracking-wider text-fg"
                  >
                    Description <span className="text-danger-fg">*</span>
                  </label>
                  <span className="font-mono text-[11px] text-fg-subtle tabular-nums">
                    {description.length}/200
                  </span>
                </div>
                <textarea
                  id="org-description"
                  required
                  maxLength={200}
                  rows={3}
                  placeholder="Briefly describe what your organization builds and maintains..."
                  value={description}
                  onChange={(e) => {
                    setDescription(e.target.value);
                    if (errors.description) {
                      setErrors((prev) => ({
                        ...prev,
                        description: undefined,
                      }));
                    }
                  }}
                  className="w-full resize-none rounded-none border border-border bg-canvas-inset px-3 py-2 text-sm text-fg placeholder:text-fg-subtle focus:border-accent focus:outline-none focus:ring-1 focus:ring-accent"
                />
                {errors.description && (
                  <p className="text-xs text-danger-fg">{errors.description}</p>
                )}
              </div>

              <div className="space-y-1.5">
                <label
                  htmlFor="org-mission"
                  className="block text-xs font-semibold uppercase tracking-wider text-fg"
                >
                  Mission statement{" "}
                  <span className="font-normal normal-case tracking-normal text-fg-subtle">
                    (optional)
                  </span>
                </label>
                <textarea
                  id="org-mission"
                  rows={3}
                  placeholder="Share your engineering principles, roadmap goals, or how contributors can participate..."
                  value={mission}
                  onChange={(e) => setMission(e.target.value)}
                  className="w-full resize-none rounded-none border border-border bg-canvas-inset px-3 py-2 text-sm text-fg placeholder:text-fg-subtle focus:border-accent focus:outline-none focus:ring-1 focus:ring-accent"
                />
                <p className="text-xs text-fg-subtle">
                  Displayed on the organization&apos;s About tab. Defaults to
                  your description if left blank.
                </p>
              </div>
            </section>

            {/* Section 2: Details & Topics */}
            <section className="space-y-5 rounded-none border border-border-muted bg-panel p-6">
              <div className="border-b border-border-muted pb-4">
                <h2 className="text-base font-semibold text-fg">
                  Profile &amp; discovery
                </h2>
                <p className="mt-1 text-xs text-fg-muted">
                  Location and website synchronize with GitHub when synced.
                </p>
              </div>

              <div className="grid gap-5 sm:grid-cols-2">
                <div className="space-y-1.5">
                  <label
                    htmlFor="org-location"
                    className="block text-xs font-semibold uppercase tracking-wider text-fg"
                  >
                    Location{" "}
                    <span className="font-normal normal-case tracking-normal text-fg-subtle">
                      (optional)
                    </span>
                  </label>
                  <Input
                    id="org-location"
                    type="text"
                    placeholder="e.g., São Paulo, Brazil or Remote"
                    value={location}
                    onChange={(e) => setLocation(e.target.value)}
                    className="h-10 text-sm"
                  />
                </div>

                <div className="space-y-1.5">
                  <label
                    htmlFor="org-website"
                    className="block text-xs font-semibold uppercase tracking-wider text-fg"
                  >
                    Website{" "}
                    <span className="font-normal normal-case tracking-normal text-fg-subtle">
                      (optional)
                    </span>
                  </label>
                  <Input
                    id="org-website"
                    type="url"
                    placeholder="https://example.org"
                    value={website}
                    onChange={(e) => {
                      setWebsite(e.target.value);
                      if (errors.website) {
                        setErrors((prev) => ({ ...prev, website: undefined }));
                      }
                    }}
                    className="h-10 text-sm"
                  />
                  {errors.website && (
                    <p className="text-xs text-danger-fg">{errors.website}</p>
                  )}
                </div>
              </div>

              <div className="space-y-2.5">
                <label
                  htmlFor="org-topics"
                  className="block text-xs font-semibold uppercase tracking-wider text-fg"
                >
                  Focus topics{" "}
                  <span className="font-normal normal-case tracking-normal text-fg-subtle">
                    (comma-separated, up to 8)
                  </span>
                </label>
                <Input
                  id="org-topics"
                  type="text"
                  placeholder="TypeScript, Open Source, Cloud Native"
                  value={topicsInput}
                  onChange={(e) => setTopicsInput(e.target.value)}
                  className="h-10 text-sm"
                />
                <div className="flex flex-wrap gap-1.5">
                  {SUGGESTED_TOPICS.map((topic) => {
                    const active = parsedTopics.some(
                      (t) => t.toLowerCase() === topic.toLowerCase(),
                    );
                    return (
                      <button
                        key={topic}
                        type="button"
                        onClick={() => handleAddTopic(topic)}
                        disabled={active}
                        className="cursor-pointer rounded-none border border-border-muted bg-canvas-inset px-2 py-1 text-[11px] font-medium text-fg-muted transition-colors hover:border-accent hover:text-accent disabled:cursor-default disabled:border-accent/40 disabled:text-accent"
                      >
                        {active ? `✓ ${topic}` : `+ ${topic}`}
                      </button>
                    );
                  })}
                </div>
              </div>
            </section>

            {/* Section 3: Branding */}
            <section className="space-y-5 rounded-none border border-border-muted bg-panel p-6">
              <div className="border-b border-border-muted pb-4">
                <h2 className="text-base font-semibold text-fg">
                  Branding &amp; media
                </h2>
                <p className="mt-1 text-xs text-fg-muted">
                  GitHub organization avatars are imported automatically when
                  syncing. Add custom URLs here if desired.
                </p>
              </div>

              <div className="grid gap-5 sm:grid-cols-2">
                <div className="space-y-1.5">
                  <label
                    htmlFor="org-avatar"
                    className="block text-xs font-semibold uppercase tracking-wider text-fg"
                  >
                    Avatar URL{" "}
                    <span className="font-normal normal-case tracking-normal text-fg-subtle">
                      (optional)
                    </span>
                  </label>
                  <Input
                    id="org-avatar"
                    type="url"
                    placeholder="https://avatars.githubusercontent.com/..."
                    value={avatar}
                    onChange={(e) => {
                      setAvatar(e.target.value);
                      if (errors.avatar) {
                        setErrors((prev) => ({ ...prev, avatar: undefined }));
                      }
                    }}
                    className="h-10 text-sm"
                  />
                  {errors.avatar && (
                    <p className="text-xs text-danger-fg">{errors.avatar}</p>
                  )}
                </div>

                <div className="space-y-1.5">
                  <label
                    htmlFor="org-cover"
                    className="block text-xs font-semibold uppercase tracking-wider text-fg"
                  >
                    Cover banner URL{" "}
                    <span className="font-normal normal-case tracking-normal text-fg-subtle">
                      (optional)
                    </span>
                  </label>
                  <Input
                    id="org-cover"
                    type="url"
                    placeholder="https://images.example.com/banner.jpg"
                    value={coverImage}
                    onChange={(e) => {
                      setCoverImage(e.target.value);
                      if (errors.coverImage) {
                        setErrors((prev) => ({
                          ...prev,
                          coverImage: undefined,
                        }));
                      }
                    }}
                    className="h-10 text-sm"
                  />
                  {errors.coverImage && (
                    <p className="text-xs text-danger-fg">
                      {errors.coverImage}
                    </p>
                  )}
                </div>
              </div>
            </section>

            {/* Section 4: Confirmation & Actions */}
            <section className="space-y-5 rounded-none border border-border-muted bg-panel p-6">
              {submitError && (
                <div className="flex flex-wrap items-center justify-between gap-3 rounded-none border border-danger-fg/40 bg-danger-fg/10 p-3.5 text-xs text-fg">
                  <p>{submitError.message}</p>
                  <div className="flex items-center gap-2">
                    {submitError.needsReconnect && (
                      <Button
                        type="button"
                        size="sm"
                        variant="secondary"
                        onClick={() => void handleReconnect()}
                      >
                        Reconnect GitHub
                      </Button>
                    )}
                    {submitError.notOnGitHub && (
                      <a
                        href={GITHUB_NEW_ORG_URL}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="inline-flex items-center gap-1 rounded-none border border-accent px-2.5 py-1 text-xs font-semibold text-accent hover:bg-accent/10"
                      >
                        Create on GitHub ↗
                      </a>
                    )}
                  </div>
                </div>
              )}

              <label className="flex cursor-pointer items-start gap-3">
                <input
                  type="checkbox"
                  checked={confirmedOwnership}
                  onChange={(e) => setConfirmedOwnership(e.target.checked)}
                  className="mt-0.5 h-4 w-4 shrink-0 cursor-pointer accent-accent"
                />
                <span className="text-xs leading-relaxed text-fg-muted">
                  I confirm that I am authorized to manage this organization and
                  save it to GitFlow
                  {mode === "github_sync" ? " synchronized with GitHub" : ""}.
                </span>
              </label>

              <div className="flex flex-wrap items-center justify-between gap-3 border-t border-border-muted pt-5">
                <p className="text-xs text-fg-subtle">
                  Fields marked <span className="text-danger-fg">*</span> are
                  required.
                </p>
                <div className="flex items-center gap-3">
                  <ButtonLink href="/organizations" variant="secondary">
                    Cancel
                  </ButtonLink>
                  <Button
                    type="submit"
                    disabled={!confirmedOwnership || submitting}
                  >
                    <Octicon
                      name={mode === "github_sync" ? "sync" : "plus"}
                      className="h-4 w-4"
                    />
                    {submitting
                      ? "Saving..."
                      : mode === "github_sync"
                        ? "Verify & Sync Organization"
                        : "Create in GitFlow"}
                  </Button>
                </div>
              </div>
            </section>
          </div>

          {/* Right column: Live Preview */}
          <aside className="space-y-5 lg:sticky lg:top-24 lg:self-start">
            <div className="overflow-hidden rounded-none border border-border bg-panel">
              <div className="border-b border-border-muted bg-canvas-inset px-4 py-2.5">
                <p className="font-mono text-[11px] font-semibold uppercase tracking-wider text-fg-muted">
                  Live preview
                </p>
              </div>

              <div className="relative h-28 overflow-hidden border-b border-border-muted bg-gradient-to-br from-accent-emphasis/25 via-canvas-inset to-panel">
                {previewCover && (
                  <img
                    src={previewCover}
                    alt="Cover preview"
                    referrerPolicy="no-referrer"
                    className="h-full w-full object-cover"
                  />
                )}
                <div className="absolute inset-0 bg-gradient-to-t from-panel/90 to-transparent" />
              </div>

              <div className="-mt-8 space-y-3.5 p-5">
                <div className="flex items-end justify-between gap-3">
                  <div className="relative flex h-16 w-16 shrink-0 items-center justify-center overflow-hidden rounded-none border-2 border-border bg-canvas-inset">
                    {previewAvatar ? (
                      <img
                        src={previewAvatar}
                        alt="Avatar preview"
                        referrerPolicy="no-referrer"
                        className="h-full w-full object-cover"
                      />
                    ) : (
                      <span className="text-2xl font-bold text-accent">
                        {(name.trim() || "O").charAt(0).toUpperCase()}
                      </span>
                    )}
                  </div>
                  <div className="flex shrink-0 items-center gap-1.5">
                    {mode === "github_sync" && (
                      <Badge tone="accent" className="text-[11px]">
                        GitHub Sync
                      </Badge>
                    )}
                    <Badge className="text-[11px]">Nova</Badge>
                  </div>
                </div>

                <div className="min-w-0">
                  <h3 className="truncate text-sm font-semibold uppercase tracking-wider text-fg">
                    {name.trim() || "Organization Name"}
                  </h3>
                  <p className="truncate font-mono text-xs text-fg-muted">
                    @{normalizedSlug || "your-org"}
                  </p>
                </div>

                <p className="line-clamp-3 text-xs leading-relaxed text-fg-muted">
                  {description.trim() ||
                    "Your organization description will appear here on the directory card, your GitFlow profile, and GitHub."}
                </p>

                <div className="flex flex-wrap gap-1.5">
                  {(parsedTopics.length > 0 ? parsedTopics : ["Open Source"])
                    .slice(0, 3)
                    .map((topic) => (
                      <Badge
                        key={topic}
                        className="rounded-none border border-border bg-canvas-inset px-2 py-0.5 text-[10px]"
                      >
                        {topic}
                      </Badge>
                    ))}
                  {parsedTopics.length > 3 && (
                    <Badge className="rounded-none border border-border bg-canvas-inset px-2 py-0.5 text-[10px]">
                      +{parsedTopics.length - 3}
                    </Badge>
                  )}
                </div>

                <div className="space-y-1.5 border-t border-border-muted pt-3 text-xs text-fg-muted">
                  <div className="flex items-center gap-2">
                    <Octicon
                      name="location"
                      className="h-3.5 w-3.5 shrink-0 text-fg-subtle"
                    />
                    <span className="truncate">
                      {location.trim() || "Remote"}
                    </span>
                  </div>
                  {previewWebsite && (
                    <div className="flex items-center gap-2">
                      <Octicon
                        name="link"
                        className="h-3.5 w-3.5 shrink-0 text-fg-subtle"
                      />
                      <span className="truncate text-accent">
                        {previewWebsite.replace(/^https?:\/\//, "")}
                      </span>
                    </div>
                  )}
                </div>
              </div>
            </div>

            <div className="space-y-3 rounded-none border border-border-muted bg-panel p-5">
              <h3 className="text-xs font-semibold uppercase tracking-wider text-fg">
                Setup summary
              </h3>
              <dl className="space-y-2.5 text-xs">
                <div className="flex items-center justify-between gap-2">
                  <dt className="text-fg-muted">Mode</dt>
                  <dd className="font-medium text-fg">
                    {mode === "github_sync" ? "GitHub Sync + DB" : "GitFlow DB"}
                  </dd>
                </div>
                <div className="flex items-center justify-between gap-2">
                  <dt className="text-fg-muted">Storage</dt>
                  <dd className="font-medium text-fg">PostgreSQL (Profile synced)</dd>
                </div>
                <div className="flex items-start justify-between gap-2">
                  <dt className="shrink-0 text-fg-muted">GitFlow URL</dt>
                  <dd className="truncate text-right font-mono text-[11px] text-accent">
                    /organizations/{normalizedSlug || "your-org"}
                  </dd>
                </div>
                {mode === "github_sync" && (
                  <div className="flex items-start justify-between gap-2">
                    <dt className="shrink-0 text-fg-muted">GitHub URL</dt>
                    <dd className="truncate text-right font-mono text-[11px] text-fg-muted">
                      github.com/{normalizedSlug || "your-org"}
                    </dd>
                  </div>
                )}
              </dl>
              <div className="border-t border-border-muted pt-3 text-[11px] leading-relaxed text-fg-subtle">
                Looking for existing groups instead?{" "}
                <Link
                  href="/organizations"
                  className="text-accent hover:underline"
                >
                  Browse organizations
                </Link>
              </div>
            </div>
          </aside>
        </div>
      </form>
    </div>
  );
}
