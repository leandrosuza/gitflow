import { cn } from "@/lib/utils";
import type { InputHTMLAttributes } from "react";

const baseInputClass =
  "w-full rounded-none border bg-canvas-inset px-3 py-2.5 text-sm uppercase tracking-wider text-fg placeholder:normal-case placeholder:text-fg-subtle outline-none transition-all duration-200 disabled:cursor-not-allowed disabled:opacity-60";

const states = {
  default: "border-border focus:border-accent focus:ring-1 focus:ring-accent focus:ring-opacity-50",
  error: "border-danger focus:border-danger focus:ring-1 focus:ring-danger focus:ring-opacity-50",
  success: "border-success focus:border-success focus:ring-1 focus:ring-success focus:ring-opacity-50",
};

export const inputClass = ({
  state = "default",
  className,
}: {
  state?: "default" | "error" | "success";
  className?: string;
} = {}) => cn(baseInputClass, states[state], className);

export function Input({
  className,
  state,
  ...props
}: InputHTMLAttributes<HTMLInputElement> & { state?: "default" | "error" | "success" }) {
  return <input className={inputClass({ state, className })} {...props} />;
}

export const labelClass =
  "text-xs font-semibold uppercase tracking-widest text-fg-muted transition-colors";

export const inputErrorClass =
  "mt-1.5 text-xs uppercase tracking-wider text-danger font-semibold";
