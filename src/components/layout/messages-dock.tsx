"use client";

import { useEffect, useRef, useState } from "react";
import { cn } from "@/lib/utils";

interface ChatMessage {
  id: string;
  sender: "them" | "me";
  text: string;
  time: string;
}

type ConversationType = "person" | "group" | "task";

interface Conversation {
  id: string;
  name: string;
  handle: string;
  initials: string;
  unread: number;
  messages: ChatMessage[];
  type: ConversationType;
}

const INITIAL_CONVERSATIONS: Conversation[] = [
  {
    id: "sarah",
    name: "Sarah Chen",
    handle: "@sarahchen",
    initials: "SC",
    unread: 2,
    type: "person",
    messages: [
      {
        id: "m1",
        sender: "them",
        text: "Hey! Left a quick review on feat/auth-workspace.",
        time: "10:42",
      },
      {
        id: "m2",
        sender: "them",
        text: "Can you check the cookie config for HTTPS preview?",
        time: "10:43",
      },
    ],
  },
  {
    id: "marcus",
    name: "Marcus Johnson",
    handle: "@marcusj",
    initials: "MJ",
    unread: 0,
    type: "person",
    messages: [
      {
        id: "m3",
        sender: "me",
        text: "Pushed the updated API schemas to main.",
        time: "09:15",
      },
      {
        id: "m4",
        sender: "them",
        text: "Nice, CI checks are all green now.",
        time: "09:18",
      },
    ],
  },
  {
    id: "elena",
    name: "Elena Rodriguez",
    handle: "@elenarod",
    initials: "ER",
    unread: 0,
    type: "person",
    messages: [
      {
        id: "m5",
        sender: "them",
        text: "Kubernetes rollout finished with zero downtime.",
        time: "Yesterday",
      },
    ],
  },
  {
    id: "dev-team",
    name: "Dev Team",
    handle: "#dev-team",
    initials: "DT",
    unread: 5,
    type: "group",
    messages: [
      {
        id: "m6",
        sender: "them",
        text: "Sprint planning starts at 2pm today",
        time: "11:00",
      },
      {
        id: "m7",
        sender: "them",
        text: "Don't forget to update your Jira tickets",
        time: "11:05",
      },
    ],
  },
  {
    id: "design-team",
    name: "Design Team",
    handle: "#design",
    initials: "DS",
    unread: 1,
    type: "group",
    messages: [
      {
        id: "m8",
        sender: "them",
        text: "New mockups are ready for review",
        time: "09:30",
      },
    ],
  },
  {
    id: "task-auth",
    name: "Auth Implementation",
    handle: "task/123",
    initials: "AI",
    unread: 3,
    type: "task",
    messages: [
      {
        id: "m9",
        sender: "them",
        text: "OAuth2 flow needs review",
        time: "14:20",
      },
      {
        id: "m10",
        sender: "them",
        text: "Token refresh logic is ready",
        time: "14:25",
      },
    ],
  },
  {
    id: "task-dashboard",
    name: "Dashboard Widget",
    handle: "task/456",
    initials: "DW",
    unread: 0,
    type: "task",
    messages: [
      {
        id: "m11",
        sender: "me",
        text: "Added charts component",
        time: "Yesterday",
      },
    ],
  },
];

