"use client";

import { useState } from "react";
import { cn } from "@/lib/utils";

const AVATAR_TONES = [
  "bg-accent-emphasis/25 text-accent border-accent/40",
  "bg-done-muted text-done border-done-border",
  "bg-success-muted text-success-fg border-success-border",
  "bg-attention-muted text-attention border-attention/40",
  "bg-sponsors-muted text-sponsors border-sponsors/40",
];

function getInitials(name: string) {
  const parts = name.trim().split(/\s+/).filter(Boolean);
  if (parts.length === 0) return "?";
  if (parts.length === 1) return parts[0].slice(0, 2).toUpperCase();
  return `${parts[0][0]}${parts[parts.length - 1][0]}`.toUpperCase();
}

function getToneIndex(name: string) {
  let hash = 0;
  for (let i = 0; i < name.length; i++) {
    hash = (hash * 31 + name.charCodeAt(i)) % AVATAR_TONES.length;
  }
  return Math.abs(hash) % AVATAR_TONES.length;
}

export function FeedAvatar({
  name,
  src,
  size = "md",
  className,
}: {
  name: string;
  src?: string;
  size?: "sm" | "md" | "lg";
  className?: string;
}) {
  const [failed, setFailed] = useState(false);

  const sizeClass =
    size === "sm"
      ? "h-8 w-8 text-[11px]"
      : size === "lg"
        ? "h-14 w-14 text-base"
        : "h-11 w-11 text-xs";

  if (src && !failed) {
    return (
      <img
        src={src}
        alt={name}
        referrerPolicy="no-referrer"
        onError={() => setFailed(true)}
        className={cn(
          "shrink-0 rounded-full border border-border object-cover bg-panel",
          sizeClass,
          className
        )}
      />
    );
  }

  return (
    <div
      aria-label={name}
      className={cn(
        "inline-flex shrink-0 items-center justify-center rounded-full border font-semibold uppercase tracking-wide select-none",
        sizeClass,
        AVATAR_TONES[getToneIndex(name)],
        className
      )}
    >
      {getInitials(name)}
    </div>
  );
}
