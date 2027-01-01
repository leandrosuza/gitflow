import type { ComponentPropsWithoutRef } from "react";
import ReactMarkdown, { type Components } from "react-markdown";
import remarkGfm from "remark-gfm";
import rehypeRaw from "rehype-raw";
import rehypeSanitize, { defaultSchema } from "rehype-sanitize";
import { cn, safeExternalUrl } from "@/lib/utils";

type AlignValue = "left" | "center" | "right" | "justify" | "char" | undefined;

const SANITIZE_SCHEMA = {
  ...defaultSchema,
  tagNames: [
    ...(defaultSchema.tagNames ?? []),
    "picture",
    "source",
    "details",
    "summary",
    "sub",
    "sup",
    "kbd",
    "mark",
    "ins",
    "del",
  ],
  attributes: {
    ...defaultSchema.attributes,
    "*": [...(defaultSchema.attributes?.["*"] ?? []), "align", "id"],
    a: ["href", "title", "target", "rel", "align"],
    img: ["src", "alt", "title", "width", "height", "loading", "align"],
    source: ["srcSet", "srcset", "media", "type"],
    div: ["align", "id"],
    p: ["align", "id"],
    h1: ["align", "id"],
    h2: ["align", "id"],
    h3: ["align", "id"],
    h4: ["align", "id"],
    h5: ["align", "id"],
    h6: ["align", "id"],
    th: ["align", "colSpan", "rowSpan"],
    td: ["align", "colSpan", "rowSpan"],
    details: ["open"],
    input: ["type", "checked", "disabled"],
  },
  protocols: {
    ...defaultSchema.protocols,
    href: ["http", "https", "mailto"],
    src: ["http", "https"],
  },
};

function alignClass(align?: AlignValue): string | undefined {
  if (align === "center") return "text-center";
  if (align === "right") return "text-right";
  if (align === "justify") return "text-justify";
  if (align === "left") return "text-left";
  return undefined;
}

function resolveHref(href?: string): string | null {
  if (!href) return null;
  const trimmed = href.trim();
  if (trimmed.startsWith("#")) return trimmed;
  return safeExternalUrl(trimmed);
}

