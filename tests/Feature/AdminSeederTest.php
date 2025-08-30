<?php

namespace Tests\Feature;

use Illuminate\Foundation\Testing\RefreshDatabase;
use Tests\TestCase;
use Database\Seeders\AdminUserSeeder;
use App\Models\User;

class AdminSeederTest extends TestCase
{
    use RefreshDatabase;

    /**
     * Test admin seeder uses environment variable for password
     */
    public function test_admin_seeder_uses_environment_variable(): void
    {
        // Set a custom admin password
        config(['app.env' => 'testing']);
        putenv('ADMIN_PASSWORD=custom_secure_password');

        // Run the seeder
        $this->seed(AdminUserSeeder::class);

        // Check admin user was created
        $admin = User::where('email', 'admin@example.com')->first();
        $this->assertNotNull($admin);
        $this->assertEquals('admin', $admin->role);
        
        // Verify the custom password works
        $this->assertTrue(password_verify('custom_secure_password', $admin->password));
        
        // Clean up
        putenv('ADMIN_PASSWORD');
    }

    /**
     * Test admin seeder uses default in development
     */
    public function test_admin_seeder_uses_default_in_development(): void
    {
        // Set environment to local
        config(['app.env' => 'local']);
        
        // Make sure no environment variable is set
        putenv('ADMIN_PASSWORD');

        // Run the seeder
        $this->seed(AdminUserSeeder::class);

        // Check admin user was created with default password
        $admin = User::where('email', 'admin@example.com')->first();
        $this->assertNotNull($admin);
        $this->assertTrue(password_verify('admin123456', $admin->password));
    }

    /**
     * Test admin seeder throws exception in production without env var
     */
    public function test_admin_seeder_throws_in_production_without_env(): void
    {
        // Set environment to production
        $this->app->detectEnvironment(function () {
            return 'production';
        });
        
        // Make sure no environment variable is set
        putenv('ADMIN_PASSWORD');

        // Expect exception
        $this->expectException(\RuntimeException::class);
        $this->expectExceptionMessage('ADMIN_PASSWORD environment variable is not set');

        // Run the seeder directly instead of using the seed command
        $seeder = new AdminUserSeeder();
        $seeder->run();
    }
}