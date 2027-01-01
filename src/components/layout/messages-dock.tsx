"use client";

import { useEffect, useRef, useState } from "react";
import { cn } from "@/lib/utils";
import {
  AUTO_REPLIES,
  GROUP_REPLIERS,
  INITIAL_CONVERSATIONS,
  TODAY,
  type Conversation,
  type ConversationType,
  type MessageStatus,
} from "./messages-data";

const CONVERSATION_TABS: { id: ConversationType; label: string }[] = [
  { id: "person", label: "People" },
  { id: "group", label: "Groups" },
  { id: "task", label: "Tasks" },
];

function TypingDots() {
  return (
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
}

function StatusTicks({ status }: { status: MessageStatus }) {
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
}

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
  const activeIdRef = useRef<string | null>(activeId);
  const expandedRef = useRef<boolean>(expanded);

  useEffect(() => {
    activeIdRef.current = activeId;
    expandedRef.current = expanded;
  }, [activeId, expanded]);

  const totalUnread = conversations.reduce((sum, c) => sum + c.unread, 0);
  const activeConversation =
    conversations.find((c) => c.id === activeId) ?? null;

  const filteredConversations = conversations.filter((c) => {
    if (c.type !== activeTab) return false;
    const q = search.trim().toLowerCase();
    if (!q) return true;
    return c.name.toLowerCase().includes(q) || c.handle.toLowerCase().includes(q);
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

    if (typingTimerRef.current) clearTimeout(typingTimerRef.current);
    if (replyTimerRef.current) clearTimeout(replyTimerRef.current);

    typingTimerRef.current = setTimeout(() => {
      typingTimerRef.current = null;
      setTypingFor(conversationId);
    }, 900);
    replyTimerRef.current = setTimeout(() => {
      replyTimerRef.current = null;
      setTypingFor(null);
      const isViewingConversation =
        expandedRef.current && activeIdRef.current === conversationId;
      setConversations((prev) =>
        prev.map((c) =>
          c.id === conversationId
            ? {
                ...c,
                unread: isViewingConversation ? 0 : c.unread + 1,
                messages: [
                  ...c.messages,
                  {
                    id: `m-${Date.now()}-reply`,
                    sender: "them",
                    author: isGroup ? replyAuthor : undefined,
                    text: AUTO_REPLIES[Math.floor(Math.random() * AUTO_REPLIES.length)],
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

  return (
    <aside
      aria-label="Messages"
      className="fixed bottom-5 right-5 z-40 sm:bottom-6 sm:right-6"
    >
      <div className="relative h-14 w-14">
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

            <div className="flex min-h-0 flex-1 flex-col">
              {activeConversation ? (
                <>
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

                  <div className="flex border-b border-border-muted/50">
                    {CONVERSATION_TABS.map((tab) => (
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

                  <div className="flex-1 overflow-y-auto divide-y divide-border-muted/40">
                    {filteredConversations.map((conv) => {
                      const lastMsg = conv.messages[conv.messages.length - 1];
                      const lastDay =
                        lastMsg?.day === TODAY
                          ? lastMsg.time
                          : (lastMsg?.day ?? lastMsg?.time);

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
