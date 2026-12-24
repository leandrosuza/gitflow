"use client";

import { Octicon } from "@/components/ui/octicon";
import { cn } from "@/lib/utils";

interface PasswordStrengthProps {
  password: string;
}

const CRITERIA = [
  { key: "length", label: "8+ characters", test: (v: string) => v.length >= 8 },
  { key: "lowercase", label: "Lowercase letter", test: (v: string) => /[a-z]/.test(v) },
  { key: "uppercase", label: "Uppercase letter", test: (v: string) => /[A-Z]/.test(v) },
  { key: "number", label: "Number", test: (v: string) => /[0-9]/.test(v) },
  { key: "special", label: "Special character", test: (v: string) => /[^a-zA-Z0-9]/.test(v) },
] as const;

export function PasswordStrength({ password }: PasswordStrengthProps) {
  if (!password) return null;

  const results = CRITERIA.map((rule) => ({
    ...rule,
    met: rule.test(password),
  }));

  const score = results.filter((r) => r.met).length;

  const strengthMeta =
    score <= 1
      ? { label: "Weak", textClass: "text-danger-fg", barClass: "bg-danger" }
      : score <= 2
        ? { label: "Fair", textClass: "text-attention", barClass: "bg-attention" }
        : score <= 4
          ? { label: "Good", textClass: "text-accent", barClass: "bg-accent-emphasis" }
          : { label: "Strong", textClass: "text-success-fg", barClass: "bg-success" };

  return (
    <div
      className="space-y-3 rounded-none border border-border-muted bg-canvas-inset/60 p-3.5"
      aria-live="polite"
    >
      <div className="flex items-center justify-between text-xs">
        <span className="font-medium text-fg-muted">
          Password strength
        </span>
        <span className={cn("font-semibold tabular-nums", strengthMeta.textClass)}>
          {strengthMeta.label} · {score}/5
        </span>
      </div>

      <div className="grid grid-cols-5 gap-1.5" aria-hidden="true">
        {results.map((rule, index) => (
          <div
            key={rule.key}
            className={cn(
              "h-1.5 rounded-full transition-colors duration-150",
              index < score ? strengthMeta.barClass : "bg-border-muted"
            )}
          />
        ))}
      </div>

      <ul className="grid grid-cols-2 gap-x-3 gap-y-1.5">
        {results.map((rule) => (
          <li
            key={rule.key}
            className={cn(
              "flex items-center gap-1.5 text-xs transition-colors duration-150",
              rule.met ? "text-success-fg" : "text-fg-muted"
            )}
          >
            {rule.met ? (
              <Octicon name="check" className="h-3.5 w-3.5 shrink-0" />
            ) : (
              <span
                aria-hidden="true"
                className="inline-block h-1.5 w-1.5 mx-1 rounded-full bg-border-emphasis shrink-0"
              />
            )}
            <span className="truncate">{rule.label}</span>
          </li>
        ))}
      </ul>
    </div>
  );
}
