<?php

namespace App\Console\Commands;

use App\Services\TicketService;
use Illuminate\Console\Command;

class ReopenStaleHighPriorityTickets extends Command
{
    protected $signature = 'tickets:reopen-stale';
    protected $description = 'Return high-priority tickets that have not been touched for 48 hours to the "open" status.';

    public function handle(TicketService $tickets): int
    {
        $reopened = $tickets->reopenStaleHighPriority();
        $this->info("Reopened {$reopened} stale high-priority ticket(s).");

        return self::SUCCESS;
    }
}
