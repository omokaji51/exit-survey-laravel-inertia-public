<?php

namespace Database\Seeders;

use Illuminate\Database\Seeder;
use App\Models\User;
use Illuminate\Support\Facades\Hash;

class DemoUserSeeder extends Seeder
{
    public function run()
    {
        // デモユーザーの作成または更新
        User::updateOrCreate(
            ['email' => 'demo@example.com'],
            [
                'first_name' => 'デモ',
                'last_name' => 'ユーザー',
                'password' => Hash::make('demo1234'),
                'role' => 'user',
                'is_demo' => true,
            ]
        );

        \Log::info('Demo user created/updated', [
            'email' => 'demo@example.com',
            'password' => 'demo1234'
        ]);
    }
}