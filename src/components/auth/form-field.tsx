import { cn } from "@/lib/utils";
import type { InputHTMLAttributes, ReactNode } from "react";

interface FormFieldProps extends InputHTMLAttributes<HTMLInputElement> {
  label: string;
  labelRight?: ReactNode;
  error?: string;
  hint?: string;
  rightElement?: ReactNode;
}

export function FormField({
  id,
  label,
  labelRight,
  error,
  hint,
  rightElement,
  className,
  ...props
}: FormFieldProps) {
  const describedBy = error
    ? `${id}-error`
    : hint
      ? `${id}-hint`
      : undefined;

  return (
    <div className="flex flex-col gap-1.5">
      <div className="flex items-center justify-between gap-3">
        <label
          htmlFor={id}
          className="text-sm font-medium text-fg"
        >
          {label}
        </label>
        {labelRight}
      </div>

      <div className="relative">
        <input
          id={id}
          aria-invalid={error ? true : undefined}
          aria-describedby={describedBy}
          className={cn(
            "h-11 w-full rounded-none border bg-canvas-inset px-3.5 text-sm text-fg placeholder:text-fg-subtle outline-none transition-colors duration-150 disabled:cursor-not-allowed disabled:opacity-60",
            error
              ? "border-danger-fg focus:border-danger-fg focus:ring-2 focus:ring-danger/30"
              : "border-border hover:border-border-emphasis focus:border-accent focus:ring-2 focus:ring-accent/25",
            rightElement ? "pr-11" : "",
            className
          )}
          {...props}
        />
        {rightElement && (
          <div className="absolute right-1.5 top-1/2 -translate-y-1/2">
            {rightElement}
          </div>
        )}
      </div>

      {error ? (
        <p id={`${id}-error`} className="text-xs font-medium text-danger-fg">
          {error}
        </p>
      ) : hint ? (
        <p id={`${id}-hint`} className="text-xs text-fg-subtle">
          {hint}
        </p>
      ) : null}
    </div>
  );
}
