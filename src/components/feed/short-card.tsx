import { cn } from "@/lib/utils";
import { Badge } from "@/components/ui/badge";
import { Text } from "@/components/ui/text";
import { CardCover } from "@/components/feed/card-cover";

export interface ShortCardProps {
  title: string;
  author: string;
  duration: string;
  views: string;
  thumbnail?: string;
  className?: string;
  variant?: "vertical" | "horizontal";
}

export function ShortCard({
  title,
  author,
  duration,
  views,
  thumbnail,
  className,
  variant = "vertical",
}: ShortCardProps) {
  const isVertical = variant === "vertical";

  return (
    <div
      className={cn(
        "group relative flex flex-col overflow-hidden rounded-2xl border border-border/50 bg-panel transition-all duration-500",
        "hover:border-accent/50 hover:shadow-2xl hover:shadow-accent/10 hover:-translate-y-1",
        isVertical ? "aspect-[9/16]" : "h-80",
        className,
      )}
    >
      {/* Thumbnail */}
      <div className="absolute inset-0">
        <CardCover
          image={thumbnail}
          className="h-full w-full transition-transform duration-700 group-hover:scale-105"
          overlayClassName="bg-gradient-to-t from-black/95 via-black/40 to-transparent"
        />
      </div>

      {/* Shimmer effect on hover */}
      <div className="absolute inset-0 opacity-0 transition-opacity duration-500 group-hover:opacity-100 pointer-events-none">
        <div className="absolute inset-0 bg-gradient-to-tr from-transparent via-white/5 to-transparent animate-shimmer" />
      </div>

      {/* Duration badge */}
      <div className="absolute right-3 top-3 z-10">
        <Badge
          tone="default"
          className="bg-black/90 text-white border-0 backdrop-blur-md text-xs font-semibold shadow-lg"
        >
          {duration}
        </Badge>
      </div>

      {/* Content */}
      <div className="relative z-10 mt-auto p-5">
        <h3 className="text-sm font-semibold uppercase tracking-wider text-white line-clamp-2 mb-3 leading-snug group-hover:text-accent transition-colors">
          {title}
        </h3>
        <div className="flex items-center justify-between text-fg-muted/80">
          <Text variant="caption" className="text-white/90 font-medium">
            {author}
          </Text>
          <div className="flex items-center gap-1">
            <svg className="h-3 w-3 text-white/70" fill="currentColor" viewBox="0 0 20 20">
              <path d="M10 12a2 2 0 100-4 2 2 0 000 4z" />
              <path fillRule="evenodd" d="M.458 10C1.732 5.943 5.522 3 10 3s8.268 2.943 9.542 7c-1.274 4.057-5.064 7-9.542 7S1.732 14.057.458 10zM14 10a4 4 0 11-8 0 4 4 0 018 0z" clipRule="evenodd" />
            </svg>
            <Text variant="caption" className="text-white/90">
              {views}
            </Text>
          </div>
        </div>
      </div>

      {/* Play overlay */}
      <div className="absolute inset-0 z-20 flex items-center justify-center opacity-0 transition-all duration-500 group-hover:opacity-100">
        <div className="h-20 w-20 rounded-full bg-accent/95 flex items-center justify-center shadow-2xl shadow-accent/40 backdrop-blur-sm transform scale-90 group-hover:scale-100 transition-transform duration-300">
          <svg
            viewBox="0 0 16 16"
            className="h-8 w-8 fill-white ml-1"
            aria-hidden
          >
            <path d="M3.8 3.4a.5.5 0 0 1 .5.5v8a.5.5 0 0 1-.5.5h-1a.5.5 0 0 1-.5-.5v-8a.5.5 0 0 1 .5-.5h1zm6.6 3.5 4.2 2.5a.5.5 0 0 1 0 .8l-4.2 2.5a.5.5 0 0 1-.8-.4V7.4a.5.5 0 0 1 .8-.4z" />
          </svg>
        </div>
      </div>

      {/* Progress bar preview (thin line at bottom) */}
      <div className="absolute bottom-0 left-0 right-0 h-1 bg-white/20 overflow-hidden">
        <div className="h-full bg-accent w-0 group-hover:w-full transition-all duration-1000 ease-out" />
      </div>
    </div>
  );
}