const MARKDOWN_COMPONENTS: Components = {
  div: ({
    align,
    className,
    children,
    ...props
  }: ComponentPropsWithoutRef<"div"> & { align?: AlignValue }) => (
    <div
      {...props}
      className={cn(
        align === "center" && "flex flex-col items-center gap-2 text-center",
        align !== "center" && alignClass(align),
        className,
      )}
    >
      {children}
    </div>
  ),
  h1: ({
    align,
    className,
    children,
    ...props
  }: ComponentPropsWithoutRef<"h1"> & { align?: AlignValue }) => (
    <h1
      {...props}
      className={cn(
        "border-b border-border-muted pb-2 text-2xl font-bold text-fg",
        alignClass(align),
        className,
      )}
    >
      {children}
    </h1>
  ),
  h2: ({
    align,
    className,
    children,
    ...props
  }: ComponentPropsWithoutRef<"h2"> & { align?: AlignValue }) => (
    <h2
      {...props}
      className={cn(
        "border-b border-border-muted pb-1.5 pt-3 text-xl font-semibold text-fg",
        alignClass(align),
        className,
      )}
    >
      {children}
    </h2>
  ),
  h3: ({
    align,
    className,
    children,
    ...props
  }: ComponentPropsWithoutRef<"h3"> & { align?: AlignValue }) => (
    <h3
      {...props}
      className={cn(
        "pt-2 text-base font-semibold text-fg",
        alignClass(align),
        className,
      )}
    >
      {children}
    </h3>
  ),
  h4: ({
    align,
    className,
    children,
    ...props
  }: ComponentPropsWithoutRef<"h4"> & { align?: AlignValue }) => (
    <h4
      {...props}
      className={cn(
        "pt-1.5 text-sm font-semibold text-fg",
        alignClass(align),
        className,
      )}
    >
      {children}
    </h4>
  ),
  p: ({
    align,
    className,
    children,
    ...props
  }: ComponentPropsWithoutRef<"p"> & { align?: AlignValue }) => (
    <p
      {...props}
      className={cn(
        "text-fg-muted [&_a]:inline-block [&_a+a]:ml-1.5",
        alignClass(align),
        className,
      )}
    >
      {children}
    </p>
  ),
  a: ({ href, className, children, ...props }) => {
    const safeHref = resolveHref(href);
    if (!safeHref) {
      return <span className="text-fg-muted">{children}</span>;
    }
    const isAnchor = safeHref.startsWith("#");
    return (
      <a
        {...props}
        href={safeHref}
        target={isAnchor ? undefined : "_blank"}
        rel={isAnchor ? undefined : "noopener noreferrer"}
        className={cn("text-accent-hover hover:underline", className)}
      >
        {children}
      </a>
    );
  },
  img: ({ src, alt, width, height, className, ...props }) => {
    const safeSrc = typeof src === "string" ? safeExternalUrl(src) : null;
    if (!safeSrc) return null;
    return (
      // External README badges/GIFs come from arbitrary GitHub/CDN hosts.
      // eslint-disable-next-line @next/next/no-img-element
      <img
        {...props}
        src={safeSrc}
        alt={alt ?? ""}
        width={width}
        height={height}
        loading="lazy"
        referrerPolicy="no-referrer"
        className={cn("inline-block max-w-full align-middle", className)}
      />
    );
  },
  ul: ({ className, ...props }) => (
    <ul
      {...props}
      className={cn("list-disc space-y-1.5 pl-6 text-fg-muted", className)}
    />
  ),
  ol: ({ className, ...props }) => (
    <ol
      {...props}
      className={cn("list-decimal space-y-1.5 pl-6 text-fg-muted", className)}
    />
  ),
  li: ({ className, ...props }) => (
    <li {...props} className={cn("leading-relaxed", className)} />
  ),
  blockquote: ({ className, ...props }) => (
    <blockquote
      {...props}
      className={cn(
        "border-l-2 border-accent pl-4 italic text-fg-muted",
        className,
      )}
    />
  ),
  hr: ({ className, ...props }) => (
    <hr {...props} className={cn("my-5 border-border-muted", className)} />
  ),
  pre: ({ className, ...props }) => (
    <pre
      {...props}
      className={cn(
        "overflow-x-auto rounded-none border border-border-muted bg-panel p-4 font-mono text-xs leading-6 text-fg primer-scrollbar [&_code]:border-0 [&_code]:bg-transparent [&_code]:p-0 [&_code]:text-fg",
        className,
      )}
    />
  ),
  code: ({ className, children, ...props }) => {
    const isBlock = Boolean(className && /language-/.test(className));
    if (isBlock) {
      return (
        <code {...props} className={cn("font-mono text-xs", className)}>
          {children}
        </code>
      );
    }
    return (
      <code
        {...props}
        className={cn(
          "rounded-none border border-border-muted bg-panel px-1.5 py-0.5 font-mono text-xs text-accent-hover",
          className,
        )}
      >
        {children}
      </code>
    );
  },
  table: ({ className, ...props }) => (
    <div className="overflow-x-auto border border-border-muted">
      <table
        {...props}
        className={cn("w-full border-collapse text-left text-xs", className)}
      />
    </div>
  ),
  thead: ({ className, ...props }) => (
    <thead {...props} className={cn("bg-canvas-inset text-fg", className)} />
  ),
  tr: ({ className, ...props }) => (
    <tr
      {...props}
      className={cn("border-b border-border-muted last:border-b-0", className)}
    />
  ),
  th: ({
    align,
    className,
    ...props
  }: ComponentPropsWithoutRef<"th"> & { align?: AlignValue }) => (
    <th
      {...props}
      className={cn(
        "border-r border-border-muted px-3 py-2 font-semibold last:border-r-0",
        alignClass(align),
        className,
      )}
    />
  ),
  td: ({
    align,
    className,
    ...props
  }: ComponentPropsWithoutRef<"td"> & { align?: AlignValue }) => (
    <td
      {...props}
      className={cn(
        "border-r border-border-muted px-3 py-2 text-fg-muted last:border-r-0",
        alignClass(align),
        className,
      )}
    />
  ),
  details: ({ className, ...props }) => (
    <details
      {...props}
      className={cn(
        "rounded-none border border-border-muted bg-panel/60 px-4 py-2",
        className,
      )}
    />
  ),
  summary: ({ className, ...props }) => (
    <summary
      {...props}
      className={cn("cursor-pointer font-medium text-fg", className)}
    />
  ),
  kbd: ({ className, ...props }) => (
    <kbd
      {...props}
      className={cn(
        "rounded-none border border-border bg-canvas-inset px-1.5 py-0.5 font-mono text-[11px] text-fg",
        className,
      )}
    />
  ),
};

export function MarkdownContent({
  source,
  fullWidth = false,
}: {
  source: string;
  fullWidth?: boolean;
}) {
  return (
    <div
      className={cn(
        "space-y-4 text-sm leading-relaxed text-fg break-words",
        fullWidth ? "w-full" : "max-w-[68ch]",
      )}
    >
      <ReactMarkdown
        remarkPlugins={[remarkGfm]}
        rehypePlugins={[rehypeRaw, [rehypeSanitize, SANITIZE_SCHEMA]]}
        components={MARKDOWN_COMPONENTS}
      >
        {source}
      </ReactMarkdown>
    </div>
  );
}
