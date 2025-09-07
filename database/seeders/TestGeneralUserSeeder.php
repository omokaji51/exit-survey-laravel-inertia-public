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
                'name' => 'テストユーザー1',
                'email' => 'test1@example.com',
                'employee_code' => 'TEST001',
                'department' => '開発部',
                'position' => '一般社員',
                'is_admin' => false,
            ],
            [
                'name' => 'テストユーザー2',
                'email' => 'test2@example.com',
                'employee_code' => 'TEST002',
                'department' => '営業部',
                'position' => '主任',
                'is_admin' => false,
            ],
            [
                'name' => 'テストユーザー3',
                'email' => 'test3@example.com',
                'employee_code' => 'TEST003',
                'department' => '人事部',
                'position' => '係長',
                'is_admin' => false,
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
    }
}