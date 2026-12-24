"use client";

import { useEffect, useRef, useState } from "react";
import { cn } from "@/lib/utils";

type MessageStatus = "sent" | "delivered" | "read";

interface ChatMessage {
  id: string;
  sender: "them" | "me";
  /** Display name shown above the bubble for group "them" messages */
  author?: string;
  text: string;
  time: string;
  /** Day separator label, e.g. "Today", "Yesterday", "Mon" */
  day?: string;
  status?: MessageStatus;
}

type ConversationType = "person" | "group" | "task";

interface Conversation {
  id: string;
  name: string;
  handle: string;
  initials: string;
  /** Avatar background color */
  color: string;
  unread: number;
  /** Short context shown under the name in the thread header */
  status?: string;
  messages: ChatMessage[];
  type: ConversationType;
}

const TODAY = "Today";
const YESTERDAY = "Yesterday";

const INITIAL_CONVERSATIONS: Conversation[] = [
  {
    id: "sarah",
    name: "Sarah Chen",
    handle: "@sarahchen",
    initials: "SC",
    color: "#2f81f7",
    unread: 2,
    status: "Senior Frontend Engineer · React Architecture",
    type: "person",
    messages: [
      {
        id: "m1",
        sender: "them",
        text: "Hey! Left a quick review on feat/auth-workspace — the middleware approach looks solid.",
        time: "10:42",
        day: YESTERDAY,
      },
      {
        id: "m2",
        sender: "me",
        text: "Nice, thanks! I'll address the cookie comments this afternoon.",
        time: "10:45",
        day: YESTERDAY,
        status: "read",
      },
      {
        id: "m3",
        sender: "them",
        text: "Can you check the cookie config for HTTPS preview? It's rejecting SameSite=None without Secure.",
        time: "10:43",
        day: TODAY,
      },
      {
        id: "m4",
        sender: "them",
        text: "Also pushed a fix to the token refresh race condition on staging.",
        time: "11:02",
        day: TODAY,
      },
      {
        id: "m5",
        sender: "me",
        text: "On it — reviewing now.",
        time: "11:05",
        day: TODAY,
        status: "delivered",
      },
    ],
  },
  {
    id: "marcus",
    name: "Marcus Johnson",
    handle: "@marcusj",
    initials: "MJ",
    color: "#3fb950",
    unread: 0,
    status: "Backend Engineer · Distributed Systems",
    type: "person",
    messages: [
      {
        id: "m6",
        sender: "me",
        text: "Pushed the updated API schemas to main.",
        time: "09:15",
        day: YESTERDAY,
        status: "read",
      },
      {
        id: "m7",
        sender: "them",
        text: "Nice, CI checks are all green now.",
        time: "09:18",
        day: YESTERDAY,
      },
      {
        id: "m8",
        sender: "them",
        text: "The new pagination cursor works way better than offset — page load dropped ~40%.",
        time: "09:20",
        day: YESTERDAY,
      },
      {
        id: "m9",
        sender: "me",
        text: "Agreed. Want me to write it up in the eng handbook?",
        time: "09:31",
        day: YESTERDAY,
        status: "read",
      },
      {
        id: "m10",
        sender: "them",
        text: "Yes please — I'll review the draft tomorrow morning.",
        time: "09:33",
        day: YESTERDAY,
      },
    ],
  },
  {
    id: "elena",
    name: "Elena Rodriguez",
    handle: "@elenarod",
    initials: "ER",
    color: "#a371f7",
    unread: 0,
    status: "DevOps Engineer · Cloud Infrastructure",
    type: "person",
    messages: [
      {
        id: "m11",
        sender: "them",
        text: "Kubernetes rollout finished with zero downtime.",
        time: "Yesterday",
        day: "Mon",
      },
      {
        id: "m12",
        sender: "them",
        text: "The canary at 5% looked clean, so we promoted to 100%.",
        time: "Mon",
        day: "Mon",
      },
      {
        id: "m13",
        sender: "me",
        text: "Great work! Latency graphs look smooth too.",
        time: "Mon",
        day: "Mon",
        status: "read",
      },
      {
        id: "m14",
        sender: "them",
        text: "Thanks! Next up: automating the rollback runbook with Argo Rollouts.",
        time: "Mon",
        day: "Mon",
      },
    ],
  },
  {
    id: "david",
    name: "David Kim",
    handle: "@davidkim",
    initials: "DK",
    color: "#d29922",
    unread: 1,
    status: "Mobile Developer · Flutter",
    type: "person",
    messages: [
      {
        id: "m15",
        sender: "them",
        text: "The new onboarding flow is ready for QA on TestFlight.",
        time: "16:20",
        day: TODAY,
      },
      {
        id: "m16",
        sender: "me",
        text: "Downloading now — will test the biometric login path first.",
        time: "16:34",
        day: TODAY,
        status: "read",
      },
      {
        id: "m17",
        sender: "them",
        text: "Perfect. Heads up: Android build is ~2 days behind due to the Play signing rotation.",
        time: "16:41",
        day: TODAY,
      },
    ],
  },
  {
    id: "priya",
    name: "Priya Nair",
    handle: "@priyanair",
    initials: "PN",
    color: "#f778ba",
    unread: 0,
    status: "ML Engineer · Embeddings",
    type: "person",
    messages: [
      {
        id: "m18",
        sender: "them",
        text: "Vector index rebuild finished — recall@10 is up to 0.94.",
        time: "08:12",
        day: TODAY,
      },
      {
        id: "m19",
        sender: "them",
        text: "Latency is still under 30ms p95, so we're good to ship the new ranking.",
        time: "08:15",
        day: TODAY,
      },
      {
        id: "m20",
        sender: "me",
        text: "Impressive. Can we A/B it against the old ranker this week?",
        time: "08:40",
        day: TODAY,
        status: "read",
      },
      {
        id: "m21",
        sender: "them",
        text: "Setting it up now — flag is `search_v2_ranker` for internal users first.",
        time: "08:44",
        day: TODAY,
      },
    ],
  },
  {
    id: "dev-team",
    name: "Dev Team",
    handle: "#dev-team",
    initials: "DT",
    color: "#58a6ff",
    unread: 5,
    status: "12 members · Platform engineering",
    type: "group",
    messages: [
      {
        id: "m22",
        sender: "them",
        author: "Sarah Chen",
        text: "Sprint planning starts at 2pm today — bring your velocity numbers.",
        time: "11:00",
        day: TODAY,
      },
      {
        id: "m23",
        sender: "them",
        author: "Marcus Johnson",
        text: "I'll share the API deprecation timeline before the meeting.",
        time: "11:03",
        day: TODAY,
      },
      {
        id: "m24",
        sender: "them",
        author: "Elena Rodriguez",
        text: "Reminder: staging deploys are frozen Thursday for the load test.",
        time: "11:05",
        day: TODAY,
      },
      {
        id: "m25",
        sender: "me",
        text: "Don't forget to update your Jira tickets before EOD.",
        time: "11:07",
        day: TODAY,
        status: "delivered",
      },
      {
        id: "m26",
        sender: "them",
        author: "David Kim",
        text: "Mobile side is blocked on the Play signing issue — ETA is Friday now.",
        time: "11:12",
        day: TODAY,
      },
      {
        id: "m27",
        sender: "them",
        author: "Priya Nair",
        text: "Vector search v2 is live behind the flag — numbers look great so far.",
        time: "11:20",
        day: TODAY,
      },
    ],
  },
  {
    id: "design-team",
    name: "Design Team",
    handle: "#design",
    initials: "DS",
    color: "#db6d28",
    unread: 1,
    status: "8 members · Product design",
    type: "group",
    messages: [
      {
        id: "m28",
        sender: "them",
        author: "Anna Williams",
        text: "New mockups are ready for review — checking the empty states too.",
        time: "09:30",
        day: TODAY,
      },
      {
        id: "m29",
        sender: "me",
        text: "The dark mode contrast on the charts looks much better now.",
        time: "09:47",
        day: TODAY,
        status: "read",
      },
      {
        id: "m30",
        sender: "them",
        author: "Anna Williams",
        text: "Thanks! I'll export the tokens to Figma variables tonight.",
        time: "09:52",
        day: TODAY,
      },
    ],
  },
  {
    id: "backend-guild",
    name: "Backend Guild",
    handle: "#backend-guild",
    initials: "BG",
    color: "#39c5cf",
    unread: 0,
    status: "21 members · Services & infra",
    type: "group",
    messages: [
      {
        id: "m31",
        sender: "them",
        author: "Marcus Johnson",
        text: "Proposal: move the job queue from Redis lists to a proper stream with consumer groups.",
        time: "14:10",
        day: YESTERDAY,
      },
      {
        id: "m32",
        sender: "them",
        author: "Elena Rodriguez",
        text: "Strong +1 — we hit head-of-line blocking twice last sprint.",
        time: "14:15",
        day: YESTERDAY,
      },
      {
        id: "m33",
        sender: "me",
        text: "I'll spike a PoC with at-least-once delivery semantics this week.",
        time: "14:22",
        day: YESTERDAY,
        status: "read",
      },
      {
        id: "m34",
        sender: "them",
        author: "Marcus Johnson",
        text: "Perfect. Let's review the RFC async — no meeting needed.",
        time: "14:25",
        day: YESTERDAY,
      },
    ],
  },
  {
    id: "release-crew",
    name: "Release Crew",
    handle: "#release-crew",
    initials: "RC",
    color: "#8b949e",
    unread: 3,
    status: "6 members · Releases & changelogs",
    type: "group",
    messages: [
      {
        id: "m35",
        sender: "them",
        author: "Elena Rodriguez",
        text: "v2.4.0 release candidate is cut — changelog draft is in the wiki.",
        time: "10:05",
        day: TODAY,
      },
      {
        id: "m36",
        sender: "them",
        author: "David Kim",
        text: "Mobile binaries are still pending Play signing — flagging again.",
        time: "10:11",
        day: TODAY,
      },
      {
        id: "m37",
        sender: "them",
        author: "Sarah Chen",
        text: "Web and API artifacts look good. I'll run the smoke suite at 3pm.",
        time: "10:18",
        day: TODAY,
      },
    ],
  },
  {
    id: "task-auth",
    name: "Auth Implementation",
    handle: "task/123",
    initials: "AI",
    color: "#f85149",
    unread: 3,
    status: "Task · OAuth2 & sessions",
    type: "task",
    messages: [
      {
        id: "m38",
        sender: "them",
        text: "OAuth2 flow needs review — the redirect URI validation is too permissive.",
        time: "14:20",
        day: YESTERDAY,
      },
      {
        id: "m39",
        sender: "them",
        text: "Token refresh logic is ready, but rotation on reuse needs a decision.",
        time: "14:25",
        day: YESTERDAY,
      },
      {
        id: "m40",
        sender: "me",
        text: "Agreed on rotation — let's invalidate the whole family on reuse detection.",
        time: "14:40",
        day: YESTERDAY,
        status: "read",
      },
      {
        id: "m41",
        sender: "them",
        text: "Works for me. I'll update the RFC and tag you for sign-off.",
        time: "14:44",
        day: YESTERDAY,
      },
      {
        id: "m42",
        sender: "them",
        text: "Also: session cookie maxAge is 7d — should we shorten it for sensitive scopes?",
        time: "09:05",
        day: TODAY,
      },
    ],
  },
  {
    id: "task-dashboard",
    name: "Dashboard Widget",
    handle: "task/456",
    initials: "DW",
    color: "#2ea043",
    unread: 0,
    status: "Task · Analytics widgets",
    type: "task",
    messages: [
      {
        id: "m43",
        sender: "me",
        text: "Added charts component — recharts was too heavy, went with a custom SVG sparkline.",
        time: "Yesterday",
        day: "Mon",
        status: "read",
      },
      {
        id: "m44",
        sender: "them",
        text: "Bundle size delta looks fine (+12kb gzipped). Ship it.",
        time: "Mon",
        day: "Mon",
      },
      {
        id: "m45",
        sender: "me",
        text: "Merged. Will wire up the date-range filter next.",
        time: "Mon",
        day: "Mon",
        status: "read",
      },
    ],
  },
  {
    id: "task-api-gateway",
    name: "API Gateway Migration",
    handle: "task/789",
    initials: "AG",
    color: "#6639ba",
    unread: 0,
    status: "Task · Infra migration",
    type: "task",
    messages: [
      {
        id: "m46",
        sender: "them",
        text: "Phase 1 complete: 60% of routes now go through the new gateway.",
        time: "13:15",
        day: TODAY,
      },
      {
        id: "m47",
        sender: "them",
        text: "Error rate is flat. Remaining routes are the websocket ones — need a different approach.",
        time: "13:18",
        day: TODAY,
      },
      {
        id: "m48",
        sender: "me",
        text: "Let's keep websockets on the old path for now and revisit in the next phase.",
        time: "13:30",
        day: TODAY,
        status: "read",
      },
    ],
  },
  {
    id: "task-mobile-redesign",
    name: "Mobile App Redesign",
    handle: "task/321",
    initials: "MR",
    color: "#db61a2",
    unread: 2,
    status: "Task · iOS & Android",
    type: "task",
    messages: [
      {
        id: "m49",
        sender: "them",
        text: "New navigation pattern is approved by design — bottom tabs + contextual actions.",
        time: "15:02",
        day: TODAY,
      },
      {
        id: "m50",
        sender: "them",
        text: "I'll start the Flutter implementation Monday. Need the updated icon set first.",
        time: "15:05",
        day: TODAY,
      },
      {
        id: "m51",
        sender: "them",
        text: "Ping @davidkim — can you export the SVGs by Friday?",
        time: "15:07",
        day: TODAY,
      },
    ],
  },
];

