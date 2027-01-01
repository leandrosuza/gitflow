"use client";

import { useEffect, useRef, useState } from "react";
import { useRouter, useSearchParams } from "next/navigation";
import { cn } from "@/lib/utils";

interface SocialLoginProps {
  className?: string;
}

const ERROR_MESSAGES: Record<string, string> = {
  invalid_state: "Invalid or expired sign-in session. Please try again.",
  oauth_not_configured: "GitHub sign-in is not configured on the server.",
  token_exchange_failed: "Could not complete GitHub authorization. Please try again.",
  github_api_failed: "Could not load your GitHub profile. Please try again.",
};

function isTrustedOAuthOrigin(origin: string): boolean {
  return origin === window.location.origin;
}

export function SocialLogin({ className }: SocialLoginProps) {
  const router = useRouter();
  const searchParams = useSearchParams();
  const [isLoading, setIsLoading] = useState(false);
  const [runtimeError, setRuntimeError] = useState<string | null>(null);
  const popupRef = useRef<Window | null>(null);
  const pollTimerRef = useRef<number | null>(null);

  const errorCode = searchParams.get("error");
  const queryError = errorCode
    ? (ERROR_MESSAGES[errorCode] ?? "GitHub sign-in failed. Please try again.")
    : null;
  const error = runtimeError ?? queryError;

  const stopPolling = () => {
    if (pollTimerRef.current !== null) {
      window.clearInterval(pollTimerRef.current);
      pollTimerRef.current = null;
    }
  };

  useEffect(() => {
    const handleMessage = (event: MessageEvent) => {
      if (!isTrustedOAuthOrigin(event.origin)) return;
      if (!popupRef.current || event.source !== popupRef.current) return;

      if (event.data?.type === "OAUTH_AUTH_SUCCESS") {
        stopPolling();
        popupRef.current = null;
        setRuntimeError(null);
        router.replace("/feed");
        router.refresh();
      } else if (event.data?.type === "OAUTH_AUTH_ERROR") {
        stopPolling();
        popupRef.current = null;
        setIsLoading(false);
        setRuntimeError(
          typeof event.data.error === "string" && event.data.error
            ? event.data.error
            : "GitHub authentication failed. Please try again.",
        );
      }
    };

    window.addEventListener("message", handleMessage);
    return () => {
      window.removeEventListener("message", handleMessage);
      stopPolling();
    };
  }, [router]);

  async function handleGitHubSignIn() {
    if (isLoading) return;
    setRuntimeError(null);
    setIsLoading(true);

    try {
      const response = await fetch("/api/auth/github?mode=popup", {
        credentials: "include",
      });

      if (!response.ok) {
        const body = (await response.json().catch(() => null)) as {
          error?: string;
        } | null;
        throw new Error(
          body?.error || "Could not start GitHub authentication.",
        );
      }

      const { url } = (await response.json()) as { url?: string };
      if (!url) {
        throw new Error("Missing GitHub authorization URL.");
      }

      const popup = window.open(
        url,
        "gitflow_github_oauth",
        "width=600,height=700",
      );
      if (!popup) {
        setIsLoading(false);
        setRuntimeError(
          "Please allow popups for this site to continue with GitHub.",
        );
        return;
      }

      popupRef.current = popup;
      stopPolling();
      pollTimerRef.current = window.setInterval(async () => {
        if (!popup.closed) return;
        stopPolling();
        popupRef.current = null;
        setIsLoading(false);

        try {
          const statusRes = await fetch("/api/auth/status", {
            credentials: "include",
          });
          if (statusRes.ok) {
            const { authenticated } = (await statusRes.json()) as {
              authenticated?: boolean;
            };
            if (authenticated) {
              router.replace("/feed");
              router.refresh();
            }
          }
        } catch {
          // Ignore transient status check errors after closing popup
        }
      }, 500);
    } catch (err) {
      setIsLoading(false);
      setRuntimeError(
        err instanceof Error
          ? err.message
          : "GitHub authentication failed. Please try again.",
      );
    }
  }

  return (
    <div className={cn("flex flex-col gap-3", className)}>
      <button
        type="button"
        onClick={handleGitHubSignIn}
        disabled={isLoading}
        className="inline-flex h-11 w-full items-center justify-center gap-2.5 rounded-none border border-border bg-bg px-4 text-sm font-medium text-fg transition-all duration-300 hover:border-border-emphasis hover:bg-panel-hover hover:scale-105 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-accent focus-visible:ring-offset-2 focus-visible:ring-offset-bg active:scale-[0.99] disabled:cursor-not-allowed disabled:opacity-60 cursor-pointer whitespace-nowrap"
      >
        {isLoading ? (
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

      {error && (
        <p
          role="alert"
          className="border border-danger-border bg-danger-muted px-3 py-2 text-xs text-danger-fg"
        >
          {error}
        </p>
      )}
    </div>
  );
}
