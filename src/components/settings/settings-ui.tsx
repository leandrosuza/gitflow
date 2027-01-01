"use client";

import { cn } from "@/lib/utils";
import { Button } from "@/components/ui/button";
import { Card } from "@/components/ui/card";
import { Octicon } from "@/components/ui/octicon";
import type { ReactNode } from "react";

export function SettingsPage({
  title,
  description,
  children,
}: {
  title: string;
  description: string;
  children: ReactNode;
}) {
  return (
    <div className="max-w-3xl">
      <div className="mb-6">
        <h1 className="text-2xl font-bold text-fg">{title}</h1>
        <p className="mt-1 text-sm text-fg-muted">{description}</p>
      </div>
      {children}
    </div>
  );
}

export function SettingsSection({
  title,
  description,
  danger = false,
  children,
}: {
  title: string;
  description?: string;
  danger?: boolean;
  children: ReactNode;
}) {
  return (
    <Card
      className={cn(
        "p-6",
        danger && "border-danger-border/50"
      )}
    >
      <div className="mb-4">
        <h2
          className={cn(
            "text-base font-semibold",
            danger ? "text-danger-fg" : "text-fg"
          )}
        >
          {title}
        </h2>
        {description && (
          <p className="mt-1 text-sm text-fg-muted">{description}</p>
        )}
      </div>
      {children}
    </Card>
  );
}

export function SettingsField({
  label,
  htmlFor,
  hint,
  children,
}: {
  label: string;
  htmlFor?: string;
  hint?: string;
  children: ReactNode;
}) {
  return (
    <div className="space-y-1.5">
      <label htmlFor={htmlFor} className="block text-sm font-medium text-fg">
        {label}
      </label>
      {children}
      {hint && <p className="text-xs text-fg-muted">{hint}</p>}
    </div>
  );
}

const inputClass =
  "h-10 w-full rounded-none bg-canvas-inset px-3 text-sm text-fg outline-none transition-shadow focus:ring-2 focus:ring-accent";

export function SettingsInput(props: React.InputHTMLAttributes<HTMLInputElement>) {
  return <input {...props} className={cn(inputClass, props.className)} />;
}

export function SettingsTextarea(
  props: React.TextareaHTMLAttributes<HTMLTextAreaElement>
) {
  return (
    <textarea
      {...props}
      className={cn(inputClass, "h-auto resize-none py-3", props.className)}
    />
  );
}

export function Toggle({
  checked,
  onChange,
  label,
  description,
}: {
  checked: boolean;
  onChange: (checked: boolean) => void;
  label: string;
  description?: string;
}) {
  return (
    <button
      type="button"
      role="switch"
      aria-checked={checked}
      onClick={() => onChange(!checked)}
      className="flex w-full items-center justify-between gap-4 py-3 text-left cursor-pointer"
    >
      <div>
        <p className="text-sm font-medium text-fg">{label}</p>
        {description && (
          <p className="text-xs text-fg-muted">{description}</p>
        )}
      </div>
      <span
        className={cn(
          "relative inline-flex h-5 w-9 shrink-0 items-center rounded-full transition-colors",
          checked ? "bg-accent-emphasis" : "bg-border-emphasis"
        )}
      >
        <span
          className={cn(
            "inline-block h-4 w-4 transform rounded-full bg-white transition-transform",
            checked ? "translate-x-4" : "translate-x-0.5"
          )}
        />
      </span>
    </button>
  );
}

export function SettingsSaveBar({
  saved,
  message,
  isSaving = false,
}: {
  saved: boolean;
  message: string;
  isSaving?: boolean;
}) {
  return (
    <div className="flex items-center justify-between gap-3">
      <span
        className={cn(
          "text-sm font-medium transition-opacity",
          saved ? "text-success-fg opacity-100" : "opacity-0"
        )}
      >
        {message}
      </span>
      <Button type="submit" disabled={isSaving}>
        {isSaving ? "Saving..." : "Save changes"}
      </Button>
    </div>
  );
}

export function SettingsComingSoon({
  icon,
  message,
}: {
  icon: React.ComponentProps<typeof Octicon>["name"];
  message: string;
}) {
  return (
    <Card className="flex flex-col items-center gap-3 p-10 text-center">
      <div className="flex h-12 w-12 items-center justify-center rounded-full border border-border bg-canvas-inset text-fg-muted">
        <Octicon name={icon} className="h-5 w-5" />
      </div>
      <p className="text-sm font-medium text-fg">Coming soon</p>
      <p className="max-w-sm text-sm text-fg-muted">{message}</p>
    </Card>
  );
}
