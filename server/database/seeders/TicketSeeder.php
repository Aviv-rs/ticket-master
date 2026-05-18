<?php

namespace Database\Seeders;

use App\Models\Ticket;
use Illuminate\Database\Seeder;

class TicketSeeder extends Seeder
{
    public function run(): void
    {
        Ticket::factory()->count(15)->create();

        Ticket::factory()
            ->staleHighPriority()
            ->create(['title' => 'Stale fire — auto-reopen demo']);
    }
}
