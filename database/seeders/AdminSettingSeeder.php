<?php

namespace Database\Seeders;

use Illuminate\Database\Seeder;
use App\Models\AdminSetting;

class AdminSettingSeeder extends Seeder
{
    /**
     * Run the database seeds.
     */
    public function run(): void
    {
        AdminSetting::firstOrCreate(
            ['id' => 1],
            [
                'notification_email' => env('ADMIN_EMAIL', 'admin@example.com'),
                'from_email' => 'noreply@survey.app',
                'email_notifications_enabled' => true,
            ]
        );
    }
}