import { useState, type SubmitEventHandler } from "react";
import { toast } from "sonner";
import { AlertTriangle } from "lucide-react";
import { Button } from "@/components/ui/button";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { Textarea } from "@/components/ui/textarea";
import { useUsers } from "@/features/users/users.queries";
import { HttpError } from "@/lib/http.utils";
import {
  useChangeStatus,
  useCreateTicket,
  useUpdateTicket,
} from "../tickets.queries";
import {
  PRIORITIES,
  PRIORITY_LABEL,
  STATUSES,
  STATUS_LABEL,
  type Priority,
  type Status,
  type Ticket,
} from "../tickets.types";

const UNASSIGNED = "unassigned";

type TicketFormState = {
  title: string;
  description: string;
  priority: Priority;
  assignedUserId: number | null;
  status: Status;
};

function buildInitialForm(ticket: Ticket | null): TicketFormState {
  return {
    title: ticket?.title ?? "",
    description: ticket?.description ?? "",
    priority: ticket?.priority ?? "medium",
    assignedUserId: ticket?.assignedUserId ?? null,
    status: ticket?.status ?? "open",
  };
}

function hasBaseFieldChanges(form: TicketFormState, ticket: Ticket): boolean {
  if (form.title !== ticket.title) return true;
  if (form.description !== (ticket.description ?? "")) return true;
  if (form.priority !== ticket.priority) return true;
  if (form.assignedUserId !== ticket.assignedUserId) return true;
  return false;
}

type TicketDialogProps = {
  isOpen: boolean;
  setIsOpen: (open: boolean) => void;
  ticket: Ticket | null;
};

export function TicketDialog({ isOpen, setIsOpen, ticket }: TicketDialogProps) {
  const [form, setForm] = useState<TicketFormState>(() =>
    buildInitialForm(ticket),
  );

  function setField<K extends keyof TicketFormState>(
    key: K,
    value: TicketFormState[K],
  ) {
    setForm((prev) => ({ ...prev, [key]: value }));
  }

  const { data: users } = useUsers();
  const createTicket = useCreateTicket();
  const updateTicket = useUpdateTicket(ticket?.id ?? 0);
  const changeStatus = useChangeStatus(ticket?.id ?? 0);

  const showCloseWithoutAssigneeWarning =
    form.status === "closed" && form.assignedUserId === null;

  const isSubmitting =
    createTicket.isPending || updateTicket.isPending || changeStatus.isPending;

  const selectedAssigneeName =
    form.assignedUserId === null
      ? "Unassigned"
      : users?.find((user) => user.id === form.assignedUserId)?.name ??
        "Unassigned";

  const dialogTitle = ticket ? `Edit ticket #${ticket.id}` : "New ticket";
  const dialogDescription = ticket
    ? "Update the ticket details below."
    : "Fill in the details to create a new ticket.";
  const submitLabel = ticket ? "Save changes" : "Create ticket";

  const handleSubmit: SubmitEventHandler<HTMLFormElement> = async (event) => {
    event.preventDefault();
    if (!form.title.trim()) return;

    try {
      if (ticket === null) {
        await createTicket.mutateAsync({
          title: form.title,
          description: form.description || null,
          priority: form.priority,
          assigned_user_id: form.assignedUserId,
        });
        toast.success("Ticket created");
      } else {
        if (hasBaseFieldChanges(form, ticket)) {
          await updateTicket.mutateAsync({
            title: form.title,
            description: form.description || null,
            priority: form.priority,
            assigned_user_id: form.assignedUserId,
          });
        }
        if (form.status !== ticket.status) {
          await changeStatus.mutateAsync(form.status);
        }
        toast.success("Ticket updated");
      }
      setIsOpen(false);
    } catch (error) {
      const message =
        error instanceof HttpError ? error.message : "Something went wrong";
      toast.error(message);
    }
  };

  return (
    <Dialog open={isOpen} onOpenChange={setIsOpen}>
      <DialogContent className="sm:max-w-md">
        <DialogHeader>
          <DialogTitle>{dialogTitle}</DialogTitle>
          <DialogDescription>{dialogDescription}</DialogDescription>
        </DialogHeader>

        <form onSubmit={handleSubmit} className="flex flex-col gap-4">
          <div className="flex flex-col gap-2">
            <Label htmlFor="ticket-title">Title</Label>
            <Input
              id="ticket-title"
              value={form.title}
              onChange={(event) => setField("title", event.target.value)}
              required
              autoFocus
            />
          </div>

          <div className="flex flex-col gap-2">
            <Label htmlFor="ticket-description">Description</Label>
            <Textarea
              id="ticket-description"
              value={form.description}
              onChange={(event) => setField("description", event.target.value)}
              rows={3}
            />
          </div>

          <div className="grid grid-cols-2 gap-3">
            <div className="flex flex-col gap-2">
              <Label>Priority</Label>
              <Select
                value={form.priority}
                onValueChange={(value) => setField("priority", value as Priority)}
              >
                <SelectTrigger>
                  <SelectValue>{PRIORITY_LABEL[form.priority]}</SelectValue>
                </SelectTrigger>
                <SelectContent>
                  {PRIORITIES.map((priority) => (
                    <SelectItem key={priority} value={priority}>
                      {PRIORITY_LABEL[priority]}
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>
            </div>

            <div className="flex flex-col gap-2">
              <Label>Assignee</Label>
              <Select
                value={
                  form.assignedUserId === null
                    ? UNASSIGNED
                    : String(form.assignedUserId)
                }
                onValueChange={(value) =>
                  setField(
                    "assignedUserId",
                    value === UNASSIGNED ? null : Number(value),
                  )
                }
              >
                <SelectTrigger>
                  <SelectValue>{selectedAssigneeName}</SelectValue>
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value={UNASSIGNED}>Unassigned</SelectItem>
                  {users?.map((user) => (
                    <SelectItem key={user.id} value={String(user.id)}>
                      {user.name}
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>
            </div>
          </div>

          {ticket && (
            <div className="flex flex-col gap-2">
              <Label>Status</Label>
              <Select
                value={form.status}
                onValueChange={(value) => setField("status", value as Status)}
              >
                <SelectTrigger>
                  <SelectValue>{STATUS_LABEL[form.status]}</SelectValue>
                </SelectTrigger>
                <SelectContent>
                  {STATUSES.map((status) => (
                    <SelectItem key={status} value={status}>
                      {STATUS_LABEL[status]}
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>
            </div>
          )}

          {showCloseWithoutAssigneeWarning && (
            <div className="flex items-start gap-2 rounded-md border border-warning/40 bg-warning/10 p-3 text-xs text-warning">
              <AlertTriangle className="size-4 shrink-0 mt-0.5" />
              <span>
                A ticket cannot be closed without an assigned user. Assign someone
                before saving.
              </span>
            </div>
          )}

          <DialogFooter>
            <Button
              type="button"
              variant="outline"
              onClick={() => setIsOpen(false)}
              disabled={isSubmitting}
            >
              Cancel
            </Button>
            <Button type="submit" disabled={isSubmitting}>
              {submitLabel}
            </Button>
          </DialogFooter>
        </form>
      </DialogContent>
    </Dialog>
  );
}
