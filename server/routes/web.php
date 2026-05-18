<?php

use Illuminate\Support\Facades\Route;

Route::get('/', function () {
    return response()->json(
        ['message' => 'Ticket Master API. See /api/tickets.'],
        404,
    );
});
