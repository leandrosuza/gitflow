"use client";

import { Text } from "@/components/ui/text";
import { cn } from "@/lib/utils";

interface PasswordStrengthProps {
  password: string;
}

export function PasswordStrength({ password }: PasswordStrengthProps) {
  if (!password) return null;

  const checks = {
    length: password.length >= 8,
    lowercase: /[a-z]/.test(password),
    uppercase: /[A-Z]/.test(password),
    number: /[0-9]/.test(password),
    special: /[^a-zA-Z0-9]/.test(password),
  };

  const score = Object.values(checks).filter(Boolean).length;
  const maxScore = 5;

  const getStrengthLabel = () => {
    if (score <= 1) return { label: "Weak", color: "text-danger" };
    if (score <= 2) return { label: "Fair", color: "text-warning" };
    if (score <= 3) return { label: "Good", color: "text-accent" };
    return { label: "Strong", color: "text-success" };
  };

  const { label, color } = getStrengthLabel();

  return (
    <div className="space-y-2">
      <div className="flex items-center justify-between">
        <Text variant="caption" className="text-fg-muted">
          Password strength
        </Text>
        <Text variant="caption" className={cn("font-semibold", color)}>
          {label}
        </Text>
      </div>
      <div className="flex gap-1">
        {[...Array(maxScore)].map((_, i) => (
          <div
            key={i}
            className={cn(
              "h-1 flex-1 rounded-full transition-all duration-300",
              i < score
                ? score <= 1
                  ? "bg-danger"
                  : score <= 2
                  ? "bg-warning"
                  : score <= 3
                  ? "bg-accent"
                  : "bg-success"
                : "bg-border"
            )}
          />
        ))}
      </div>
      <ul className="space-y-1">
        <Text
          variant="caption"
          className={cn(
            "flex items-center gap-2 transition-colors",
            checks.length ? "text-success" : "text-fg-muted"
          )}
        >
          {checks.length ? "✓" : "○"} At least 8 characters
        </Text>
        <Text
          variant="caption"
          className={cn(
            "flex items-center gap-2 transition-colors",
            checks.lowercase ? "text-success" : "text-fg-muted"
          )}
        >
          {checks.lowercase ? "✓" : "○"} Lowercase letter
        </Text>
        <Text
          variant="caption"
          className={cn(
            "flex items-center gap-2 transition-colors",
            checks.uppercase ? "text-success" : "text-fg-muted"
          )}
        >
          {checks.uppercase ? "✓" : "○"} Uppercase letter
        </Text>
        <Text
          variant="caption"
          className={cn(
            "flex items-center gap-2 transition-colors",
            checks.number ? "text-success" : "text-fg-muted"
          )}
        >
          {checks.number ? "✓" : "○"} Number
        </Text>
        <Text
          variant="caption"
          className={cn(
            "flex items-center gap-2 transition-colors",
            checks.special ? "text-success" : "text-fg-muted"
          )}
        >
          {checks.special ? "✓" : "○"} Special character
        </Text>
      </ul>
    </div>
  );
}
