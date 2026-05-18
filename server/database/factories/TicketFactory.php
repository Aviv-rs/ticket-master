<?php

namespace Database\Factories;

use App\Models\Ticket;
use App\Models\User;
use Illuminate\Database\Eloquent\Factories\Factory;

/**
 * @extends Factory<Ticket>
 */
class TicketFactory extends Factory
{
    public function definition(): array
    {
        return [
            'title' => fake()->sentence(4),
            'description' => fake()->optional()->paragraph(),
            'status' => fake()->randomElement(Ticket::STATUSES),
            'priority' => fake()->randomElement(Ticket::PRIORITIES),
            'assigned_user_id' => fake()->optional(0.7)->randomElement(User::pluck('id')->all() ?: [null]),
        ];
    }

    public function staleHighPriority(): static
    {
        return $this->state([
            'priority' => Ticket::PRIORITY_HIGH,
            'status' => Ticket::STATUS_IN_PROGRESS,
        ])->afterCreating(function (Ticket $ticket) {
            Ticket::where('id', $ticket->id)->update(['updated_at' => now()->subHours(50)]);
        });
    }
}
