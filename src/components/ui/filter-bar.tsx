"use client";

import type { ReactNode } from "react";
import { cn } from "@/lib/utils";
import { Input } from "@/components/ui/input";
import { Octicon } from "@/components/ui/octicon";

type FilterOption<T extends string> = T | { value: T; label: string };

const toOption = <T extends string>(option: FilterOption<T>) =>
  typeof option === "string" ? { value: option, label: option } : option;

/** Bordered toolbar container shared by all list pages (search + filters). */
export function FilterBar({
  children,
  className,
}: {
  children: ReactNode;
  className?: string;
}) {
  return (
    <div className={cn("rounded-none border border-border bg-panel p-2.5", className)}>
      <div className="flex flex-wrap items-center gap-x-5 gap-y-2.5">
        {children}
      </div>
    </div>
  );
}

/** Vertical separator between toolbar sections (hidden on small screens). */
export function FilterDivider({ className }: { className?: string }) {
  return (
    <div
      className={cn("hidden h-6 w-px bg-border-muted sm:block", className)}
      aria-hidden
    />
  );
}

/** Search field with leading magnifier icon, sized to match the toolbar. */
export function SearchInput({
  value,
  onChange,
  placeholder,
  className,
}: {
  value: string;
  onChange: (value: string) => void;
  placeholder?: string;
  className?: string;
}) {
  return (
    <div className={cn("relative min-w-[200px] flex-1", className)}>
      <svg
        className="absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-fg-muted"
        fill="none"
        viewBox="0 0 24 24"
        stroke="currentColor"
        aria-hidden
      >
        <path
          strokeLinecap="round"
          strokeLinejoin="round"
          strokeWidth={2}
          d="M21 21l-6-6m2-5a7 7 0 11-14 0 7 7 0 0114 0z"
        />
      </svg>
      <Input
        type="text"
        placeholder={placeholder}
        value={value}
        onChange={(e) => onChange(e.target.value)}
        className="h-9 pl-9 text-sm normal-case tracking-normal"
      />
    </div>
  );
}

/** Segmented pill control used for single-select filters. */
export function FilterPills<T extends string>({
  options,
  value,
  onChange,
  className,
}: {
  options: readonly FilterOption<T>[];
  value: T;
  onChange: (value: T) => void;
  className?: string;
}) {
  return (
    <div
      className={cn(
        "flex items-center gap-0.5 rounded-none bg-canvas-inset p-0.5",
        className
      )}
    >
      {options.map((option) => {
        const { value: optionValue, label } = toOption(option);
        return (
          <button
            key={optionValue}
            type="button"
            onClick={() => onChange(optionValue)}
            className={cn(
              "rounded-none px-2.5 py-1 text-[11px] font-semibold capitalize transition-colors cursor-pointer whitespace-nowrap",
              value === optionValue
                ? "bg-accent-emphasis text-white"
                : "text-fg-muted hover:text-fg"
            )}
          >
            {label}
          </button>
        );
      })}
    </div>
  );
}

/** Labeled filter group: small uppercase label + segmented pills. */
export function FilterGroup<T extends string>({
  label,
  options,
  value,
  onChange,
}: {
  label: string;
  options: readonly FilterOption<T>[];
  value: T;
  onChange: (value: T) => void;
}) {
  return (
    <div className="flex items-center gap-2">
      <span className="text-[10px] font-semibold uppercase tracking-widest text-fg-subtle whitespace-nowrap">
        {label}
      </span>
      <FilterPills options={options} value={value} onChange={onChange} />
    </div>
  );
}

/** "Clear" action shown at the end of the toolbar when filters are active. */
export function ClearFiltersButton({
  onClick,
  visible = true,
}: {
  onClick: () => void;
  visible?: boolean;
}) {
  if (!visible) return null;
  return (
    <button
      type="button"
      onClick={onClick}
      className="ml-auto inline-flex items-center gap-1 rounded-none px-2 py-1 text-[11px] font-semibold text-fg-muted transition-colors hover:text-fg cursor-pointer"
    >
      <Octicon name="x" className="h-3 w-3" />
      Clear
    </button>
  );
}
