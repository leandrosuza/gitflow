"use client";

import { useSyncExternalStore } from "react";
import { TEAMS_DATA, type TeamDetail } from "@/lib/teams";
import { OWN_PROFILE } from "@/lib/developers";
import { safeExternalUrl, safeMediaUrl } from "@/lib/utils";

const STORAGE_KEY = "gitflow_organizations_v1";
const ORGS_UPDATED_EVENT = "gitflow-organizations-updated";

interface StoredOrganizationsState {
  created: TeamDetail[];
  membershipOverrides: Record<string, boolean>;
}

let cachedSnapshot: TeamDetail[] | null = null;
let cachedRawState: StoredOrganizationsState | null = null;

function isValidOrganization(value: unknown): value is TeamDetail {
  if (!value || typeof value !== "object") return false;
  const candidate = value as Partial<TeamDetail>;
  return (
    typeof candidate.id === "string" &&
    typeof candidate.name === "string" &&
    typeof candidate.slug === "string" &&
    Array.isArray(candidate.teamMembers) &&
    Array.isArray(candidate.teamProjects) &&
    Array.isArray(candidate.activities)
  );
}

function readRawState(): StoredOrganizationsState {
  if (typeof window === "undefined") {
    return { created: [], membershipOverrides: {} };
  }
  if (cachedRawState) return cachedRawState;

  try {
    const raw = window.localStorage.getItem(STORAGE_KEY);
    if (raw) {
      const parsed = JSON.parse(raw) as Partial<StoredOrganizationsState>;
      const created = Array.isArray(parsed.created)
        ? parsed.created.filter(isValidOrganization)
        : [];
      const membershipOverrides: Record<string, boolean> = {};
      if (
        parsed.membershipOverrides &&
        typeof parsed.membershipOverrides === "object"
      ) {
        for (const [key, val] of Object.entries(parsed.membershipOverrides)) {
          if (typeof val === "boolean") {
            membershipOverrides[key] = val;
          }
        }
      }
      cachedRawState = { created, membershipOverrides };
      return cachedRawState;
    }
  } catch {
    cachedRawState = { created: [], membershipOverrides: {} };
    return cachedRawState;
  }

  cachedRawState = { created: [], membershipOverrides: {} };
  return cachedRawState;
}

function buildSnapshot(state: StoredOrganizationsState): TeamDetail[] {
  const combined = [...state.created, ...TEAMS_DATA];
  return combined.map((org) => {
    const override = state.membershipOverrides[org.id];
    if (typeof override !== "boolean" || override === org.isMember) {
      return org;
    }
    return {
      ...org,
      isMember: override,
      members: override
        ? org.members + 1
        : Math.max(0, org.members - 1),
    };
  });
}

function readOrganizationsSnapshot(): TeamDetail[] {
  if (typeof window === "undefined") return TEAMS_DATA;
  if (cachedSnapshot) return cachedSnapshot;
  cachedSnapshot = buildSnapshot(readRawState());
  return cachedSnapshot;
}

function getServerOrganizationsSnapshot(): TeamDetail[] {
  return TEAMS_DATA;
}

function subscribeOrganizationsStore(onStoreChange: () => void): () => void {
  if (typeof window === "undefined") return () => {};

  const handleCustomUpdate = () => onStoreChange();
  const handleStorage = (e: StorageEvent) => {
    if (e.key === STORAGE_KEY) {
      cachedRawState = null;
      cachedSnapshot = null;
      onStoreChange();
    }
  };

  window.addEventListener(ORGS_UPDATED_EVENT, handleCustomUpdate);
  window.addEventListener("storage", handleStorage);

  return () => {
    window.removeEventListener(ORGS_UPDATED_EVENT, handleCustomUpdate);
    window.removeEventListener("storage", handleStorage);
  };
}

function writeRawState(nextState: StoredOrganizationsState) {
  cachedRawState = nextState;
  cachedSnapshot = buildSnapshot(nextState);

  if (typeof window !== "undefined") {
    try {
      window.localStorage.setItem(STORAGE_KEY, JSON.stringify(nextState));
    } catch {
      void 0;
    }
    window.dispatchEvent(new Event(ORGS_UPDATED_EVENT));
  }
}

