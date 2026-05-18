import { cn } from "@/lib/utils";
import { STATUS_LABEL, type Status } from "../tickets.types";

const STATUS_CLASS: Record<Status, string> = {
  open: "text-success bg-success/10 border-success/25",
  in_progress: "text-info bg-info/10 border-info/25",
  closed:
    "text-muted-foreground bg-muted-foreground/10 border-muted-foreground/25",
};

export function StatusBadge({ status }: { status: Status }) {
  return (
    <span
      className={cn(
        "inline-flex items-center gap-1.5 rounded-md border px-2 py-0.5 text-xs font-medium",
        STATUS_CLASS[status],
      )}
    >
      <span className="size-1.5 rounded-full bg-current" aria-hidden />
      {STATUS_LABEL[status]}
    </span>
  );
}
