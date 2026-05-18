import { useState } from "react";
import { useQuery } from "@tanstack/react-query";
import { useNavigate, useSearch } from "@tanstack/react-router";
import { Plus } from "lucide-react";
import { Button } from "@/components/ui/button";
import {
  TICKETS_SEARCH_DEFAULTS,
  type Ticket,
  type TicketsSearchParams,
} from "../tickets.types";
import { ticketsQueryOptions } from "../tickets.queries";
import { TicketDialog } from "./TicketDialog";
import { TicketFilters } from "./TicketFilters";
import { TicketsTable } from "./TicketsTable";
import { TicketsTableSkeleton } from "./TicketsTableSkeleton";
import {
  TicketsEmpty,
  TicketsError,
  TicketsFilterEmpty,
} from "./TicketsEmptyState";

type DialogState =
  | { mode: "closed" }
  | { mode: "create" }
  | { mode: "edit"; ticket: Ticket };

function hasActiveFilters(search: TicketsSearchParams): boolean {
  return Boolean(search.status || search.priority || search.user_id);
}

export function TicketsPage() {
  const search = useSearch({ from: "/" });
  const navigate = useNavigate({ from: "/" });
  const [dialog, setDialog] = useState<DialogState>({ mode: "closed" });

  const query = useQuery(ticketsQueryOptions(search));

  const updateSearch = (partial: Partial<TicketsSearchParams>) => {
    void navigate({ search: (prev) => ({ ...prev, ...partial }) });
  };

  const clearFilters = () => {
    void navigate({ search: TICKETS_SEARCH_DEFAULTS });
  };

  const toggleSort = (field: TicketsSearchParams["sort"]) => {
    updateSearch({
      sort: field,
      dir: search.sort === field && search.dir === "desc" ? "asc" : "desc",
    });
  };

  const editingTicket = dialog.mode === "edit" ? dialog.ticket : null;
  const isDialogOpen = dialog.mode !== "closed";
  const dialogKey = editingTicket ? `edit-${editingTicket.id}` : "create";

  return (
    <div className="flex flex-col gap-4 p-6">
      <div className="flex items-end justify-between gap-4">
        <div>
          <h1 className="text-2xl font-semibold tracking-tight">Tickets</h1>
          <p className="text-sm text-muted-foreground mt-1">
            All ticket activity across the workspace.
          </p>
        </div>
        <Button onClick={() => setDialog({ mode: "create" })}>
          <Plus className="size-4" />
          New ticket
        </Button>
      </div>

      <TicketFilters
        search={search}
        onChange={updateSearch}
        onClear={clearFilters}
      />

      {query.isPending && <TicketsTableSkeleton />}

      {query.isError && <TicketsError onRetry={() => void query.refetch()} />}

      {query.isSuccess &&
        query.data.length === 0 &&
        hasActiveFilters(search) && (
          <TicketsFilterEmpty onReset={clearFilters} />
        )}

      {query.isSuccess &&
        query.data.length === 0 &&
        !hasActiveFilters(search) && (
          <TicketsEmpty onCreate={() => setDialog({ mode: "create" })} />
        )}

      {query.isSuccess && query.data.length > 0 && (
        <TicketsTable
          tickets={query.data}
          sort={search.sort}
          dir={search.dir}
          onSortChange={toggleSort}
          onRowClick={(ticket) => setDialog({ mode: "edit", ticket })}
        />
      )}

      {isDialogOpen && (
        <TicketDialog
          key={dialogKey}
          isOpen
          setIsOpen={(open) => {
            if (!open) setDialog({ mode: "closed" });
          }}
          ticket={editingTicket}
        />
      )}
    </div>
  );
}
