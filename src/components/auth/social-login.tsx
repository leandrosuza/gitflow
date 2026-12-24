"use client";

import { useTransition } from "react";
import { signIn } from "@/lib/actions/auth";
import { cn } from "@/lib/utils";

interface SocialLoginProps {
  className?: string;
}

export function SocialLogin({ className }: SocialLoginProps) {
  const [isPending, startTransition] = useTransition();

  function handleGitHubSignIn() {
    startTransition(async () => {
      await signIn();
    });
  }

  return (
    <div className={cn("flex flex-col gap-4", className)}>
      <div className="relative flex items-center">
        <div className="flex-1 border-t border-border-muted" />
        <span className="px-3 text-xs font-medium text-fg-subtle">
          or
        </span>
        <div className="flex-1 border-t border-border-muted" />
      </div>

      <button
        type="button"
        onClick={handleGitHubSignIn}
        disabled={isPending}
        className="inline-flex h-11 w-full items-center justify-center gap-2.5 rounded-none border border-border bg-bg px-4 text-sm font-medium text-fg transition-all duration-300 hover:border-border-emphasis hover:bg-panel-hover hover:scale-105 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-accent focus-visible:ring-offset-2 focus-visible:ring-offset-bg active:scale-[0.99] disabled:cursor-not-allowed disabled:opacity-60 cursor-pointer whitespace-nowrap"
      >
        {isPending ? (
          <>
            <svg
              className="h-4 w-4 animate-spin text-fg-muted"
              fill="none"
              viewBox="0 0 24 24"
              aria-hidden
            >
              <circle
                className="opacity-25"
                cx="12"
                cy="12"
                r="10"
                stroke="currentColor"
                strokeWidth="4"
              />
              <path
                className="opacity-75"
                fill="currentColor"
                d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4zm2 5.291A7.962 7.962 0 014 12H0c0 3.042 1.135 5.824 3 7.938l3-2.647z"
              />
            </svg>
            <span>Connecting with GitHub…</span>
          </>
        ) : (
          <>
            <svg
              className="h-4 w-4 shrink-0"
              fill="currentColor"
              viewBox="0 0 24 24"
              aria-hidden
            >
              <path
                fillRule="evenodd"
                d="M12 2C6.477 2 2 6.484 2 12.017c0 4.425 2.865 8.18 6.839 9.504.5.092.682-.217.682-.483 0-.237-.008-.868-.013-1.703-2.782.605-3.369-1.343-3.369-1.343-.454-1.158-1.11-1.466-1.11-1.466-.908-.62.069-.608.069-.608 1.003.07 1.531 1.032 1.531 1.032.892 1.53 2.341 1.088 2.91.832.092-.647.35-1.088.636-1.338-2.22-.253-4.555-1.113-4.555-4.951 0-1.093.39-1.988 1.029-2.688-.103-.253-.446-1.272.098-2.65 0 0 .84-.27 2.75 1.026A9.564 9.564 0 0112 6.844c.85.004 1.705.115 2.504.337 1.909-1.296 2.747-1.027 2.747-1.027.546 1.379.202 2.398.1 2.651.64.7 1.028 1.595 1.028 2.688 0 3.848-2.339 4.695-4.566 4.943.359.309.678.92.678 1.855 0 1.338-.012 2.419-.012 2.747 0 .268.18.58.688.482A10.019 10.019 0 0022 12.017C22 6.484 17.522 2 12 2z"
                clipRule="evenodd"
              />
            </svg>
            <span>Continue with GitHub</span>
          </>
        )}
      </button>
    </div>
  );
}
