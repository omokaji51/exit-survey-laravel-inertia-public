<?php

namespace Database\Seeders;

use Illuminate\Database\Console\Seeds\WithoutModelEvents;
use Illuminate\Database\Seeder;
use App\Models\User;
use Illuminate\Support\Facades\Hash;

class AdminUserSeeder extends Seeder
{
    /**
     * Run the database seeds.
     */
    public function run(): void
    {
        // Get admin password from environment variable
        $adminPassword = env('ADMIN_PASSWORD');
        
        // local/testing 以外では ADMIN_PASSWORD を必須に
        if (!app()->environment(['local', 'testing']) && !$adminPassword) {
            if ($this->command) {
                $this->command->error('ADMIN_PASSWORD environment variable is required in non-local environments!');
            }
            throw new \RuntimeException('ADMIN_PASSWORD environment variable is not set');
        }
        
        // local/testing でのみデフォルトパスワードを許可
        if (!$adminPassword) {
            if (app()->environment(['local', 'testing'])) {
                $adminPassword = 'admin123456';
                if ($this->command) {
                    $this->command->warn('Using default admin password for local/testing environment.');
                }
            } else {
                if ($this->command) {
                    $this->command->error('ADMIN_PASSWORD environment variable is required!');
                }
                return;
            }
        }
        
        User::updateOrCreate(
            ['email' => 'admin@example.com'],
            [
                'first_name' => 'システム',
                'last_name' => '管理者',
                'password' => Hash::make($adminPassword),
                'role' => 'admin',
            ]
        );

        if ($this->command) {
            $this->command->info('Admin user created: admin@example.com');
            
            // Only show password info in local/testing environments
            if (app()->environment(['local', 'testing'])) {
                $this->command->comment('Note: Admin password has been set. Please ensure ADMIN_PASSWORD is configured in production.');
            }
        }
    }
}
