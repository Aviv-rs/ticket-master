import { X } from "lucide-react";
import { Button } from "@/components/ui/button";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { useUsers } from "@/features/users/users.queries";
import {
  PRIORITIES,
  PRIORITY_LABEL,
  STATUSES,
  STATUS_LABEL,
  type Priority,
  type Status,
  type TicketsSearchParams,
} from "../tickets.types";

const ANY = "all";

type TicketFiltersProps = {
  search: TicketsSearchParams;
  onChange: (partial: Partial<TicketsSearchParams>) => void;
  onClear: () => void;
};

export function TicketFilters({
  search,
  onChange,
  onClear,
}: TicketFiltersProps) {
  const { data: users } = useUsers();

  const activeCount =
    (search.status ? 1 : 0) +
    (search.priority ? 1 : 0) +
    (search.user_id ? 1 : 0);

  const assigneeName =
    users?.find((user) => user.id === search.user_id)?.name ?? "Anyone";

  return (
    <div className="flex items-center gap-2 rounded-lg border bg-card p-2">
      <Select
        value={search.status ?? ANY}
        onValueChange={(value) =>
          onChange({ status: value === ANY ? undefined : (value as Status) })
        }
      >
        <SelectTrigger size="sm" className="min-w-[140px]">
          <span className="text-muted-foreground mr-1">Status:</span>
          <SelectValue>
            {search.status ? STATUS_LABEL[search.status] : "Any status"}
          </SelectValue>
        </SelectTrigger>
        <SelectContent>
          <SelectItem value={ANY}>Any status</SelectItem>
          {STATUSES.map((status) => (
            <SelectItem key={status} value={status}>
              {STATUS_LABEL[status]}
            </SelectItem>
          ))}
        </SelectContent>
      </Select>

      <Select
        value={search.priority ?? ANY}
        onValueChange={(value) =>
          onChange({
            priority: value === ANY ? undefined : (value as Priority),
          })
        }
      >
        <SelectTrigger size="sm" className="min-w-[140px]">
          <span className="text-muted-foreground mr-1">Priority:</span>
          <SelectValue>
            {search.priority ? PRIORITY_LABEL[search.priority] : "Any priority"}
          </SelectValue>
        </SelectTrigger>
        <SelectContent>
          <SelectItem value={ANY}>Any priority</SelectItem>
          {PRIORITIES.map((priority) => (
            <SelectItem key={priority} value={priority}>
              {PRIORITY_LABEL[priority]}
            </SelectItem>
          ))}
        </SelectContent>
      </Select>

      <Select
        value={search.user_id ? String(search.user_id) : ANY}
        onValueChange={(value) =>
          onChange({ user_id: value === ANY ? undefined : Number(value) })
        }
      >
        <SelectTrigger size="sm" className="min-w-[160px]">
          <span className="text-muted-foreground mr-1">Assignee:</span>
          <SelectValue>{assigneeName}</SelectValue>
        </SelectTrigger>
        <SelectContent>
          <SelectItem value={ANY}>Anyone</SelectItem>
          {users?.map((user) => (
            <SelectItem key={user.id} value={String(user.id)}>
              {user.name}
            </SelectItem>
          ))}
        </SelectContent>
      </Select>

      {activeCount > 0 && (
        <Button
          variant="ghost"
          size="sm"
          onClick={onClear}
          className="ml-auto text-muted-foreground"
        >
          <X className="size-3.5" />
          Clear filters ({activeCount})
        </Button>
      )}
    </div>
  );
}
