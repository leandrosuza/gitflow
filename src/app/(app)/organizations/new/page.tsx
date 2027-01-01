"use client";

import { useMemo, useState, type FormEvent } from "react";
import { useRouter } from "next/navigation";
import Link from "next/link";
import { BackButton } from "@/components/ui/back-button";
import { Button, ButtonLink } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Input } from "@/components/ui/input";
import { Octicon } from "@/components/ui/octicon";
import { toast } from "@/components/ui/toaster";
import {
  createStoredOrganization,
  slugifyOrganizationName,
  useOrganizationsStore,
} from "@/lib/organizations-store";
import { safeExternalUrl, safeMediaUrl } from "@/lib/utils";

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

export default function NewOrganizationPage() {
  const router = useRouter();
  const existingOrganizations = useOrganizationsStore();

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

  const normalizedSlug = slugifyOrganizationName(slug);

  const parsedTopics = useMemo(
    () =>
      Array.from(
        new Set(
          topicsInput
            .split(",")
            .map((topic) => topic.trim())
            .filter(Boolean)
        )
      ).slice(0, 8),
    [topicsInput]
  );

  const slugConflict = useMemo(() => {
    if (!normalizedSlug) return false;
    return existingOrganizations.some(
      (org) => org.slug.toLowerCase() === normalizedSlug.toLowerCase()
    );
  }, [existingOrganizations, normalizedSlug]);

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
    setSlug(
      value
        .toLowerCase()
        .replace(/[^a-z0-9\s-]/g, "")
        .replace(/\s+/g, "-")
    );
    if (errors.slug) {
      setErrors((prev) => ({ ...prev, slug: undefined }));
    }
  };

  const handleAddTopic = (topic: string) => {
    if (parsedTopics.some((t) => t.toLowerCase() === topic.toLowerCase())) {
      return;
    }
    const next = [...parsedTopics, topic].slice(0, 8);
    setTopicsInput(next.join(", "));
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
    } else if (slugConflict) {
      nextErrors.slug = `The handle "@${normalizedSlug}" is already taken.`;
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

  const handleSubmit = (e: FormEvent) => {
    e.preventDefault();
    const nextErrors = validate();
    if (Object.keys(nextErrors).length > 0) {
      setErrors(nextErrors);
      return;
    }

    if (!confirmedOwnership) {
      toast("Confirm the organization terms to continue.");
      return;
    }

    const created = createStoredOrganization({
      name,
      slug: normalizedSlug,
      description,
      mission,
      location,
      website,
      topics: parsedTopics,
      avatar,
      coverImage,
    });

    toast(`Organization "${created.name}" created.`);
    router.push(`/organizations/${encodeURIComponent(created.slug)}`);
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
                Organizations
              </p>
              <h1 className="text-2xl font-bold tracking-tight text-fg sm:text-3xl">
                Set up your organization
              </h1>
              <p className="max-w-2xl text-sm leading-relaxed text-fg-muted">
                Create a shared home for your repositories, engineering members,
                and collaborative tasks. You can update every detail later.
              </p>
            </div>
            <div className="flex shrink-0 items-center gap-2 text-xs text-fg-subtle">
              <Octicon name="organization" className="h-4 w-4 text-fg-muted" />
              <span>Full workspace setup</span>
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
            {/* Section 1: Identity */}
            <section className="space-y-5 rounded-none border border-border-muted bg-panel p-6">
              <div className="border-b border-border-muted pb-4">
                <h2 className="text-base font-semibold text-fg">
                  Organization identity
                </h2>
                <p className="mt-1 text-xs text-fg-muted">
                  Choose the name and handle developers will see across GitFlow.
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
                  <label
                    htmlFor="org-slug"
                    className="block text-xs font-semibold uppercase tracking-wider text-fg"
                  >
                    URL handle <span className="text-danger-fg">*</span>
                  </label>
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
                  ) : slugConflict && normalizedSlug ? (
                    <p className="text-xs text-danger-fg">
                      The handle &ldquo;@{normalizedSlug}&rdquo; is already taken.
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
                  Help developers find and recognize your organization in search
                  and filters.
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
                      (t) => t.toLowerCase() === topic.toLowerCase()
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
                  Add optional avatar and banner URLs. If omitted, a monogram
                  emblem and dark gradient cover are used automatically.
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
                    placeholder="https://images.example.com/logo.png"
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
              <label className="flex cursor-pointer items-start gap-3">
                <input
                  type="checkbox"
                  checked={confirmedOwnership}
                  onChange={(e) => setConfirmedOwnership(e.target.checked)}
                  className="mt-0.5 h-4 w-4 shrink-0 cursor-pointer accent-accent"
                />
                <span className="text-xs leading-relaxed text-fg-muted">
                  I agree to maintain this organization on behalf of its
                  contributors and understand that I will be assigned as the
                  initial <strong className="text-fg">Owner / Admin</strong>.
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
                    disabled={!confirmedOwnership}
                  >
                    <Octicon name="plus" className="h-4 w-4" />
                    Create organization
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
                    <Badge tone="accent" className="text-[11px]">
                      Admin
                    </Badge>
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
                    "Your organization description will appear here on the directory card and profile header."}
                </p>

                <div className="flex flex-wrap gap-1.5">
                  {(parsedTopics.length > 0
                    ? parsedTopics
                    : ["Open Source"]
                  )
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
                  <dt className="text-fg-muted">Initial role</dt>
                  <dd className="font-medium text-fg">Lead / Admin</dd>
                </div>
                <div className="flex items-center justify-between gap-2">
                  <dt className="text-fg-muted">Starting tier</dt>
                  <dd className="font-medium text-fg">Nova (0 XP)</dd>
                </div>
                <div className="flex items-center justify-between gap-2">
                  <dt className="text-fg-muted">Visibility</dt>
                  <dd className="font-medium text-fg">Public directory</dd>
                </div>
                <div className="flex items-start justify-between gap-2">
                  <dt className="shrink-0 text-fg-muted">URL</dt>
                  <dd className="truncate text-right font-mono text-[11px] text-accent">
                    /organizations/{normalizedSlug || "your-org"}
                  </dd>
                </div>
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
