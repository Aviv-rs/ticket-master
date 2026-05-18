<?php

namespace Database\Seeders;

use App\Models\User;
use Illuminate\Database\Seeder;

class UserSeeder extends Seeder
{
    public function run(): void
    {
        foreach (['Alice', 'Bob', 'Carol'] as $name) {
            User::firstOrCreate(
                ['email' => strtolower($name) . '@example.com'],
                ['name' => $name],
            );
        }
    }
}
