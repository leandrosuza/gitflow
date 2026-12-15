import { cn } from "@/lib/utils";
import type { HTMLAttributes } from "react";

type HeadingVariant = "h1" | "h2" | "h3";
type TextVariant = "body" | "muted" | "subtle" | "caption";

const headingVariants: Record<HeadingVariant, string> = {
  h1: "text-4xl font-extrabold uppercase leading-tight tracking-tight text-fg",
  h2: "text-3xl font-extrabold uppercase tracking-tight text-fg",
  h3: "text-2xl font-bold uppercase tracking-tight text-fg",
};

const textVariants: Record<TextVariant, string> = {
  body: "text-sm uppercase tracking-wider text-fg",
  muted: "text-sm uppercase tracking-widest text-fg-muted",
  subtle: "text-xs uppercase tracking-widest text-fg-subtle",
  caption: "text-xs uppercase tracking-widest text-fg-muted",
};

export function Heading({
  variant = "h2",
  className,
  ...props
}: HTMLAttributes<HTMLHeadingElement> & { variant?: HeadingVariant }) {
  const Tag = variant;
  return (
    <Tag className={cn(headingVariants[variant], className)} {...props} />
  );
}

export function Text({
  variant = "body",
  className,
  ...props
}: HTMLAttributes<HTMLParagraphElement> & { variant?: TextVariant }) {
  return <p className={cn(textVariants[variant], className)} {...props} />;
}
