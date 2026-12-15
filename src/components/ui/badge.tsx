import { cn } from "@/lib/utils";
import type { HTMLAttributes } from "react";

type Tone = "default" | "success" | "danger" | "attention" | "done" | "accent";

const tones: Record<Tone, string> = {
  default: "text-fg-muted",
  success: "text-success-fg",
  danger: "text-danger-fg",
  attention: "text-attention",
  done: "text-done",
  accent: "text-accent",
};

export function Badge({
  tone = "default",
  className,
  ...props
}: HTMLAttributes<HTMLSpanElement> & { tone?: Tone }) {
  return (
    <span
      className={cn(
        "inline-flex items-center gap-1 text-xs font-semibold uppercase tracking-wider",
        tones[tone],
        className,
      )}
      {...props}
    />
  );
}
