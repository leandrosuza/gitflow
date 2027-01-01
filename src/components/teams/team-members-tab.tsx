"use client";

import { useState } from "react";
import Link from "next/link";
import { Octicon } from "@/components/ui/octicon";
import { Button } from "@/components/ui/button";
import { FilterPills, SearchInput } from "@/components/ui/filter-bar";
import { cn } from "@/lib/utils";
import type { TeamMember } from "@/lib/teams";

export type MemberRoleFilter = "All" | "Lead" | "Core Member" | "Member";

interface TeamMembersTabProps {
  members: TeamMember[];
  memberQuery: string;
  onMemberQueryChange: (value: string) => void;
  roleFilter: MemberRoleFilter;
  onRoleFilterChange: (value: MemberRoleFilter) => void;
  teamBackPath: string;
  organizationId?: string;
  isAdmin?: boolean;
  onRemoveMember?: (username: string) => Promise<void>;
}

export function TeamMembersTab({
  members,
  memberQuery,
  onMemberQueryChange,
  roleFilter,
  onRoleFilterChange,
  teamBackPath,
  organizationId,
  isAdmin,
  onRemoveMember,
}: TeamMembersTabProps) {
  const [removingMember, setRemovingMember] = useState<string | null>(null);
  return (
    <div className="space-y-5">
      <div className="bg-panel rounded-none border border-border-muted p-4 flex flex-col sm:flex-row sm:items-center justify-between gap-3">
        <SearchInput
          placeholder="Search organization members..."
          value={memberQuery}
          onChange={onMemberQueryChange}
          className="sm:max-w-xs"
        />

        <FilterPills<MemberRoleFilter>
          options={["All", "Lead", "Core Member", "Member"]}
          value={roleFilter}
          onChange={onRoleFilterChange}
        />
      </div>

      {members.length === 0 ? (
        <div className="bg-panel rounded-none border border-border-muted p-8 text-center">
          <Octicon
            name="people"
            className="h-8 w-8 text-fg-subtle mx-auto mb-2"
          />
          <p className="text-sm font-medium text-fg">
            No members match your filter
          </p>
          <p className="text-xs text-fg-muted mt-1">
            Adjust the search or role filter to see more contributors.
          </p>
        </div>
      ) : (
        <div className="bg-panel rounded-none border border-border-muted divide-y divide-border-muted">
          {members.map((member) => (
            <div
              key={member.id}
              className="flex flex-wrap sm:flex-nowrap items-center gap-4 p-4 sm:px-5 hover:bg-panel-hover/40 transition-colors"
            >
              <div className="h-11 w-11 shrink-0 rounded-full overflow-hidden border border-border-muted bg-canvas-inset flex items-center justify-center">
                {member.avatar ? (
                  <img
                    src={member.avatar}
                    alt={member.name}
                    referrerPolicy="no-referrer"
                    className="h-full w-full object-cover"
                  />
                ) : (
                  <span className="text-sm font-bold text-fg">
                    {member.name.charAt(0).toUpperCase()}
                  </span>
                )}
              </div>

              <div className="flex-1 min-w-0">
                <div className="flex flex-wrap items-center gap-x-2 gap-y-0.5">
                  <Link
                    href={`/profile?developer=${member.username}&from=${encodeURIComponent(teamBackPath)}`}
                    className="text-sm font-semibold text-fg hover:text-accent transition-colors truncate"
                  >
                    {member.name}
                  </Link>
                  <span
                    className={cn(
                      "text-xs font-medium",
                      member.role === "Lead"
                        ? "text-accent"
                        : member.role === "Core Member"
                          ? "text-success-fg"
                          : "text-fg-muted"
                    )}
                  >
                    · {member.role}
                  </span>
                </div>
                <p className="text-xs text-fg-muted mt-0.5">
                  @{member.username} · {member.joinedAt}
                </p>
              </div>

              <div className="flex items-center gap-2">
                <Link
                  href={`/profile?developer=${member.username}&from=${encodeURIComponent(teamBackPath)}`}
                  className="inline-flex items-center justify-center h-8 px-3 text-xs font-medium rounded-none border border-border-muted bg-canvas-inset text-fg hover:bg-panel-hover transition-colors whitespace-nowrap shrink-0"
                >
                  View Profile
                </Link>
                {isAdmin && member.role !== "Lead" && onRemoveMember && (
                  <Button
                    size="sm"
                    variant="secondary"
                    onClick={() => {
                      setRemovingMember(member.username);
                      onRemoveMember(member.username).finally(() => {
                        setRemovingMember(null);
                      });
                    }}
                    disabled={removingMember === member.username}
                    className="text-danger-fg hover:bg-danger-fg/10 h-8 px-3 text-xs"
                  >
                    <Octicon
                      name={removingMember === member.username ? "sync" : "trash"}
                      className={`h-3.5 w-3.5 mr-1 ${removingMember === member.username ? "animate-spin" : ""}`}
                    />
                    {removingMember === member.username ? "Removing..." : "Remove"}
                  </Button>
                )}
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}