export function slugifyOrganizationName(value: string): string {
  return value
    .toLowerCase()
    .normalize("NFD")
    .replace(/[\u0300-\u036f]/g, "")
    .replace(/[^a-z0-9\s-]/g, "")
    .trim()
    .replace(/\s+/g, "-")
    .replace(/-+/g, "-")
    .replace(/^-|-$/g, "")
    .slice(0, 48);
}

export interface CreateOrganizationInput {
  name: string;
  slug: string;
  description: string;
  mission?: string;
  location?: string;
  website?: string;
  topics?: string[];
  avatar?: string;
  coverImage?: string;
}

export function createStoredOrganization(
  input: CreateOrganizationInput
): TeamDetail {
  const cleanName = input.name.trim();
  const cleanSlug = slugifyOrganizationName(input.slug || cleanName);
  const cleanDesc =
    input.description.trim() ||
    "Collaborative engineering organization building shared open-source tooling.";
  const cleanMission = input.mission?.trim() || cleanDesc;
  const cleanWebsite = safeExternalUrl(input.website?.trim());
  const cleanAvatar = safeMediaUrl(input.avatar?.trim()) ?? "";
  const cleanCover = safeMediaUrl(input.coverImage?.trim()) ?? "";
  const cleanTopics = (input.topics ?? [])
    .map((topic) => topic.trim())
    .filter(Boolean)
    .slice(0, 8);

  const created: TeamDetail = {
    id: `org-${Date.now()}`,
    name: cleanName,
    slug: cleanSlug,
    description: cleanDesc,
    mission: cleanMission,
    avatar: cleanAvatar,
    coverImage: cleanCover,
    location: input.location?.trim() || "Remote",
    website: cleanWebsite ?? undefined,
    createdAt: new Date().toLocaleDateString("en-US", {
      month: "long",
      year: "numeric",
    }),
    members: 1,
    projects: 0,
    xp: 0,
    isMember: true,
    isAdmin: true,
    topics: cleanTopics.length > 0 ? cleanTopics : ["Open Source"],
    teamMembers: [
      {
        id: OWN_PROFILE.id,
        name: OWN_PROFILE.name,
        username: OWN_PROFILE.username,
        avatar: OWN_PROFILE.avatar,
        role: "Lead",
        joinedAt: "Today",
      },
    ],
    teamProjects: [],
    activities: [
      {
        id: `act-${Date.now()}`,
        type: "member",
        user: OWN_PROFILE.username,
        action: "created organization",
        target: cleanName,
        timestamp: "Just now",
      },
    ],
  };

  const state = readRawState();
  writeRawState({
    ...state,
    created: [created, ...state.created],
  });

  return created;
}

export function toggleOrganizationMembership(
  orgId: string
): { isMember: boolean; name: string } | null {
  const organizations = readOrganizationsSnapshot();
  const target = organizations.find((org) => org.id === orgId);
  if (!target) return null;

  const nextIsMember = !target.isMember;
  const state = readRawState();
  const baseOrg = [...state.created, ...TEAMS_DATA].find(
    (org) => org.id === orgId
  );
  const nextOverrides = { ...state.membershipOverrides };

  if (baseOrg && baseOrg.isMember === nextIsMember) {
    delete nextOverrides[orgId];
  } else {
    nextOverrides[orgId] = nextIsMember;
  }

  writeRawState({
    ...state,
    membershipOverrides: nextOverrides,
  });

  return { isMember: nextIsMember, name: target.name };
}

export function useOrganizationsStore(): TeamDetail[] {
  return useSyncExternalStore(
    subscribeOrganizationsStore,
    readOrganizationsSnapshot,
    getServerOrganizationsSnapshot
  );
}

export function findOrganizationById(
  organizations: TeamDetail[],
  id: string | undefined
): TeamDetail | null {
  if (!id) return null;
  const decoded = decodeURIComponent(id);
  return (
    organizations.find(
      (org) => org.id === decoded || org.slug === decoded
    ) ?? null
  );
}
