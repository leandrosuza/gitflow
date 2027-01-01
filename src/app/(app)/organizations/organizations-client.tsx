"use client";

import { useState } from "react";
import Link from "next/link";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Octicon } from "@/components/ui/octicon";
import { safeMediaUrl } from "@/lib/utils";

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

interface OrganizationsPageClientProps {
  initialOrganizations: Organization[];
}

export function OrganizationsPageClient({ initialOrganizations }: OrganizationsPageClientProps) {
  const [organizations] = useState(initialOrganizations);

  return (
    <div className="container mx-auto px-4 py-8">
      <div className="mb-8">
        <h1 className="text-3xl font-bold text-fg">Organizations</h1>
        <p className="mt-2 text-fg-muted">
          Discover and join organizations on GitFlow
        </p>
      </div>

      {organizations.length === 0 ? (
        <div className="py-16 text-center">
          <Octicon name="organization" className="mx-auto h-16 w-16 text-fg-muted" />
          <h2 className="mt-4 text-xl font-semibold text-fg">No organizations yet</h2>
          <p className="mt-2 text-fg-muted">
            Be the first to publish an organization on GitFlow
          </p>
        </div>
      ) : (
        <div className="grid gap-6 md:grid-cols-2 lg:grid-cols-3">
          {organizations.map((org) => {
            const safeAvatar = safeMediaUrl(org.avatar);
            return (
              <Link
                key={org.id}
                href={`/organizations/${org.slug}`}
                className="flex flex-col gap-4 rounded-none border border-border-muted bg-panel-hover p-6 transition-colors hover:border-border-emphasis"
              >
                <div className="flex items-start gap-4">
                  <div className="relative h-16 w-16 shrink-0">
                    {safeAvatar ? (
                      <img
                        src={safeAvatar}
                        alt={org.name}
                        referrerPolicy="no-referrer"
                        className="h-full w-full rounded-none border border-border-muted object-cover"
                      />
                    ) : (
                      <div className="flex h-full w-full items-center justify-center rounded-none border border-border-muted bg-panel text-fg-muted">
                        <Octicon name="organization" className="h-8 w-8" />
                      </div>
                    )}
                  </div>
                  <div className="min-w-0 flex-1">
                    <h3 className="truncate text-lg font-semibold text-fg">
                      {org.name}
                    </h3>
                    <p className="text-sm text-fg-muted">@{org.slug}</p>
                  </div>
                </div>

                <p className="line-clamp-2 text-sm text-fg-muted">
                  {org.description}
                </p>

                <div className="flex flex-wrap items-center gap-3 text-xs text-fg-muted">
                  {org.location && (
                    <span className="inline-flex items-center gap-1">
                      <Octicon name="location" className="h-3.5 w-3.5" />
                      {org.location}
                    </span>
                  )}
                  <span className="tabular-nums">
                    {org.xp.toLocaleString("en-US")} XP
                  </span>
                </div>

                <Button variant="secondary" size="sm" className="w-full">
                  View Organization
                </Button>
              </Link>
            );
          })}
        </div>
      )}
    </div>
  );
}
