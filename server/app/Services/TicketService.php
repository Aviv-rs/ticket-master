<?php

namespace App\Services;

use App\Exceptions\BusinessRuleException;
use App\Models\Ticket;
use Illuminate\Database\Eloquent\Collection;

class TicketService
{
    private const SORTABLE_COLUMNS = ['created_at', 'priority'];

    private const SORT_DIRECTIONS = ['asc', 'desc'];

    private const STALE_HIGH_PRIORITY_HOURS = 48;

    public function query(array $filters, string $sort, string $direction): Collection
    {
        $query = Ticket::with('assignee');

        if (! empty($filters['status'])) {
            $query->where('status', $filters['status']);
        }
        if (! empty($filters['priority'])) {
            $query->where('priority', $filters['priority']);
        }
        if (! empty($filters['user_id'])) {
            $query->where('assigned_user_id', $filters['user_id']);
        }

        $sort = in_array($sort, self::SORTABLE_COLUMNS, true) ? $sort : 'created_at';
        $direction = in_array($direction, self::SORT_DIRECTIONS, true) ? $direction : 'desc';

        if ($sort === 'priority') {
            $query->orderByRaw(
                "CASE priority WHEN ? THEN 1 WHEN ? THEN 2 ELSE 3 END {$direction}",
                [Ticket::PRIORITY_HIGH, Ticket::PRIORITY_MEDIUM],
            );
        } else {
            $query->orderBy('created_at', $direction);
        }

        return $query->get();
    }

    public function create(array $data): Ticket
    {
        return Ticket::create($data)->refresh()->load('assignee');
    }

    public function update(Ticket $ticket, array $data): Ticket
    {
        $ticket->update($data);

        return $ticket->load('assignee');
    }

    public function changeStatus(Ticket $ticket, string $newStatus): Ticket
    {
        if ($newStatus === Ticket::STATUS_CLOSED && $ticket->assigned_user_id === null) {
            throw new BusinessRuleException('Cannot close a ticket that has no assigned user.');
        }

        $ticket->update(['status' => $newStatus]);

        return $ticket->load('assignee');
    }

    public function assign(Ticket $ticket, int $userId): Ticket
    {
        $ticket->update(['assigned_user_id' => $userId]);

        return $ticket->load('assignee');
    }

    public function reopenStaleHighPriority(): int
    {
        return Ticket::where('priority', Ticket::PRIORITY_HIGH)
            ->where('status', '!=', Ticket::STATUS_CLOSED)
            ->where('updated_at', '<', now()->subHours(self::STALE_HIGH_PRIORITY_HOURS))
            ->update(['status' => Ticket::STATUS_OPEN]);
    }
}
