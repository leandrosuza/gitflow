"use client";

import { useState } from "react";
import { FeedAvatar } from "@/components/feed/feed-avatar";
import { Octicon } from "@/components/ui/octicon";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { toast } from "@/components/ui/toaster";
import { cn } from "@/lib/utils";
import { OWN_PROFILE } from "@/lib/developers";
import {
  LINKABLE_PROJECTS,
  type FeedPost,
  type PostAttachment,
  type PostCategory,
} from "@/app/(app)/feed/feed-data";

type UserProfile = {
  id: string;
  name: string;
  username: string;
  avatar?: string;
  headline?: string;
};

type AttachmentMode = "none" | "code" | "project" | "poll";

const CATEGORY_OPTIONS: { value: PostCategory; label: string }[] = [
  { value: "update", label: "Update" },
  { value: "engineering", label: "Engineering" },
  { value: "project", label: "Project" },
  { value: "hiring", label: "Hiring" },
];

export function FeedComposer({
  onCreatePost,
  userProfile,
}: {
  onCreatePost: (post: FeedPost) => void;
  userProfile?: UserProfile;
}) {
  const profile = userProfile || OWN_PROFILE;
  const [expanded, setExpanded] = useState(false);
  const [content, setContent] = useState("");
  const [category, setCategory] = useState<PostCategory>("update");
  const [attachmentMode, setAttachmentMode] = useState<AttachmentMode>("none");
  const [topicsInput, setTopicsInput] = useState("");

  const [codeLanguage, setCodeLanguage] = useState("TypeScript");
  const [codeFilename, setCodeFilename] = useState("src/lib/cache.ts");
  const [codeBody, setCodeBody] = useState("");

  const [selectedProjectId, setSelectedProjectId] = useState(
    LINKABLE_PROJECTS[0]?.id ?? "pub-1"
  );

  const [pollQuestion, setPollQuestion] = useState("");
  const [pollOptions, setPollOptions] = useState(["", ""]);

  const openWithMode = (mode: AttachmentMode, nextCategory?: PostCategory) => {
    setExpanded(true);
    setAttachmentMode(mode);
    if (nextCategory) {
      setCategory(nextCategory);
    }
  };

  const resetForm = () => {
    setExpanded(false);
    setContent("");
    setCategory("update");
    setAttachmentMode("none");
    setTopicsInput("");
    setCodeBody("");
    setPollQuestion("");
    setPollOptions(["", ""]);
  };

  const buildAttachment = (): PostAttachment | undefined => {
    if (attachmentMode === "code" && codeBody.trim()) {
      return {
        kind: "code",
        filename: codeFilename.trim() || "snippet.ts",
        language: codeLanguage.trim() || "TypeScript",
        code: codeBody.trim(),
      };
    }

    if (attachmentMode === "project") {
      const proj = LINKABLE_PROJECTS.find((p) => p.id === selectedProjectId);
      if (proj) {
        return {
          kind: "project",
          projectId: proj.id,
          name: proj.name,
          owner: proj.owner,
          description: proj.description,
          language: proj.language,
          stars: proj.stars,
          forks: proj.forks,
        };
      }
    }

    if (attachmentMode === "poll") {
      const validOptions = pollOptions
        .map((opt) => opt.trim())
        .filter(Boolean);
      if (validOptions.length >= 2) {
        return {
          kind: "poll",
          question: pollQuestion.trim() || "Share your perspective",
          closesIn: "7 days left",
          options: validOptions.map((label, idx) => ({
            id: `new-opt-${idx}`,
            label,
            votes: 0,
          })),
        };
      }
    }

    return undefined;
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    const trimmed = content.trim();
    if (!trimmed) {
      toast("Write a short update before posting.", "info");
      return;
    }

    const inlineHashtags = Array.from(trimmed.matchAll(/#([A-Za-z0-9_-]+)/g)).map(
      (match) => match[1]
    );
    const manualTopics = topicsInput
      .split(",")
      .map((t) => t.trim().replace(/^#/, ""))
      .filter(Boolean);
    const topics = Array.from(new Set([...inlineHashtags, ...manualTopics])).slice(
      0,
      4
    );

    const attachment = buildAttachment();
    if (attachmentMode === "poll" && !attachment) {
      toast("Add at least two poll options.", "info");
      return;
    }
    if (attachmentMode === "code" && !attachment) {
      toast("Paste a code snippet or switch attachment off.", "info");
      return;
    }

    const newPost: FeedPost = {
      id: `post-${Date.now()}`,
      authorId: profile.id,
      authorName: profile.name || "You",
      authorUsername: profile.username || "me",
      authorHeadline: profile.headline || "",
      authorAvatar: profile.avatar || "",
      degree: "You",
      timestamp: "Just now",
      minutesAgo: 0,
      category,
      content: trimmed,
      topics: topics.length > 0 ? topics : ["Engineering"],
      attachment,
      reactions: { like: 1, celebrate: 0, insightful: 0 },
      reposts: 0,
      comments: [],
    };

    onCreatePost(newPost);
    resetForm();
    toast("Post published to your feed.");
  };

  return (
    <section className="border border-border bg-panel p-4">
      <div className="flex items-center gap-3">
        <FeedAvatar name={profile.name} src={profile.avatar} size="md" />
        <button
          type="button"
          onClick={() => setExpanded(true)}
          className="flex h-11 flex-1 items-center border border-border-muted bg-canvas-inset px-4 text-left text-sm text-fg-muted transition-colors hover:border-border-emphasis hover:text-fg cursor-pointer"
        >
          <span className="truncate">
            Start a post, share a code snippet, or announce a release...
          </span>
        </button>
      </div>

      {!expanded ? (
        <div className="mt-3 flex flex-wrap items-center justify-between gap-2 border-t border-border-muted pt-3">
          <div className="flex flex-wrap items-center gap-1 sm:gap-2">
            <button
              type="button"
              onClick={() => openWithMode("code", "engineering")}
              className="inline-flex h-9 items-center gap-2 px-3 text-xs font-semibold text-fg-muted transition-colors hover:bg-panel-hover hover:text-fg cursor-pointer whitespace-nowrap"
            >
              <Octicon name="gitCommit" className="h-4 w-4 text-accent" />
              <span>Code snippet</span>
            </button>
            <button
              type="button"
              onClick={() => openWithMode("project", "project")}
              className="inline-flex h-9 items-center gap-2 px-3 text-xs font-semibold text-fg-muted transition-colors hover:bg-panel-hover hover:text-fg cursor-pointer whitespace-nowrap"
            >
              <Octicon name="repo" className="h-4 w-4 text-done" />
              <span>Share project</span>
            </button>
            <button
              type="button"
              onClick={() => openWithMode("poll", "engineering")}
              className="inline-flex h-9 items-center gap-2 px-3 text-xs font-semibold text-fg-muted transition-colors hover:bg-panel-hover hover:text-fg cursor-pointer whitespace-nowrap"
            >
              <Octicon name="checklist" className="h-4 w-4 text-success-fg" />
              <span>Create poll</span>
            </button>
          </div>

          <button
            type="button"
            onClick={() => openWithMode("none", "hiring")}
            className="inline-flex h-9 items-center gap-2 px-3 text-xs font-semibold text-fg-muted transition-colors hover:bg-panel-hover hover:text-fg cursor-pointer whitespace-nowrap"
          >
            <Octicon name="briefcase" className="h-4 w-4 text-attention" />
            <span>Hiring update</span>
          </button>
        </div>
      ) : (
        <form onSubmit={handleSubmit} className="mt-4 space-y-4 border-t border-border-muted pt-4">
          <div className="flex flex-wrap items-center justify-between gap-2">
            <div className="flex items-center gap-1 bg-canvas-inset p-0.5">
              {CATEGORY_OPTIONS.map((opt) => (
                <button
                  key={opt.value}
                  type="button"
                  onClick={() => setCategory(opt.value)}
                  className={cn(
                    "px-2.5 py-1 text-[11px] font-semibold transition-colors cursor-pointer whitespace-nowrap",
                    category === opt.value
                      ? "bg-accent-emphasis text-white"
                      : "text-fg-muted hover:text-fg"
                  )}
                >
                  {opt.label}
                </button>
              ))}
            </div>

            <div className="flex items-center gap-1">
              {(
                [
                  { id: "none", label: "Text only" },
                  { id: "code", label: "Code" },
                  { id: "project", label: "Project" },
                  { id: "poll", label: "Poll" },
                ] as const
              ).map((mode) => (
                <button
                  key={mode.id}
                  type="button"
                  onClick={() => setAttachmentMode(mode.id)}
                  className={cn(
                    "border px-2.5 py-1 text-[11px] font-semibold transition-colors cursor-pointer whitespace-nowrap",
                    attachmentMode === mode.id
                      ? "border-accent bg-accent-subtle text-accent"
                      : "border-border-muted bg-canvas-inset text-fg-muted hover:text-fg"
                  )}
                >
                  {mode.label}
                </button>
              ))}
            </div>
          </div>

          <textarea
            value={content}
            onChange={(e) => setContent(e.target.value)}
            rows={4}
            placeholder="What did you ship, debug, or learn this week? Add #hashtags to tag topics..."
            className="w-full resize-y border border-border bg-canvas-inset p-3 text-sm leading-relaxed text-fg placeholder:text-fg-subtle focus:border-accent focus:outline-none"
          />

          {attachmentMode === "code" && (
            <div className="space-y-2.5 border border-border-muted bg-canvas-inset p-3">
              <div className="grid gap-2 sm:grid-cols-2">
                <Input
                  type="text"
                  value={codeFilename}
                  onChange={(e) => setCodeFilename(e.target.value)}
                  placeholder="Filename (e.g. src/lib/retry.ts)"
                  className="h-8 text-xs font-mono"
                />
                <Input
                  type="text"
                  value={codeLanguage}
                  onChange={(e) => setCodeLanguage(e.target.value)}
                  placeholder="Language (e.g. TypeScript, Go)"
                  className="h-8 text-xs"
                />
              </div>
              <textarea
                value={codeBody}
                onChange={(e) => setCodeBody(e.target.value)}
                rows={4}
                placeholder="Paste your code snippet..."
                className="w-full resize-y border border-border-muted bg-bg p-2.5 font-mono text-xs leading-relaxed text-fg placeholder:text-fg-subtle focus:border-accent focus:outline-none"
              />
            </div>
          )}

          {attachmentMode === "project" && (
            <div className="space-y-2 border border-border-muted bg-canvas-inset p-3">
              <label className="block text-[11px] font-semibold uppercase tracking-wider text-fg-muted">
                Attach GitFlow Repository
              </label>
              <select
                value={selectedProjectId}
                onChange={(e) => setSelectedProjectId(e.target.value)}
                className="h-9 w-full border border-border bg-panel px-3 text-sm text-fg focus:border-accent focus:outline-none"
              >
                {LINKABLE_PROJECTS.map((project) => (
                  <option key={project.id} value={project.id}>
                    {project.owner}/{project.name} · {project.language}
                  </option>
                ))}
              </select>
            </div>
          )}

          {attachmentMode === "poll" && (
            <div className="space-y-2.5 border border-border-muted bg-canvas-inset p-3">
              <Input
                type="text"
                value={pollQuestion}
                onChange={(e) => setPollQuestion(e.target.value)}
                placeholder="Poll question..."
                className="h-9 text-sm"
              />
              <div className="space-y-2">
                {pollOptions.map((opt, idx) => (
                  <div key={idx} className="flex items-center gap-2">
                    <Input
                      type="text"
                      value={opt}
                      onChange={(e) =>
                        setPollOptions((prev) =>
                          prev.map((item, i) => (i === idx ? e.target.value : item))
                        )
                      }
                      placeholder={`Option ${idx + 1}`}
                      className="h-8 text-xs"
                    />
                    {pollOptions.length > 2 && (
                      <button
                        type="button"
                        onClick={() =>
                          setPollOptions((prev) => prev.filter((_, i) => i !== idx))
                        }
                        aria-label="Remove poll option"
                        className="flex h-8 w-8 shrink-0 items-center justify-center border border-border-muted text-fg-muted hover:text-danger-fg cursor-pointer"
                      >
                        <Octicon name="x" className="h-3.5 w-3.5" />
                      </button>
                    )}
                  </div>
                ))}
              </div>
              {pollOptions.length < 4 && (
                <button
                  type="button"
                  onClick={() => setPollOptions((prev) => [...prev, ""])}
                  className="inline-flex items-center gap-1.5 text-xs font-semibold text-accent hover:underline cursor-pointer"
                >
                  <Octicon name="plus" className="h-3.5 w-3.5" />
                  <span>Add option</span>
                </button>
              )}
            </div>
          )}

          <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
            <Input
              type="text"
              value={topicsInput}
              onChange={(e) => setTopicsInput(e.target.value)}
              placeholder="Topics (comma-separated, e.g. React19, Go)"
              className="h-9 text-xs sm:max-w-xs"
            />
            <div className="flex items-center justify-end gap-2">
              <Button
                type="button"
                variant="ghost"
                size="sm"
                onClick={resetForm}
                className="cursor-pointer"
              >
                Cancel
              </Button>
              <Button type="submit" variant="primary" size="sm" className="cursor-pointer">
                Post
              </Button>
            </div>
          </div>
        </form>
      )}
    </section>
  );
}
