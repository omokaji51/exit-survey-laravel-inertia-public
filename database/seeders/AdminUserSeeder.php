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
        
        // In production, require ADMIN_PASSWORD to be set
        if (app()->environment('production') && !$adminPassword) {
            if ($this->command) {
                $this->command->error('ADMIN_PASSWORD environment variable is required in production!');
            }
            throw new \RuntimeException('ADMIN_PASSWORD environment variable is not set');
        }
        
        // Use environment password, or default only in non-production
        if (!$adminPassword) {
            if (app()->environment('local', 'development', 'testing')) {
                $adminPassword = 'admin123456';
                if ($this->command) {
                    $this->command->warn('Using default admin password for development environment.');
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
            
            // Only show password info in non-production environments
            if (app()->environment('local', 'development', 'testing')) {
                $this->command->comment('Note: Admin password has been set. Please ensure ADMIN_PASSWORD is configured in production.');
            }
        }
    }
}
