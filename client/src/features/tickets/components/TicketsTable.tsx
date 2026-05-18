import { ChevronDown, ChevronUp, ChevronsUpDown } from "lucide-react";
import { Button } from "@/components/ui/button";
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table";
import { cn } from "@/lib/utils";
import { formatShortDate } from "@/lib/format.utils";
import type { Ticket, TicketsSearchParams } from "../tickets.types";
import { StatusBadge } from "./StatusBadge";
import { PriorityIndicator } from "./PriorityIndicator";
import { AssigneeCell } from "./AssigneeCell";

type SortField = TicketsSearchParams["sort"];
type SortDir = TicketsSearchParams["dir"];

type ColumnDefinition = {
  label: string;
  className?: string;
  sortKey?: SortField;
};

const COLUMNS: ColumnDefinition[] = [
  { label: "ID", className: "w-16" },
  { label: "Title" },
  { label: "Status", className: "w-32" },
  { label: "Priority", className: "w-28", sortKey: "priority" },
  { label: "Assignee", className: "w-48" },
  { label: "Updated", className: "w-28", sortKey: "created_at" },
];

type SortHeaderProps = {
  column: ColumnDefinition;
  sort: SortField;
  dir: SortDir;
  onSortChange: (field: SortField) => void;
};

function SortHeader({ column, sort, dir, onSortChange }: SortHeaderProps) {
  const sortKey = column.sortKey;
  if (!sortKey) {
    return <span>{column.label}</span>;
  }
  const isActive = sort === sortKey;
  const Arrow = !isActive
    ? ChevronsUpDown
    : dir === "asc"
      ? ChevronUp
      : ChevronDown;
  return (
    <Button
      variant="ghost"
      size="sm"
      onClick={() => onSortChange(sortKey)}
      className={cn(
        "-ml-2 h-auto px-2 py-1 font-medium text-muted-foreground hover:text-foreground hover:bg-transparent",
        isActive && "text-foreground",
      )}
    >
      <span>{column.label}</span>
      <Arrow
        className={cn(
          "size-3 shrink-0",
          !isActive && "text-muted-foreground/60",
        )}
        strokeWidth={2.25}
      />
    </Button>
  );
}

type TicketsTableProps = {
  tickets: Ticket[];
  sort: SortField;
  dir: SortDir;
  onSortChange: (field: SortField) => void;
  onRowClick: (ticket: Ticket) => void;
};

export function TicketsTable({
  tickets,
  sort,
  dir,
  onSortChange,
  onRowClick,
}: TicketsTableProps) {
  return (
    <div className="rounded-lg border bg-card overflow-hidden">
      <Table>
        <TableHeader className="bg-muted/40">
          <TableRow className="hover:bg-transparent">
            {COLUMNS.map((column) => {
              const isActiveSort = column.sortKey && column.sortKey === sort;
              return (
                <TableHead
                  key={column.label}
                  className={cn(
                    "text-[11px] uppercase tracking-wider text-muted-foreground",
                    column.className,
                  )}
                  aria-sort={
                    column.sortKey
                      ? isActiveSort
                        ? dir === "asc"
                          ? "ascending"
                          : "descending"
                        : "none"
                      : undefined
                  }
                >
                  <SortHeader
                    column={column}
                    sort={sort}
                    dir={dir}
                    onSortChange={onSortChange}
                  />
                </TableHead>
              );
            })}
          </TableRow>
        </TableHeader>
        <TableBody>
          {tickets.map((ticket) => (
            <TableRow
              key={ticket.id}
              onClick={() => onRowClick(ticket)}
              className="cursor-pointer"
            >
              <TableCell className="font-mono text-xs text-muted-foreground">
                #{ticket.id}
              </TableCell>
              <TableCell
                className={cn(
                  "max-w-[460px] truncate text-sm",
                  ticket.status === "closed" && "text-muted-foreground",
                )}
              >
                {ticket.title}
              </TableCell>
              <TableCell>
                <StatusBadge status={ticket.status} />
              </TableCell>
              <TableCell>
                <PriorityIndicator priority={ticket.priority} />
              </TableCell>
              <TableCell>
                <AssigneeCell assignee={ticket.assignee} />
              </TableCell>
              <TableCell className="text-xs text-muted-foreground tabular-nums">
                {formatShortDate(ticket.updatedAt)}
              </TableCell>
            </TableRow>
          ))}
        </TableBody>
      </Table>
    </div>
  );
}
