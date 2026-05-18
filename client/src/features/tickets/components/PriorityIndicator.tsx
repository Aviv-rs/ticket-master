import { cn } from "@/lib/utils";
import { PRIORITY_LABEL, type Priority } from "../tickets.types";

const PRIORITY_STYLE: Record<
  Priority,
  { textClass: string; barClass: string; activeBars: number }
> = {
  low: {
    textClass: "text-muted-foreground",
    barClass: "bg-muted-foreground",
    activeBars: 1,
  },
  medium: {
    textClass: "text-info",
    barClass: "bg-info",
    activeBars: 2,
  },
  high: {
    textClass: "text-warning",
    barClass: "bg-warning",
    activeBars: 3,
  },
};

const BAR_HEIGHTS = ["h-1", "h-2", "h-3"];

export function PriorityIndicator({ priority }: { priority: Priority }) {
  const style = PRIORITY_STYLE[priority];
  return (
    <span
      className={cn(
        "inline-flex items-center gap-2 text-xs font-medium",
        style.textClass,
      )}
    >
      <span className="inline-flex items-end gap-0.5" aria-hidden>
        {BAR_HEIGHTS.map((height, index) => (
          <span
            key={height}
            className={cn(
              "w-0.5 rounded-sm",
              height,
              index < style.activeBars ? style.barClass : "bg-muted-foreground/30",
            )}
          />
        ))}
      </span>
      {PRIORITY_LABEL[priority]}
    </span>
  );
}
