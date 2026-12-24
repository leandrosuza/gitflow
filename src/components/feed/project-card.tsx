import { cn } from "@/lib/utils";
import { Badge } from "@/components/ui/badge";
import { Text } from "@/components/ui/text";
import { CardCover } from "@/components/feed/card-cover";
import { Octicon } from "@/components/ui/octicon";

export interface ProjectCardProps {
  title: string;
  description: string;
  language: string;
  stars: number;
  forks: number;
  issues?: number;
  pullRequests?: number;
  image?: string;
  className?: string;
}

export function ProjectCard({
  title,
  description,
  language,
  stars,
  forks,
  issues,
  pullRequests,
  image,
  className,
}: ProjectCardProps) {
  return (
    <div
      className={cn(
        "group relative flex w-full flex-col overflow-hidden rounded-none border border-border bg-gradient-to-br from-panel to-panel-hover transition-colors duration-300",
        "hover:border-border-emphasis",
        "min-h-[320px]",
        className,
      )}
    >
      {/* Cover */}
      <CardCover
        image={image}
        className="w-full shrink-0 aspect-[16/9]"
        overlayClassName="bg-gradient-to-t from-panel/70 to-transparent"
      />

      <div className="relative flex flex-1 flex-col p-5">
      <div className="flex items-start justify-between gap-3">
        <div className="flex-1 min-w-0">
          <h3 className="text-sm font-semibold uppercase tracking-wider text-fg group-hover:text-accent transition-colors truncate">
            {title}
          </h3>
          <Text variant="caption" className="mt-2 line-clamp-2 leading-relaxed">
            {description}
          </Text>
        </div>
        <Badge tone="accent" className="shrink-0 text-xs">
          {language}
        </Badge>
      </div>
      <div className="mt-auto flex flex-wrap items-center gap-x-4 gap-y-2 pt-5 text-xs text-fg-muted">
        <span className="flex items-center gap-2">
          <Octicon
            name="star"
            className="h-4 w-4 text-fg-muted transition-colors group-hover:text-accent"
          />
          {stars.toLocaleString("en-US")}
        </span>
        <span className="flex items-center gap-2">
          <Octicon
            name="repoForked"
            className="h-4 w-4 text-fg-muted transition-colors group-hover:text-accent"
          />
          {forks.toLocaleString("en-US")}
        </span>
        {issues !== undefined && (
          <span className="flex items-center gap-2">
            <Octicon
              name="issueOpened"
              className="h-4 w-4 text-fg-muted transition-colors group-hover:text-attention"
            />
            {issues.toLocaleString("en-US")}
          </span>
        )}
        {pullRequests !== undefined && (
          <span className="flex items-center gap-2">
            <Octicon
              name="gitPullRequest"
              className="h-4 w-4 text-fg-muted transition-colors group-hover:text-success-fg"
            />
            {pullRequests.toLocaleString("en-US")}
          </span>
        )}
      </div>
      </div>
    </div>
  );
}
