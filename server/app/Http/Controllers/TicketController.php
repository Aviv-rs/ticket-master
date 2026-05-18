<?php

namespace App\Http\Controllers;

use App\Http\Requests\StoreTicketRequest;
use App\Http\Requests\UpdateTicketRequest;
use App\Models\Ticket;
use App\Services\TicketService;
use Illuminate\Http\JsonResponse;
use Illuminate\Http\Request;

class TicketController extends Controller
{
    public function __construct(private readonly TicketService $tickets)
    {
    }

    public function index(Request $request): JsonResponse
    {
        $tickets = $this->tickets->query(
            filters: $request->only(['status', 'priority', 'user_id']),
            sort: $request->input('sort', 'created_at'),
            direction: $request->input('dir', 'desc'),
        );

        return response()->json($tickets);
    }

    public function store(StoreTicketRequest $request): JsonResponse
    {
        $ticket = $this->tickets->create($request->validated());

        return response()->json($ticket, 201);
    }

    public function update(UpdateTicketRequest $request, Ticket $ticket): JsonResponse
    {
        $updated = $this->tickets->update($ticket, $request->validated());

        return response()->json($updated);
    }

    public function changeStatus(Request $request, Ticket $ticket): JsonResponse
    {
        $validated = $request->validate([
            'status' => ['required', 'in:' . implode(',', Ticket::STATUSES)],
        ]);

        return response()->json(
            $this->tickets->changeStatus($ticket, $validated['status'])
        );
    }

    public function assign(Request $request, Ticket $ticket): JsonResponse
    {
        $validated = $request->validate([
            'user_id' => ['required', 'integer', 'exists:users,id'],
        ]);

        $updated = $this->tickets->assign($ticket, $validated['user_id']);

        return response()->json($updated);
    }
}
