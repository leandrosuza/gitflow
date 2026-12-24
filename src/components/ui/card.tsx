import { cn } from "@/lib/utils";
import type { HTMLAttributes } from "react";

type CardVariant = "default" | "auth" | "bordered";

const variants: Record<CardVariant, string> = {
  default: "rounded-none border border-border bg-panel",
  auth: "rounded-none border border-border bg-panel p-8 shadow-2xl lg:p-0 lg:border-none lg:bg-transparent lg:shadow-none",
  bordered: "rounded-none border-2 border-border bg-panel",
};

export function Card({
  variant = "default",
  className,
  ...props
}: HTMLAttributes<HTMLDivElement> & { variant?: CardVariant }) {
  return (
    <div
      className={cn(
        variants[variant],
        "transition-all duration-300",
        className,
      )}
      {...props}
    />
  );
}
