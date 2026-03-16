<?php

namespace Database\Seeders;

use App\Models\User;
use Illuminate\Database\Seeder;
use Illuminate\Support\Facades\Hash;

class DatabaseSeeder extends Seeder
{
    /**
     * Seed the application's database.
     */
    public function run(): void
    {
        // Create master admin user
        User::create([
            'nome' => 'Administrador',
            'email' => 'admin@sistema.local',
            'password' => Hash::make('password'),
            'role' => 'admin',
            'active' => true,
            'is_master_admin' => true,
        ]);

        // Create a gestor user for testing
        User::create([
            'nome' => 'Gestor de Estoque',
            'email' => 'gestor@sistema.local',
            'password' => Hash::make('password'),
            'role' => 'gestor_de_estoque',
            'active' => true,
        ]);
    }
}