const AUTO_REPLIES = [
  "Got it — I'll take a look and get back to you.",
  "Sounds good, thanks for the update!",
  "Let me check and revert with details.",
  "Nice work! I'll review it in the next sync.",
  "Perfect, adding it to my list.",
];

const GROUP_REPLIERS: Record<string, string> = {
  "dev-team": "Sarah Chen",
  "design-team": "Anna Williams",
  "backend-guild": "Marcus Johnson",
  "release-crew": "Elena Rodriguez",
};

const TypingDots = () => (
  <span className="inline-flex items-center gap-1 px-1 py-0.5" aria-label="typing">
    {[0, 1, 2].map((i) => (
      <span
        key={i}
        className="h-1.5 w-1.5 animate-pulse rounded-full bg-fg-muted"
        style={{ animationDelay: `${i * 160}ms` }}
      />
    ))}
  </span>
);

const StatusTicks = ({ status }: { status: MessageStatus }) => {
  if (status === "sent") {
    return (
      <svg viewBox="0 0 16 16" className="h-3 w-3 fill-fg-subtle" aria-label="sent">
        <path d="M11.28 6.78a.75.75 0 0 0-1.06-1.06L7.25 8.69 5.78 7.22a.75.75 0 0 0-1.06 1.06l2 2a.75.75 0 0 0 1.06 0l3.5-3.5Z" />
      </svg>
    );
  }
  return (
    <svg
      viewBox="0 0 16 16"
      className={cn("h-3 w-3", status === "read" ? "fill-accent" : "fill-fg-subtle")}
      aria-label={status}
    >
      <path d="M1.75 1h12.5c.966 0 1.75.784 1.75 1.75v8.5A1.75 1.75 0 0 1 14.25 13H8.061l-2.574 2.573A1.458 1.458 0 0 1 3 14.543V13H1.75A1.75 1.75 0 0 1 0 11.25v-8.5C0 1.784.784 1 1.75 1Z" />
      <path d="M3.5 7.5l2 2 4-4" fill="none" stroke="currentColor" strokeWidth="1.2" />
    </svg>
  );
};

