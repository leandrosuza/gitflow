import { Card } from "@/components/ui/card";
import { cn } from "@/lib/utils";

export function EmptyState({
  title,
  description,
  className,
}: {
  title: string;
  description?: string;
  className?: string;
}) {
  return (
    <Card
      className={cn(
        "flex flex-col items-center justify-center border-dashed px-6 py-24 text-center",
        className,
      )}
    >
      <h2 className="text-lg font-semibold uppercase tracking-wider text-fg">
        {title}
      </h2>
      {description && (
        <p className="mt-2 max-w-sm text-sm text-fg-muted">{description}</p>
      )}
    </Card>
  );
}
