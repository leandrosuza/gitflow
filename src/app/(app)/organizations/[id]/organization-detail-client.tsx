"use client";

import { Badge } from "@/components/ui/badge";
import { Octicon } from "@/components/ui/octicon";
import { Button } from "@/components/ui/button";
import { UserStatsModal } from "@/components/profile/user-stats-modal";
import { safeMediaUrl } from "@/lib/utils";
import { useState } from "react";

interface User {
  id: string;
  name: string;
  username: string;
  avatar: string | null;
  bio: string | null;
  level: string;
  xp: number;
}

interface OrganizationMember {
  user: User;
  role: string;
  joinedAt: Date;
}

interface Organization {
  id: string;
  name: string;
  slug: string;
  description: string;
  avatar: string | null;
  location: string | null;
  website: string | null;
  twitterUsername: string | null;
  xp: number;
  ownerId: string;
  createdAt: Date;
  updatedAt: Date;
}

interface OrganizationDetailClientProps {
  organization: Organization;
  initialMembers: OrganizationMember[];
}

export function OrganizationDetailClient({
  organization,
  initialMembers,
}: OrganizationDetailClientProps) {
  const [membersModalOpen, setMembersModalOpen] = useState(false);

  const safeAvatar = safeMediaUrl(organization.avatar);

  return (
    <div className="container mx-auto px-4 py-8">
      <div className="mb-8 rounded-none border border-border-muted bg-panel-hover p-8">
        <div className="flex items-start gap-6">
          <div className="relative h-24 w-24 shrink-0">
            {safeAvatar ? (
              <img
                src={safeAvatar}
                alt={organization.name}
                referrerPolicy="no-referrer"
                className="h-full w-full rounded-none border border-border-muted object-cover"
              />
            ) : (
              <div className="flex h-full w-full items-center justify-center rounded-none border border-border-muted bg-panel text-fg-muted">
                <Octicon name="organization" className="h-12 w-12" />
              </div>
            )}
          </div>

          <div className="min-w-0 flex-1">
            <h1 className="text-3xl font-bold text-fg">{organization.name}</h1>
            <p className="mt-1 text-fg-muted">@{organization.slug}</p>
            <p className="mt-4 text-fg-muted">{organization.description}</p>

            <div className="mt-4 flex flex-wrap items-center gap-4 text-sm text-fg-muted">
              {organization.location && (
                <span className="inline-flex items-center gap-1">
                  <Octicon name="location" className="h-4 w-4" />
                  {organization.location}
                </span>
              )}
              {organization.website && (
                <a
                  href={organization.website}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="inline-flex items-center gap-1 hover:text-fg"
                >
                  <Octicon name="link" className="h-4 w-4" />
                  Website
                </a>
              )}
              {organization.twitterUsername && (
                <a
                  href={`https://twitter.com/${organization.twitterUsername}`}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="inline-flex items-center gap-1 hover:text-fg"
                >
                  <Octicon name="x" className="h-4 w-4" />
                  @{organization.twitterUsername}
                </a>
              )}
              <span className="tabular-nums">
                {organization.xp.toLocaleString("en-US")} XP
              </span>
            </div>
          </div>
        </div>
      </div>

      <div className="mb-8">
        <div className="flex items-center justify-between">
          <h2 className="text-2xl font-bold text-fg">Members</h2>
          <Button
            variant="secondary"
            size="sm"
            onClick={() => setMembersModalOpen(true)}
          >
            View All ({initialMembers.length})
          </Button>
        </div>

        {initialMembers.length === 0 ? (
          <div className="mt-4 py-8 text-center text-fg-muted">
            No members yet
          </div>
        ) : (
          <div className="mt-4 grid gap-4 md:grid-cols-2 lg:grid-cols-3">
            {initialMembers.slice(0, 6).map((member) => {
              const safeUserAvatar = safeMediaUrl(member.user.avatar);
              return (
                <div
                  key={member.user.id}
                  className="flex items-center gap-3 rounded-none border border-border-muted bg-panel-hover p-4"
                >
                  <div className="relative h-12 w-12 shrink-0">
                    {safeUserAvatar ? (
                      <img
                        src={safeUserAvatar}
                        alt={member.user.name}
                        referrerPolicy="no-referrer"
                        className="h-full w-full rounded-none border border-border-muted object-cover"
                      />
                    ) : (
                      <div className="flex h-full w-full items-center justify-center rounded-none border border-border-muted bg-panel text-fg-muted">
                        <Octicon name="person" className="h-6 w-6" />
                      </div>
                    )}
                  </div>
                  <div className="min-w-0 flex-1">
                    <h3 className="truncate text-sm font-semibold text-fg">
                      {member.user.name}
                    </h3>
                    <p className="truncate text-xs text-fg-muted">
                      @{member.user.username}
                    </p>
                    <div className="mt-1 flex items-center gap-2">
                      <Badge tone="accent" className="text-xs">
                        {member.user.level}
                      </Badge>
                      <Badge className="text-xs">{member.role}</Badge>
                    </div>
                  </div>
                </div>
              );
            })}
          </div>
        )}
      </div>

      <UserStatsModal
        isOpen={membersModalOpen}
        onClose={() => setMembersModalOpen(false)}
        title="Organization Members"
        type="followers"
        initialData={initialMembers.map((m) => ({
          id: m.user.id,
          name: m.user.name,
          username: m.user.username,
          avatar: m.user.avatar ?? undefined,
          bio: m.user.bio ?? undefined,
          level: m.user.level,
          xp: m.user.xp,
        }))}
      />
    </div>
  );
}
