<?php

namespace Tests\Feature;

use App\Models\Ticket;
use App\Models\User;
use Illuminate\Foundation\Testing\RefreshDatabase;
use Tests\TestCase;

class TicketApiTest extends TestCase
{
    use RefreshDatabase;

    public function test_creates_a_ticket(): void
    {
        $response = $this->postJson('/api/tickets', [
            'title' => 'Server down',
            'description' => 'Database refusing connections.',
            'priority' => 'high',
        ]);

        $response->assertCreated()
            ->assertJsonPath('title', 'Server down')
            ->assertJsonPath('priority', 'high')
            ->assertJsonPath('status', 'open');

        $this->assertDatabaseHas('tickets', ['title' => 'Server down']);
    }

    public function test_filters_tickets_by_status_and_priority(): void
    {
        Ticket::create(['title' => 'A', 'status' => 'open', 'priority' => 'high']);
        Ticket::create(['title' => 'B', 'status' => 'open', 'priority' => 'low']);
        Ticket::create(['title' => 'C', 'status' => 'closed', 'priority' => 'high']);

        $response = $this->getJson('/api/tickets?status=open&priority=high');

        $response->assertOk()
            ->assertJsonCount(1)
            ->assertJsonPath('0.title', 'A');
    }

    public function test_blocks_closing_an_unassigned_ticket(): void
    {
        $ticket = Ticket::create(['title' => 'A', 'priority' => 'medium']);

        $response = $this->patchJson("/api/tickets/{$ticket->id}/status", [
            'status' => 'closed',
        ]);

        $response->assertStatus(422)
            ->assertJsonPath('message', 'Cannot close a ticket that has no assigned user.');

        $this->assertSame('open', $ticket->fresh()->status);
    }

    public function test_allows_closing_an_assigned_ticket(): void
    {
        $user = User::create(['name' => 'Alice', 'email' => 'alice@example.com']);
        $ticket = Ticket::create([
            'title' => 'A',
            'priority' => 'medium',
            'assigned_user_id' => $user->id,
        ]);

        $response = $this->patchJson("/api/tickets/{$ticket->id}/status", [
            'status' => 'closed',
        ]);

        $response->assertOk()->assertJsonPath('status', 'closed');
    }

    public function test_assigns_a_user_to_a_ticket(): void
    {
        $user = User::create(['name' => 'Alice', 'email' => 'alice@example.com']);
        $ticket = Ticket::create(['title' => 'A', 'priority' => 'medium']);

        $response = $this->patchJson("/api/tickets/{$ticket->id}/assign", [
            'user_id' => $user->id,
        ]);

        $response->assertOk()
            ->assertJsonPath('assigned_user_id', $user->id)
            ->assertJsonPath('assignee.id', $user->id);
    }

    public function test_sorts_by_priority_high_first(): void
    {
        Ticket::create(['title' => 'Low', 'priority' => 'low']);
        Ticket::create(['title' => 'High', 'priority' => 'high']);
        Ticket::create(['title' => 'Medium', 'priority' => 'medium']);

        $response = $this->getJson('/api/tickets?sort=priority&dir=asc');

        $response->assertOk()
            ->assertJsonPath('0.title', 'High')
            ->assertJsonPath('1.title', 'Medium')
            ->assertJsonPath('2.title', 'Low');
    }

    public function test_reopens_stale_high_priority_tickets(): void
    {
        $ticket = Ticket::create([
            'title' => 'Old fire',
            'priority' => 'high',
            'status' => 'in_progress',
        ]);

        Ticket::where('id', $ticket->id)->update(['updated_at' => now()->subHours(50)]);

        $this->artisan('tickets:reopen-stale')->assertSuccessful();

        $this->assertSame('open', $ticket->fresh()->status);
    }

    public function test_rejects_invalid_priority(): void
    {
        $response = $this->postJson('/api/tickets', [
            'title' => 'Bad',
            'priority' => 'urgent',
        ]);

        $response->assertStatus(422)
            ->assertJsonPath('errors.priority.0', 'The selected priority is invalid.');
    }
}