export function MessagesDock() {
  const [expanded, setExpanded] = useState(false);
  const [conversations, setConversations] =
    useState<Conversation[]>(INITIAL_CONVERSATIONS);
  const [activeId, setActiveId] = useState<string | null>(null);
  const [activeTab, setActiveTab] = useState<ConversationType>("person");
  const [search, setSearch] = useState("");
  const [draft, setDraft] = useState("");
  const messagesEndRef = useRef<HTMLDivElement>(null);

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
  }, [expanded, activeConversation]);

  const openConversation = (id: string) => {
    setActiveId(id);
    setConversations((prev) =>
      prev.map((c) => (c.id === id ? { ...c, unread: 0 } : c))
    );
  };

  const sendMessage = (e: React.FormEvent) => {
    e.preventDefault();
    const text = draft.trim();
    if (!text || !activeConversation) return;

    const now = new Date();
    const time = `${String(now.getHours()).padStart(2, "0")}:${String(
      now.getMinutes()
    ).padStart(2, "0")}`;

    setConversations((prev) =>
      prev.map((c) =>
        c.id === activeConversation.id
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
                },
              ],
            }
          : c
      )
    );
    setDraft("");
  };

  return (
    <aside
      aria-label="Messages"
      className={cn(
        "fixed bottom-0 right-4 sm:right-6 z-40 flex flex-col overflow-hidden rounded-t-md bg-panel shadow-[0_-6px_30px_rgba(1,4,9,0.85)] transition-all duration-200",
        "w-[calc(100vw-2rem)] sm:w-[340px]"
      )}
    >
      {/* Dock Header Bar (always docked flush to bottom) */}
      <button
        type="button"
        onClick={() => setExpanded((prev) => !prev)}
        aria-expanded={expanded}
        className="flex h-10 w-full items-center justify-between gap-3 bg-panel-hover/90 px-3.5 text-left transition-colors duration-150 hover:bg-panel-hover focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-inset focus-visible:ring-accent cursor-pointer"
      >
        <span className="flex items-center gap-2.5 min-w-0">
          <svg
            viewBox="0 0 16 16"
            className="h-4 w-4 shrink-0 fill-accent"
            aria-hidden
          >
            <path d="M1.75 1h12.5c.966 0 1.75.784 1.75 1.75v8.5A1.75 1.75 0 0 1 14.25 13H8.061l-2.574 2.573A1.458 1.458 0 0 1 3 14.543V13H1.75A1.75 1.75 0 0 1 0 11.25v-8.5C0 1.784.784 1 1.75 1ZM1.5 2.75v8.5c0 .138.112.25.25.25h2a.75.75 0 0 1 .75.75v2.19l2.72-2.72a.749.749 0 0 1 .53-.22h6.5a.25.25 0 0 0 .25-.25v-8.5a.25.25 0 0 0-.25-.25H1.75a.25.25 0 0 0-.25.25Z" />
          </svg>
          <span className="truncate text-xs font-semibold text-fg">
            Messages
          </span>
          {totalUnread > 0 && (
            <span className="inline-flex h-4 min-w-4 items-center justify-center rounded-sm bg-accent-emphasis px-1 font-mono text-[10px] font-bold text-white tabular-nums">
              {totalUnread}
            </span>
          )}
        </span>

        <svg
          viewBox="0 0 16 16"
          className={cn(
            "h-3.5 w-3.5 shrink-0 fill-fg-muted transition-transform duration-150",
            expanded && "rotate-180"
          )}
          aria-hidden
        >
          <path d="M3.22 10.78a.75.75 0 0 1 0-1.06l4.25-4.25a.75.75 0 0 1 1.06 0l4.25 4.25a.749.749 0 0 1-.326 1.275.749.749 0 0 1-.734-.215L8 7.06 4.28 10.78a.75.75 0 0 1-1.06 0Z" />
        </svg>
      </button>

      {/* Expandable Messaging Panel */}
      {expanded && (
        <div className="flex h-[400px] flex-col border-t border-border-muted/60 bg-panel">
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
                  className="flex h-7 w-7 items-center justify-center rounded-sm text-fg-muted transition-colors hover:bg-panel-hover hover:text-fg cursor-pointer"
                >
                  <svg
                    viewBox="0 0 16 16"
                    className="h-3.5 w-3.5 fill-current"
                    aria-hidden
                  >
                    <path d="M7.78 12.53a.75.75 0 0 1-1.06 0L2.47 8.28a.75.75 0 0 1 0-1.06l4.25-4.25a.751.751 0 0 1 1.042.018.751.751 0 0 1 .018 1.042L4.81 7h7.44a.75.75 0 0 1 0 1.5H4.81l2.97 2.97a.75.75 0 0 1 0 1.06Z" />
                  </svg>
                </button>
                <span className="flex h-7 w-7 shrink-0 items-center justify-center rounded-sm bg-accent-emphasis text-[11px] font-bold text-white">
                  {activeConversation.initials}
                </span>
                <div className="min-w-0">
                  <p className="truncate text-xs font-semibold text-fg">
                    {activeConversation.name}
                  </p>
                  <p className="truncate text-[11px] text-fg-muted">
                    {activeConversation.handle}
                  </p>
                </div>
              </div>

              {/* Message History */}
              <div className="flex-1 space-y-2.5 overflow-y-auto p-3">
                {activeConversation.messages.map((msg) => (
                  <div
                    key={msg.id}
                    className={cn(
                      "flex flex-col max-w-[82%] gap-1",
                      msg.sender === "me"
                        ? "ml-auto items-end"
                        : "mr-auto items-start"
                    )}
                  >
                    <div
                      className={cn(
                        "rounded-sm px-3 py-2 text-xs leading-relaxed",
                        msg.sender === "me"
                          ? "bg-accent-emphasis text-white"
                          : "bg-canvas-inset text-fg"
                      )}
                    >
                      {msg.text}
                    </div>
                    <span className="font-mono text-[10px] text-fg-subtle tabular-nums">
                      {msg.time}
                    </span>
                  </div>
                ))}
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
                  placeholder="Write a message..."
                  className="h-9 flex-1 rounded-sm bg-canvas-inset px-3 text-xs text-fg placeholder:text-fg-subtle outline-none focus:ring-2 focus:ring-accent"
                />
                <button
                  type="submit"
                  disabled={!draft.trim()}
                  className="inline-flex h-9 items-center justify-center rounded-sm bg-accent-emphasis px-3 text-xs font-semibold text-white transition-colors hover:bg-accent disabled:cursor-not-allowed disabled:opacity-50 cursor-pointer"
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
                  className="h-8 w-full rounded-sm bg-canvas-inset px-2.5 text-xs text-fg placeholder:text-fg-subtle outline-none focus:ring-2 focus:ring-accent"
                />
              </div>

              {/* Tab Selector */}
              <div className="flex border-b border-border-muted/50">
                <button
                  type="button"
                  onClick={() => setActiveTab("person")}
                  className={cn(
                    "flex-1 px-3 py-2 text-xs font-medium transition-colors cursor-pointer",
                    activeTab === "person"
                      ? "text-accent border-b-2 border-accent"
                      : "text-fg-muted hover:text-fg"
                  )}
                >
                  Pessoas
                </button>
                <button
                  type="button"
                  onClick={() => setActiveTab("group")}
                  className={cn(
                    "flex-1 px-3 py-2 text-xs font-medium transition-colors cursor-pointer",
                    activeTab === "group"
                      ? "text-accent border-b-2 border-accent"
                      : "text-fg-muted hover:text-fg"
                  )}
                >
                  Grupos
                </button>
                <button
                  type="button"
                  onClick={() => setActiveTab("task")}
                  className={cn(
                    "flex-1 px-3 py-2 text-xs font-medium transition-colors cursor-pointer",
                    activeTab === "task"
                      ? "text-accent border-b-2 border-accent"
                      : "text-fg-muted hover:text-fg"
                  )}
                >
                  Tarefas
                </button>
              </div>

              {/* Conversation List */}
              <div className="flex-1 overflow-y-auto divide-y divide-border-muted/40">
                {filteredConversations.map((conv) => {
                  const lastMsg = conv.messages[conv.messages.length - 1];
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
                      <span className="flex h-8 w-8 shrink-0 items-center justify-center rounded-sm bg-accent-emphasis text-xs font-bold text-white">
                        {conv.initials}
                      </span>
                      <div className="min-w-0 flex-1">
                        <div className="flex items-center justify-between gap-2">
                          <span className="truncate text-xs font-semibold text-fg">
                            {conv.name}
                          </span>
                          <span className="shrink-0 font-mono text-[10px] text-fg-subtle tabular-nums">
                            {lastMsg?.time}
                          </span>
                        </div>
                        <p className="mt-0.5 truncate text-[11px] text-fg-muted">
                          {lastMsg?.text}
                        </p>
                      </div>
                      {conv.unread > 0 && (
                        <span className="inline-flex h-4 min-w-4 shrink-0 items-center justify-center rounded-sm bg-accent-emphasis px-1 font-mono text-[10px] font-bold text-white tabular-nums">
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
      )}
    </aside>
  );
}
