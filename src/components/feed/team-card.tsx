"use client";

import { cn } from "@/lib/utils";
import { Badge } from "@/components/ui/badge";
import { Text } from "@/components/ui/text";
import { Button } from "@/components/ui/button";
import { Octicon } from "@/components/ui/octicon";
import { CardCover } from "@/components/feed/card-cover";
import { useState } from "react";
import Link from "next/link";

export interface TeamCardProps {
  id: string;
  name: string;
  slug: string;
  description: string;
  avatar?: string;
  coverImage?: string;
  members: number;
  projects: number;
  location?: string;
  website?: string;
  isMember?: boolean;
  onJoinToggle?: (e: React.MouseEvent) => void;
  className?: string;
}

export function TeamCard({
  id,
  name,
  slug,
  description,
  avatar,
  coverImage,
  members,
  projects,
  location,
  website,
  isMember: initialIsMember = false,
  onJoinToggle,
  className,
}: TeamCardProps) {
  const [isMember, setIsMember] = useState(initialIsMember);

  const handleJoinToggle = (e: React.MouseEvent) => {
    e.preventDefault();
    e.stopPropagation();
    if (onJoinToggle) {
      onJoinToggle(e);
    } else {
      setIsMember(!isMember);
    }
  };

  return (
    <Link
      href={`/teams/${id}`}
      className={cn(
        "group relative flex flex-col overflow-hidden rounded-none border border-border bg-gradient-to-br from-panel to-panel-hover transition-colors duration-300",
        "hover:border-border-emphasis",
        "min-h-[380px]",
        className,
      )}
    >
      {/* Cover */}
      <CardCover
        image={coverImage}
        className="aspect-[16/7]"
        overlayClassName="bg-gradient-to-t from-panel/90 to-transparent"
      />

      <div className="relative flex flex-1 flex-col p-6 -mt-8">
        {/* Avatar */}
        <div className="relative h-16 w-16 shrink-0 mb-4 rounded-none border-2 border-border/50 bg-panel overflow-hidden">
          {avatar ? (
            <img
              src={avatar}
              alt={name}
              className="h-full w-full object-cover"
            />
          ) : (
            <div className="h-full w-full flex items-center justify-center bg-gradient-to-br from-accent/20 to-accent/5">
              <span className="text-2xl font-bold text-accent">
                {name.charAt(0).toUpperCase()}
              </span>
            </div>
          )}
        </div>

        <div className="flex-1 min-w-0">
          <h3 className="text-sm font-semibold uppercase tracking-wider text-fg truncate group-hover:text-accent transition-colors">
            {name}
          </h3>
          <Text variant="caption" className="text-fg-muted mb-3">
            @{slug}
          </Text>

          {/* Description */}
          <Text variant="caption" className="line-clamp-2 leading-relaxed mb-4">
            {description}
          </Text>

          {/* Location */}
          {location && (
            <div className="flex items-center gap-2 mb-4 text-xs text-fg-muted">
              <Octicon name="location" className="h-3.5 w-3.5" />
              {location}
            </div>
          )}

          {/* Website */}
          {website && (
            <div className="flex items-center gap-2 mb-4 text-xs text-fg-muted">
              <Octicon name="link" className="h-3.5 w-3.5" />
              <button
                type="button"
                onClick={(e) => {
                  e.preventDefault();
                  e.stopPropagation();
                  window.open(website, '_blank', 'noopener,noreferrer');
                }}
                className="text-accent hover:underline truncate text-left bg-transparent border-0 p-0 cursor-pointer"
              >
                {website.replace(/^https?:\/\//, "")}
              </button>
            </div>
          )}
        </div>

        {/* Stats */}
        <div className="flex items-center gap-6 text-xs text-fg-muted mb-4">
          <span className="flex items-center gap-2">
            <Octicon name="people" className="h-4 w-4 text-fg-muted" />
            <span className="font-semibold text-fg">{members.toLocaleString("en-US")}</span>
            <span>members</span>
          </span>
          <span className="flex items-center gap-2">
            <Octicon name="repo" className="h-4 w-4 text-fg-muted" />
            <span className="font-semibold text-fg">{projects.toLocaleString("en-US")}</span>
            <span>projects</span>
          </span>
        </div>

        {/* Action Button */}
        <Button
          variant={isMember ? "secondary" : "primary"}
          size="sm"
          onClick={handleJoinToggle}
          className="w-full"
        >
          {isMember ? "Joined" : "Join Team"}
        </Button>
      </div>
    </Link>
  );
}
