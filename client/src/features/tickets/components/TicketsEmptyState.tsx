import { AlertTriangle, Filter, Inbox, type LucideIcon } from "lucide-react";
import { Button } from "@/components/ui/button";

type EmptyStateProps = {
  icon: LucideIcon;
  title: string;
  body: string;
  action?: { label: string; onClick: () => void };
};

function EmptyState({ icon: Icon, title, body, action }: EmptyStateProps) {
  return (
    <div className="rounded-lg border bg-card py-20 px-6 flex flex-col items-center text-center gap-3">
      <div className="size-12 rounded-lg bg-muted grid place-items-center text-muted-foreground">
        <Icon className="size-5" />
      </div>
      <h3 className="text-sm font-semibold text-foreground">{title}</h3>
      <p className="text-sm text-muted-foreground max-w-[36ch]">{body}</p>
      {action && (
        <Button variant="secondary" size="sm" onClick={action.onClick}>
          {action.label}
        </Button>
      )}
    </div>
  );
}

export function TicketsEmpty({ onCreate }: { onCreate: () => void }) {
  return (
    <EmptyState
      icon={Inbox}
      title="No tickets yet"
      body="Create the first ticket to start tracking work."
      action={{ label: "New ticket", onClick: onCreate }}
    />
  );
}

export function TicketsFilterEmpty({ onReset }: { onReset: () => void }) {
  return (
    <EmptyState
      icon={Filter}
      title="No tickets match these filters"
      body="Try widening your filters, or clear them to see everything."
      action={{ label: "Clear filters", onClick: onReset }}
    />
  );
}

export function TicketsError({ onRetry }: { onRetry: () => void }) {
  return (
    <EmptyState
      icon={AlertTriangle}
      title="Couldn't load tickets"
      body="The server returned an error. Try again in a moment."
      action={{ label: "Retry", onClick: onRetry }}
    />
  );
}
