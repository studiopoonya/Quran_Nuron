<?php

namespace Database\Seeders;

use App\Models\User;
use Illuminate\Database\Seeder;
use Illuminate\Support\Facades\Hash;

class DatabaseSeeder extends Seeder
{
    public function run(): void
    {
        // 1 Admin utama
        User::create([
            'name'     => 'Administrator',
            'email'    => 'admin@quran-nuwron.com',
            'password' => Hash::make('admin123'),
            'role'     => 'admin',
        ]);

        // 10 User dummy untuk testing statistik
        $dummyUsers = [
            ['name' => 'Ahmad Fauzi',     'email' => 'ahmad@example.com'],
            ['name' => 'Siti Rahayu',     'email' => 'siti@example.com'],
            ['name' => 'Budi Santoso',    'email' => 'budi@example.com'],
            ['name' => 'Dewi Lestari',    'email' => 'dewi@example.com'],
            ['name' => 'Rizky Pratama',   'email' => 'rizky@example.com'],
            ['name' => 'Nurul Hidayah',   'email' => 'nurul@example.com'],
            ['name' => 'Andi Wijaya',     'email' => 'andi@example.com'],
            ['name' => 'Maya Sari',       'email' => 'maya@example.com'],
            ['name' => 'Fajar Ramadhan',  'email' => 'fajar@example.com'],
            ['name' => 'Indah Permata',   'email' => 'indah@example.com'],
        ];

        foreach ($dummyUsers as $data) {
            User::create([
                ...$data,
                'password' => Hash::make('password123'),
                'role'     => 'user',
            ]);
        }
    }
}
