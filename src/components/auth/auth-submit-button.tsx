"use client";

import { useFormStatus } from "react-dom";
import { cn } from "@/lib/utils";

interface AuthSubmitButtonProps {
  idleLabel: string;
  pendingLabel: string;
  disabled?: boolean;
  className?: string;
}

export function AuthSubmitButton({
  idleLabel,
  pendingLabel,
  disabled = false,
  className,
}: AuthSubmitButtonProps) {
  const { pending } = useFormStatus();
  const isDisabled = pending || disabled;

  return (
    <button
      type="submit"
      disabled={isDisabled}
      className={cn(
        "inline-flex h-11 w-full items-center justify-center gap-2 rounded-none bg-accent-emphasis px-4 text-sm font-semibold text-white transition-all duration-300 ease-out hover:bg-accent hover:scale-105 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-accent focus-visible:ring-offset-2 focus-visible:ring-offset-bg active:scale-[0.99] disabled:cursor-not-allowed disabled:opacity-60 cursor-pointer",
        className
      )}
    >
      {pending ? (
        <>
          <svg
            className="h-4 w-4 animate-spin"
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
          <span>{pendingLabel}</span>
        </>
      ) : (
        <span>{idleLabel}</span>
      )}
    </button>
  );
}
