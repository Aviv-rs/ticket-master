import { Skeleton } from "@/components/ui/skeleton";
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table";

const COLUMNS = [
  { label: "ID", width: "w-16" },
  { label: "Title", width: "" },
  { label: "Status", width: "w-32" },
  { label: "Priority", width: "w-28" },
  { label: "Assignee", width: "w-48" },
  { label: "Updated", width: "w-28" },
];

export function TicketsTableSkeleton({ rows = 6 }: { rows?: number }) {
  return (
    <div className="rounded-lg border bg-card overflow-hidden">
      <Table>
        <TableHeader className="bg-muted/40">
          <TableRow className="hover:bg-transparent">
            {COLUMNS.map((column) => (
              <TableHead
                key={column.label}
                className={`text-[11px] uppercase tracking-wider text-muted-foreground ${column.width}`}
              >
                {column.label}
              </TableHead>
            ))}
          </TableRow>
        </TableHeader>
        <TableBody>
          {Array.from({ length: rows }).map((_, index) => (
            <TableRow key={index}>
              <TableCell><Skeleton className="h-3 w-8" /></TableCell>
              <TableCell><Skeleton className="h-3 w-3/5" /></TableCell>
              <TableCell><Skeleton className="h-5 w-20 rounded-md" /></TableCell>
              <TableCell><Skeleton className="h-3 w-16" /></TableCell>
              <TableCell>
                <div className="flex items-center gap-2">
                  <Skeleton className="size-6 rounded-full" />
                  <Skeleton className="h-3 w-24" />
                </div>
              </TableCell>
              <TableCell><Skeleton className="h-3 w-16" /></TableCell>
            </TableRow>
          ))}
        </TableBody>
      </Table>
    </div>
  );
}
