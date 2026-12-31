"use client";

import { useSyncExternalStore } from "react";
import {
  INITIAL_MARKETPLACE_LISTINGS,
  type MarketplaceComment,
  type MarketplaceListing,
} from "@/lib/marketplace";

const EMPTY_SET: ReadonlySet<string> = new Set();
const EMPTY_COMMENTS: Record<string, MarketplaceComment[]> = {};
const EMPTY_LIKED: ReadonlySet<string> = new Set();

let listingsState: MarketplaceListing[] = INITIAL_MARKETPLACE_LISTINGS;
let savedIdsState: Set<string> = new Set();
let acquiredIdsState: Set<string> = new Set();
let extraCommentsState: Record<string, MarketplaceComment[]> = {};
let likedCommentIdsState: Set<string> = new Set();

const listeners = new Set<() => void>();

function subscribe(callback: () => void) {
  listeners.add(callback);
  return () => listeners.delete(callback);
}

function emit() {
  listeners.forEach((listener) => listener());
}

export function publishMarketplaceListing(listing: MarketplaceListing) {
  listingsState = [listing, ...listingsState];
  emit();
}

export function removeMarketplaceListing(id: string) {
  listingsState = listingsState.filter((item) => item.id !== id);
  if (savedIdsState.has(id)) {
    const next = new Set(savedIdsState);
    next.delete(id);
    savedIdsState = next;
  }
  emit();
}

export function toggleSavedMarketplaceListing(id: string): boolean {
  const next = new Set(savedIdsState);
  const willSave = !next.has(id);
  if (willSave) next.add(id);
  else next.delete(id);
  savedIdsState = next;
  emit();
  return willSave;
}

export function acquireMarketplaceListing(id: string): boolean {
  if (acquiredIdsState.has(id)) return false;
  acquiredIdsState = new Set(acquiredIdsState).add(id);
  emit();
  return true;
}

export function addMarketplaceComment(
  listingId: string,
  comment: MarketplaceComment
) {
  const existing = extraCommentsState[listingId] ?? [];
  extraCommentsState = {
    ...extraCommentsState,
    [listingId]: [comment, ...existing],
  };
  emit();
}

export function toggleMarketplaceCommentLike(commentId: string) {
  const next = new Set(likedCommentIdsState);
  if (next.has(commentId)) next.delete(commentId);
  else next.add(commentId);
  likedCommentIdsState = next;
  emit();
}

export function useMarketplaceListings(): MarketplaceListing[] {
  return useSyncExternalStore(
    subscribe,
    () => listingsState,
    () => INITIAL_MARKETPLACE_LISTINGS
  );
}

export function useSavedMarketplaceIds(): ReadonlySet<string> {
  return useSyncExternalStore(
    subscribe,
    () => savedIdsState,
    () => EMPTY_SET
  );
}

export function useAcquiredMarketplaceIds(): ReadonlySet<string> {
  return useSyncExternalStore(
    subscribe,
    () => acquiredIdsState,
    () => EMPTY_SET
  );
}

export function useExtraMarketplaceComments(): Record<
  string,
  MarketplaceComment[]
> {
  return useSyncExternalStore(
    subscribe,
    () => extraCommentsState,
    () => EMPTY_COMMENTS
  );
}

export function useLikedMarketplaceCommentIds(): ReadonlySet<string> {
  return useSyncExternalStore(
    subscribe,
    () => likedCommentIdsState,
    () => EMPTY_LIKED
  );
}
