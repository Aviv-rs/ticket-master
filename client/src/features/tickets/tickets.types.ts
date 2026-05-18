import { z } from "zod";
import { UserSchema } from "@/features/users/users.types";

export const StatusSchema = z.enum(["open", "in_progress", "closed"]);
export const PrioritySchema = z.enum(["low", "medium", "high"]);

export type Status = z.infer<typeof StatusSchema>;
export type Priority = z.infer<typeof PrioritySchema>;

export const STATUSES: readonly Status[] = StatusSchema.options;
export const PRIORITIES: readonly Priority[] = PrioritySchema.options;

export const STATUS_LABEL: Record<Status, string> = {
  open: "Open",
  in_progress: "In progress",
  closed: "Closed",
};

export const PRIORITY_LABEL: Record<Priority, string> = {
  low: "Low",
  medium: "Medium",
  high: "High",
};

const TicketDtoSchema = z.object({
  id: z.number(),
  title: z.string(),
  description: z.string().nullable(),
  status: StatusSchema,
  priority: PrioritySchema,
  assigned_user_id: z.number().nullable(),
  assignee: UserSchema.nullable().optional(),
  created_at: z.string(),
  updated_at: z.string(),
});

export const TicketSchema = TicketDtoSchema.transform((ticket) => ({
  id: ticket.id,
  title: ticket.title,
  description: ticket.description,
  status: ticket.status,
  priority: ticket.priority,
  assignedUserId: ticket.assigned_user_id,
  assignee: ticket.assignee ?? null,
  createdAt: ticket.created_at,
  updatedAt: ticket.updated_at,
}));

export type Ticket = z.infer<typeof TicketSchema>;

const SortFieldSchema = z.enum(["created_at", "priority"]).catch("created_at");
const SortDirSchema = z.enum(["asc", "desc"]).catch("desc");

export const TicketsSearchSchema = z.object({
  status: StatusSchema.optional().catch(undefined),
  priority: PrioritySchema.optional().catch(undefined),
  user_id: z.coerce.number().int().positive().optional().catch(undefined),
  sort: SortFieldSchema,
  dir: SortDirSchema,
});

export type TicketsSearchParams = z.infer<typeof TicketsSearchSchema>;

export const TICKETS_SEARCH_DEFAULTS: TicketsSearchParams = {
  status: undefined,
  priority: undefined,
  user_id: undefined,
  sort: "created_at",
  dir: "desc",
};

export function parseSearchParamsWithFallback(
  raw: Record<string, unknown>,
): TicketsSearchParams {
  const parsed = TicketsSearchSchema.safeParse(raw);
  return parsed.success ? parsed.data : TICKETS_SEARCH_DEFAULTS;
}
