import { Avatar, AvatarFallback } from "@/components/ui/avatar";
import { getInitials } from "@/lib/format.utils";
import type { User } from "@/features/users/users.types";

function hueFromId(userId: number): number {
  return (userId * 47) % 360;
}

export function AssigneeCell({ assignee }: { assignee: User | null }) {
  if (!assignee) {
    return <span className="text-muted-foreground">&mdash;</span>;
  }

  const background = `oklch(58% 0.13 ${hueFromId(assignee.id)})`;

  return (
    <span className="inline-flex items-center gap-2 min-w-0">
      <Avatar size="sm">
        <AvatarFallback
          className="text-[10px] font-semibold text-white"
          style={{ background }}
        >
          {getInitials(assignee.name)}
        </AvatarFallback>
      </Avatar>
      <span className="truncate text-sm">{assignee.name}</span>
    </span>
  );
}
