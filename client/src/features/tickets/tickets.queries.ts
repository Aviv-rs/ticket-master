import {
  queryOptions,
  useMutation,
  useQueryClient,
} from "@tanstack/react-query";
import { z } from "zod";
import { requestJson } from "@/lib/http.utils";
import {
  TicketSchema,
  type Priority,
  type Status,
  type Ticket,
  type TicketsSearchParams,
} from "./tickets.types";

const TicketsResponseSchema = z.array(TicketSchema);

export type TicketInput = {
  title: string;
  description?: string | null;
  priority?: Priority;
  assigned_user_id?: number | null;
};

export const ticketsKeys = {
  all: ["tickets"] as const,
  lists: () => [...ticketsKeys.all, "list"] as const,
  list: (search: TicketsSearchParams) =>
    [...ticketsKeys.lists(), search] as const,
};

export const ticketsEndpoints = {
  list: "/api/tickets",
  create: "/api/tickets",
  update: (ticketId: number) => `/api/tickets/${ticketId}`,
  status: (ticketId: number) => `/api/tickets/${ticketId}/status`,
  assign: (ticketId: number) => `/api/tickets/${ticketId}/assign`,
};

function buildListUrl(search: TicketsSearchParams): string {
  const url = new URL(ticketsEndpoints.list, window.location.origin);
  if (search.status) url.searchParams.set("status", search.status);
  if (search.priority) url.searchParams.set("priority", search.priority);
  if (search.user_id) url.searchParams.set("user_id", String(search.user_id));
  url.searchParams.set("sort", search.sort);
  url.searchParams.set("dir", search.dir);
  return url.toString();
}

async function fetchTickets(
  search: TicketsSearchParams,
  signal?: AbortSignal,
): Promise<Ticket[]> {
  const data = await requestJson(buildListUrl(search), { signal });
  return TicketsResponseSchema.parse(data);
}

async function mutateTicket(
  url: string,
  method: "POST" | "PATCH",
  body: unknown,
): Promise<Ticket> {
  const data = await requestJson(url, { method, body });
  return TicketSchema.parse(data);
}

export function ticketsQueryOptions(search: TicketsSearchParams) {
  return queryOptions({
    queryKey: ticketsKeys.list(search),
    queryFn: ({ signal }) => fetchTickets(search, signal),
  });
}

function useInvalidateTickets() {
  const queryClient = useQueryClient();
  return () => queryClient.invalidateQueries({ queryKey: ticketsKeys.all });
}

export function useCreateTicket() {
  const invalidate = useInvalidateTickets();
  return useMutation({
    mutationFn: (input: TicketInput) =>
      mutateTicket(ticketsEndpoints.create, "POST", input),
    onSuccess: invalidate,
  });
}

export function useUpdateTicket(ticketId: number) {
  const invalidate = useInvalidateTickets();
  return useMutation({
    mutationFn: (input: Partial<TicketInput>) =>
      mutateTicket(ticketsEndpoints.update(ticketId), "PATCH", input),
    onSuccess: invalidate,
  });
}

export function useChangeStatus(ticketId: number) {
  const invalidate = useInvalidateTickets();
  return useMutation({
    mutationFn: (status: Status) =>
      mutateTicket(ticketsEndpoints.status(ticketId), "PATCH", { status }),
    onSuccess: invalidate,
  });
}
