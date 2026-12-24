import { cn } from "@/lib/utils";
import { Badge } from "@/components/ui/badge";
import { Text } from "@/components/ui/text";
import { CardCover } from "@/components/feed/card-cover";
import { Octicon } from "@/components/ui/octicon";

export interface RatedCardProps {
  title: string;
  description: string;
  category: string;
  rating: number;
  reviews: number;
  image?: string;
  className?: string;
}

function StarRating({ rating }: { rating: number }) {
  return (
    <div className="flex items-center gap-1">
      {[1, 2, 3, 4, 5].map((star) => (
        <Octicon
          key={star}
          name="star"
          className={cn(
            "h-4.5 w-4.5 transition-colors",
            star <= rating ? "text-accent" : "text-fg-subtle"
          )}
        />
      ))}
    </div>
  );
}

export function RatedCard({
  title,
  description,
  category,
  rating,
  reviews,
  image,
  className,
}: RatedCardProps) {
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

      <div className="relative flex flex-1 flex-col p-6">
      <div className="flex items-start justify-between gap-4">
        <div className="flex-1 min-w-0">
          <h3 className="text-sm font-semibold uppercase tracking-wider text-fg group-hover:text-accent transition-colors truncate">
            {title}
          </h3>
          <Text variant="caption" className="mt-2 line-clamp-2 leading-relaxed">
            {description}
          </Text>
        </div>
        <Badge tone="success" className="shrink-0 text-xs">
          {category}
        </Badge>
      </div>
      <div className="mt-auto flex items-center justify-between pt-6">
        <StarRating rating={rating} />
        <Text variant="caption" className="text-fg-muted">
          {reviews.toLocaleString("en-US")} reviews
        </Text>
      </div>
      </div>
    </div>
  );
}
