<?php

namespace Database\Seeders;

use Illuminate\Database\Seeder;
use App\Models\User;
use Illuminate\Support\Facades\Hash;

class TestUserSeeder extends Seeder
{
    public function run(): void
    {
        // テスト用ユーザーを作成
        $testUsers = [
            [
                'first_name' => 'テスト',
                'last_name' => 'ユーザー1',
                'email' => 'test1@example.com',
                'password' => Hash::make('password123'),
                'role' => 'user',
            ],
            [
                'first_name' => 'テスト',
                'last_name' => 'ユーザー2',
                'email' => 'test2@example.com',
                'password' => Hash::make('password123'),
                'role' => 'user',
            ],
            [
                'first_name' => '簡易テスト',
                'last_name' => 'ユーザー',
                'email' => 'quicktest@example.com',
                'password' => Hash::make('test1234'),
                'role' => 'user',
            ],
        ];

        foreach ($testUsers as $userData) {
            User::firstOrCreate(
                ['email' => $userData['email']],
                $userData
            );
        }

        echo "Test users created:\n";
        echo "- test1@example.com (password: password123)\n";
        echo "- test2@example.com (password: password123)\n";
        echo "- quicktest@example.com (password: test1234)\n";
    }
}