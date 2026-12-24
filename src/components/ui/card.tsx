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

export function CardHeader({
  className,
  ...props
}: HTMLAttributes<HTMLDivElement>) {
  return (
    <div className={cn("flex flex-col gap-2.5 text-center lg:text-left", className)} {...props} />
  );
}

export function CardContent({
  className,
  ...props
}: HTMLAttributes<HTMLDivElement>) {
  return <div className={cn("", className)} {...props} />;
}

export function CardFooter({
  className,
  ...props
}: HTMLAttributes<HTMLDivElement>) {
  return (
    <div className={cn("mt-8 flex items-center justify-center text-center lg:text-left", className)} {...props} />
  );
}
