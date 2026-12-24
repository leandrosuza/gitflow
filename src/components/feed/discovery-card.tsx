import { cn } from "@/lib/utils";
import { Badge } from "@/components/ui/badge";
import { Text } from "@/components/ui/text";
import { CardCover } from "@/components/feed/card-cover";
import { Octicon } from "@/components/ui/octicon";

export interface DiscoveryCardProps {
  title: string;
  description: string;
  tags: string[];
  image?: string;
  likes: number;
  className?: string;
}

export function DiscoveryCard({
  title,
  description,
  tags,
  image,
  likes,
  className,
}: DiscoveryCardProps) {
  return (
    <div
      className={cn(
        "group relative flex w-full flex-col overflow-hidden rounded-none border border-border/50 bg-panel transition-colors duration-300",
        "hover:border-border-emphasis",
        "min-h-[300px]",
        className,
      )}
    >
      {/* Image */}
      <CardCover
        image={image}
        className="w-full shrink-0 aspect-[4/3]"
        overlayClassName="bg-gradient-to-t from-panel via-panel/50 to-transparent"
      />

      {/* Content */}
      <div className="relative flex flex-1 flex-col p-6 -mt-12">
        <div className="flex items-start justify-between gap-3 mb-3">
          <h3 className="text-sm font-semibold uppercase tracking-wider text-fg group-hover:text-accent transition-colors flex-1 min-w-0 truncate">
            {title}
          </h3>
          <div className="flex items-center gap-2 text-xs text-fg-muted shrink-0">
            <Octicon
              name="heart"
              className="h-4 w-4 text-fg-muted transition-colors group-hover:text-danger-fg"
            />
            {likes.toLocaleString("en-US")}
          </div>
        </div>
        <Text variant="caption" className="line-clamp-2 mb-4 leading-relaxed">
          {description}
        </Text>
        <div className="mt-auto flex flex-wrap gap-2 pt-2">
          {tags.slice(0, 3).map((tag) => (
            <Badge key={tag} tone="accent" className="text-xs">
              {tag}
            </Badge>
          ))}
        </div>
      </div>
    </div>
  );
}
