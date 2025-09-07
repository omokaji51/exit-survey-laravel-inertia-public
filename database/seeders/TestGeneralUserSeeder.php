<?php

namespace Database\Seeders;

use Illuminate\Database\Seeder;
use App\Models\User;
use Illuminate\Support\Facades\Hash;

class TestGeneralUserSeeder extends Seeder
{
    public function run()
    {
        // 動作確認用の一般ユーザーを作成
        $testUsers = [
            [
                'first_name' => 'テスト',
                'last_name' => 'ユーザー1',
                'email' => 'test1@example.com',
                'role' => 'user',
            ],
            [
                'first_name' => 'テスト',
                'last_name' => 'ユーザー2',
                'email' => 'test2@example.com',
                'role' => 'user',
            ],
            [
                'first_name' => 'テスト',
                'last_name' => 'ユーザー3',
                'email' => 'test3@example.com',
                'role' => 'user',
            ],
        ];

        foreach ($testUsers as $userData) {
            User::firstOrCreate(
                ['email' => $userData['email']],
                array_merge($userData, [
                    'password' => Hash::make('password123'),
                ])
            );
        }

        $this->command->info('テスト用一般ユーザーを作成しました:');
        $this->command->info('- メールアドレス: test1@example.com, test2@example.com, test3@example.com');
        $this->command->info('- パスワード: password123');
        $this->command->info('- 権限: user (一般ユーザー)');
    }
}