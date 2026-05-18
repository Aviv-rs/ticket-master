<?php

use App\Http\Controllers\TicketController;
use App\Http\Controllers\UserController;
use Illuminate\Support\Facades\Route;

Route::get('/tickets', [TicketController::class, 'index']);
Route::post('/tickets', [TicketController::class, 'store']);
Route::patch('/tickets/{ticket}', [TicketController::class, 'update']);
Route::patch('/tickets/{ticket}/status', [TicketController::class, 'changeStatus']);
Route::patch('/tickets/{ticket}/assign', [TicketController::class, 'assign']);

Route::get('/users', [UserController::class, 'index']);