export function MessagesDock() {
  const [expanded, setExpanded] = useState(false);
  const [conversations, setConversations] =
    useState<Conversation[]>(INITIAL_CONVERSATIONS);
  const [activeId, setActiveId] = useState<string | null>(null);
  const [activeTab, setActiveTab] = useState<ConversationType>("person");
  const [search, setSearch] = useState("");
  const [draft, setDraft] = useState("");
  const [typingFor, setTypingFor] = useState<string | null>(null);
  const messagesEndRef = useRef<HTMLDivElement>(null);
  const replyTimerRef = useRef<ReturnType<typeof setTimeout> | null>(null);
  const typingTimerRef = useRef<ReturnType<typeof setTimeout> | null>(null);

  const totalUnread = conversations.reduce((sum, c) => sum + c.unread, 0);
  const activeConversation =
    conversations.find((c) => c.id === activeId) ?? null;

  const filteredConversations = conversations.filter((c) => {
    if (c.type !== activeTab) return false;
    const q = search.trim().toLowerCase();
    if (!q) return true;
    return (
      c.name.toLowerCase().includes(q) || c.handle.toLowerCase().includes(q)
    );
  });

  useEffect(() => {
    if (expanded && activeConversation) {
      messagesEndRef.current?.scrollIntoView({ behavior: "smooth" });
    }
  }, [expanded, activeConversation, typingFor]);

  useEffect(
    () => () => {
      if (replyTimerRef.current) clearTimeout(replyTimerRef.current);
      if (typingTimerRef.current) clearTimeout(typingTimerRef.current);
    },
    []
  );

  const openConversation = (id: string) => {
    setActiveId(id);
    setConversations((prev) =>
      prev.map((c) => (c.id === id ? { ...c, unread: 0 } : c))
    );
  };

  const sendMessage = (e: React.FormEvent) => {
    e.preventDefault();
    const text = draft.trim();
    if (!text || !activeConversation || typingFor) return;

    const now = new Date();
    const time = `${String(now.getHours()).padStart(2, "0")}:${String(
      now.getMinutes()
    ).padStart(2, "0")}`;

    const conversationId = activeConversation.id;
    const isGroup = activeConversation.type === "group";
    const replyAuthor = isGroup
      ? (GROUP_REPLIERS[conversationId] ?? activeConversation.name)
      : undefined;

    setConversations((prev) =>
      prev.map((c) =>
        c.id === conversationId
          ? {
              ...c,
              unread: 0,
              messages: [
                ...c.messages,
                {
                  id: `m-${Date.now()}`,
                  sender: "me",
                  text,
                  time,
                  day: TODAY,
                  status: "sent",
                },
              ],
            }
          : c
      )
    );
    setDraft("");

    // Simulate the other side typing, then reply (mock behavior only).
    typingTimerRef.current = setTimeout(() => setTypingFor(conversationId), 900);
    replyTimerRef.current = setTimeout(() => {
      setTypingFor(null);
      setConversations((prev) =>
        prev.map((c) =>
          c.id === conversationId
            ? {
                ...c,
                unread: activeId === conversationId ? 0 : c.unread + 1,
                messages: [
                  ...c.messages,
                  {
                    id: `m-${Date.now()}-reply`,
                    sender: "them",
                    author: isGroup ? replyAuthor : undefined,
                    text:
                      AUTO_REPLIES[
                        Math.floor(Math.random() * AUTO_REPLIES.length)
                      ],
                    time: new Date().toLocaleTimeString("en-US", {
                      hour: "2-digit",
                      minute: "2-digit",
                      hour12: false,
                    }),
                    day: TODAY,
                  },
                ],
              }
            : c
        )
      );
    }, 2600);
  };

  const tabs: { id: ConversationType; label: string }[] = [
    { id: "person", label: "People" },
    { id: "group", label: "Groups" },
    { id: "task", label: "Tasks" },
  ];

  return (
    <aside
      aria-label="Messages"
      className="fixed bottom-5 right-5 z-40 sm:bottom-6 sm:right-6"
    >
      <div className="relative h-14 w-14">
        {/* Floating action button — hides while the chat panel is open */}
        <button
          type="button"
          onClick={() => setExpanded(true)}
          aria-label="Open messages"
          aria-expanded={expanded}
          className={cn(
            "group absolute bottom-0 right-0 flex h-14 w-14 cursor-pointer items-center justify-center rounded-full bg-accent-emphasis text-white shadow-lg transition-colors duration-200 hover:bg-accent focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-accent",
            expanded && "pointer-events-none scale-50 opacity-0"
          )}
        >
          <svg viewBox="0 0 16 16" className="h-6 w-6 fill-current" aria-hidden>
            <path d="M1.75 1h12.5c.966 0 1.75.784 1.75 1.75v8.5A1.75 1.75 0 0 1 14.25 13H8.061l-2.574 2.573A1.458 1.458 0 0 1 3 14.543V13H1.75A1.75 1.75 0 0 1 0 11.25v-8.5C0 1.784.784 1 1.75 1ZM1.5 2.75v8.5c0 .138.112.25.25.25h2a.75.75 0 0 1 .75.75v2.19l2.72-2.72a.749.749 0 0 1 .53-.22h6.5a.25.25 0 0 0 .25-.25v-8.5a.25.25 0 0 0-.25-.25H1.75a.25.25 0 0 0-.25.25Z" />
          </svg>
          {totalUnread > 0 && (
            <span className="absolute -right-1 -top-1 inline-flex h-5 min-w-5 items-center justify-center rounded-none bg-danger px-1.5 font-mono text-[10px] font-bold text-white tabular-nums ring-2 ring-bg">
              {totalUnread}
            </span>
          )}
        </button>

        {/* Chat panel — fixed size, scales/fades in anchored to the bottom-right corner */}
        <div
          aria-hidden={!expanded}
          className={cn(
            "absolute bottom-0 right-0 flex h-[min(560px,calc(100vh-4rem))] w-[min(380px,calc(100vw-2.5rem))] origin-bottom-right flex-col overflow-hidden rounded-none border border-border bg-panel shadow-xl transition-all duration-200 ease-[cubic-bezier(0.32,0.72,0,1)]",
            expanded
              ? "scale-100 opacity-100"
              : "pointer-events-none invisible scale-50 opacity-0"
          )}
        >
          <div className="flex h-full min-h-0 flex-col">
            {/* Panel Header */}
            <div className="flex h-11 shrink-0 items-center justify-between gap-3 border-b border-border-muted/60 bg-panel-hover/60 px-3.5">
              <span className="flex items-center gap-2.5 min-w-0">
                <svg viewBox="0 0 16 16" className="h-4 w-4 shrink-0 fill-accent" aria-hidden>
                  <path d="M1.75 1h12.5c.966 0 1.75.784 1.75 1.75v8.5A1.75 1.75 0 0 1 14.25 13H8.061l-2.574 2.573A1.458 1.458 0 0 1 3 14.543V13H1.75A1.75 1.75 0 0 1 0 11.25v-8.5C0 1.784.784 1 1.75 1ZM1.5 2.75v8.5c0 .138.112.25.25.25h2a.75.75 0 0 1 .75.75v2.19l2.72-2.72a.749.749 0 0 1 .53-.22h6.5a.25.25 0 0 0 .25-.25v-8.5a.25.25 0 0 0-.25-.25H1.75a.25.25 0 0 0-.25.25Z" />
                </svg>
                <span className="truncate text-xs font-semibold text-fg">
                  Messages
                </span>
                {totalUnread > 0 && (
                  <span className="inline-flex h-4 min-w-4 items-center justify-center rounded-none bg-accent-emphasis px-1 font-mono text-[10px] font-bold text-white tabular-nums">
                    {totalUnread}
                  </span>
                )}
              </span>

              <button
                type="button"
                onClick={() => setExpanded(false)}
                aria-label="Close messages"
                className="flex h-7 w-7 items-center justify-center rounded-none text-fg-muted transition-colors hover:bg-panel-hover hover:text-fg cursor-pointer"
              >
                <svg viewBox="0 0 16 16" className="h-3.5 w-3.5 fill-current" aria-hidden>
                  <path d="M3.72 3.72a.75.75 0 0 1 1.06 0L8 6.94l3.22-3.22a.749.749 0 0 1 1.275.326.749.749 0 0 1-.215.734L9.06 8l3.22 3.22a.749.749 0 0 1-.326 1.275.749.749 0 0 1-.734-.215L8 9.06l-3.22 3.22a.749.749 0 0 1-1.275-.326.749.749 0 0 1 .215-.734L6.94 8 3.72 4.78a.75.75 0 0 1 0-1.06Z" />
                </svg>
              </button>
            </div>

            {/* Messaging Panel */}
            <div className="flex min-h-0 flex-1 flex-col">
              {activeConversation ? (
                <>
                  {/* Active Thread Subheader */}
                  <div className="flex items-center gap-2.5 border-b border-border-muted/50 px-3 py-2.5">
                    <button
                      type="button"
                      onClick={() => {
                        setActiveId(null);
                        setActiveTab(activeConversation.type);
                      }}
                      aria-label="Back to conversations"
                      className="flex h-7 w-7 shrink-0 items-center justify-center rounded-none text-fg-muted transition-colors hover:bg-panel-hover hover:text-fg cursor-pointer"
                    >
                      <svg viewBox="0 0 16 16" className="h-3.5 w-3.5 fill-current" aria-hidden>
                        <path d="M7.78 12.53a.75.75 0 0 1-1.06 0L2.47 8.28a.75.75 0 0 1 0-1.06l4.25-4.25a.751.751 0 0 1 1.042.018.751.751 0 0 1 .018 1.042L4.81 7h7.44a.75.75 0 0 1 0 1.5H4.81l2.97 2.97a.75.75 0 0 1 0 1.06Z" />
                      </svg>
                    </button>
                    <span
                      className="flex h-8 w-8 shrink-0 items-center justify-center rounded-none text-[11px] font-bold text-white"
                      style={{ backgroundColor: activeConversation.color }}
                    >
                      {activeConversation.initials}
                    </span>
                    <div className="min-w-0">
                      <p className="truncate text-xs font-semibold text-fg">
                        {activeConversation.name}
                      </p>
                      <p className="truncate text-[11px] text-fg-muted">
                        {activeConversation.status ?? activeConversation.handle}
                      </p>
                    </div>
                  </div>

                  {/* Message History */}
                  <div className="flex-1 space-y-2.5 overflow-y-auto p-3">
                    {activeConversation.messages.map((msg, i) => {
                      const prev = activeConversation.messages[i - 1];
                      const showDay = msg.day && msg.day !== prev?.day;
                      const showAuthor =
                        msg.sender === "them" &&
                        !!msg.author &&
                        msg.author !== prev?.author;
                      return (
                        <div key={msg.id}>
                          {showDay && (
                            <div className="my-3 flex items-center gap-3">
                              <span className="h-px flex-1 bg-border-muted/60" />
                              <span className="text-[10px] font-semibold uppercase tracking-wider text-fg-subtle">
                                {msg.day}
                              </span>
                              <span className="h-px flex-1 bg-border-muted/60" />
                            </div>
                          )}
                          <div
                            className={cn(
                              "flex flex-col max-w-[82%] gap-1 animate-msg-in",
                              msg.sender === "me"
                                ? "ml-auto items-end"
                                : "mr-auto items-start"
                            )}
                          >
                            {showAuthor && (
                              <span className="px-1 text-[10px] font-semibold text-accent">
                                {msg.author}
                              </span>
                            )}
                            <div
                              className={cn(
                                "rounded-none px-3 py-2 text-xs leading-relaxed",
                                msg.sender === "me"
                                  ? "bg-accent-emphasis text-white"
                                  : "bg-canvas-inset text-fg"
                              )}
                            >
                              {msg.text}
                            </div>
                            <span className="flex items-center gap-1 px-1 font-mono text-[10px] text-fg-subtle tabular-nums">
                              {msg.time}
                              {msg.sender === "me" && msg.status && (
                                <StatusTicks status={msg.status} />
                              )}
                            </span>
                          </div>
                        </div>
                      );
                    })}
                    {typingFor === activeConversation.id && (
                      <div className="mr-auto flex max-w-[82%] flex-col items-start gap-1 animate-msg-in">
                        <div className="rounded-none bg-canvas-inset px-3 py-2.5">
                          <TypingDots />
                        </div>
                      </div>
                    )}
                    <div ref={messagesEndRef} />
                  </div>

                  {/* Message Composer */}
                  <form
                    onSubmit={sendMessage}
                    className="flex items-center gap-2 border-t border-border-muted/50 p-2.5"
                  >
                    <input
                      type="text"
                      value={draft}
                      onChange={(e) => setDraft(e.target.value)}
                      placeholder={
                        activeConversation.type === "group"
                          ? `Message #${activeConversation.name.toLowerCase().replace(/\s+/g, "-")}...`
                          : activeConversation.type === "task"
                          ? "Comment on this task..."
                          : "Write a message..."
                      }
                      className="h-9 flex-1 rounded-none bg-canvas-inset px-3 text-xs text-fg placeholder:text-fg-subtle outline-none focus:ring-2 focus:ring-accent"
                    />
                    <button
                      type="submit"
                      disabled={!draft.trim() || !!typingFor}
                      className="inline-flex h-9 items-center justify-center rounded-none bg-accent-emphasis px-3 text-xs font-semibold text-white transition-colors hover:bg-accent disabled:cursor-not-allowed disabled:opacity-50 cursor-pointer"
                    >
                      Send
                    </button>
                  </form>
                </>
              ) : (
                <>
                  {/* Search Bar */}
                  <div className="border-b border-border-muted/50 p-2.5">
                    <input
                      type="text"
                      value={search}
                      onChange={(e) => setSearch(e.target.value)}
                      placeholder={
                        activeTab === "person"
                          ? "Search people..."
                          : activeTab === "group"
                          ? "Search groups..."
                          : "Search tasks..."
                      }
                      className="h-8 w-full rounded-none bg-canvas-inset px-2.5 text-xs text-fg placeholder:text-fg-subtle outline-none focus:ring-2 focus:ring-accent"
                    />
                  </div>

                  {/* Tab Selector */}
                  <div className="flex border-b border-border-muted/50">
                    {tabs.map((tab) => (
                      <button
                        key={tab.id}
                        type="button"
                        onClick={() => setActiveTab(tab.id)}
                        className={cn(
                          "flex-1 px-3 py-2 text-xs font-medium transition-colors cursor-pointer",
                          activeTab === tab.id
                            ? "text-accent border-b-2 border-accent"
                            : "text-fg-muted hover:text-fg"
                        )}
                      >
                        {tab.label}
                      </button>
                    ))}
                  </div>

                  {/* Conversation List */}
                  <div className="flex-1 overflow-y-auto divide-y divide-border-muted/40">
                    {filteredConversations.map((conv) => {
                      const lastMsg = conv.messages[conv.messages.length - 1];
                      const lastDay =
                        lastMsg?.day === TODAY
                          ? lastMsg.time
                          : lastMsg?.day ?? lastMsg?.time;
                      return (
                        <button
                          key={conv.id}
                          type="button"
                          onClick={() => openConversation(conv.id)}
                          className={cn(
                            "flex w-full items-center gap-3 px-3.5 py-3 text-left transition-colors duration-150 hover:bg-panel-hover cursor-pointer",
                            conv.unread > 0 && "bg-accent-subtle/30"
                          )}
                        >
                          <span
                            className="flex h-9 w-9 shrink-0 items-center justify-center rounded-none text-[11px] font-bold text-white"
                            style={{ backgroundColor: conv.color }}
                          >
                            {conv.initials}
                          </span>
                          <div className="min-w-0 flex-1">
                            <div className="flex items-center justify-between gap-2">
                              <span className="truncate text-xs font-semibold text-fg">
                                {conv.name}
                              </span>
                              <span className="shrink-0 font-mono text-[10px] text-fg-subtle tabular-nums">
                                {lastDay}
                              </span>
                            </div>
                            <p className="mt-0.5 truncate text-[11px] text-fg-muted">
                              {conv.type === "group" && lastMsg?.author
                                ? `${lastMsg.author}: ${lastMsg.text}`
                                : lastMsg?.text}
                            </p>
                          </div>
                          {conv.unread > 0 && (
                            <span className="inline-flex h-4 min-w-4 shrink-0 items-center justify-center rounded-none bg-accent-emphasis px-1 font-mono text-[10px] font-bold text-white tabular-nums">
                              {conv.unread}
                            </span>
                          )}
                        </button>
                      );
                    })}
                    {filteredConversations.length === 0 && (
                      <p className="px-4 py-8 text-center text-xs text-fg-muted">
                        {activeTab === "person"
                          ? "No people found."
                          : activeTab === "group"
                          ? "No groups found."
                          : "No tasks found."}
                      </p>
                    )}
                  </div>
                </>
              )}
            </div>
          </div>
        </div>
      </div>
    </aside>
  );
}
