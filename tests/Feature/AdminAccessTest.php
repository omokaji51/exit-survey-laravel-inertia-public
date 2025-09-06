<?php

namespace Tests\Feature;

use App\Models\User;
use Illuminate\Foundation\Testing\RefreshDatabase;
use Tests\TestCase;

class AdminAccessTest extends TestCase
{
    use RefreshDatabase;

    /**
     * Test admin middleware blocks non-admin users
     */
    public function test_non_admin_users_cannot_access_admin_routes(): void
    {
        $user = User::factory()->create(['role' => 'user']);
        
        $this->actingAs($user);
        
        // Test admin dashboard
        $response = $this->get('/admin');
        $response->assertRedirect('/home');
        
        // Test admin responses
        $response = $this->get('/admin/responses');
        $response->assertRedirect('/home');
    }

    /**
     * Test admin users can access admin routes
     */
    public function test_admin_users_can_access_admin_routes(): void
    {
        $admin = User::factory()->create(['role' => 'admin']);
        
        $this->actingAs($admin);
        
        // Test admin dashboard
        $response = $this->get('/admin');
        $response->assertStatus(200);
        
        // Test admin responses
        $response = $this->get('/admin/responses');
        $response->assertStatus(200);
    }

    /**
     * Test unauthenticated users cannot access admin routes
     */
    public function test_unauthenticated_users_cannot_access_admin_routes(): void
    {
        // Test admin dashboard
        $response = $this->get('/admin');
        $response->assertRedirect('/login');
        
        // Test admin responses
        $response = $this->get('/admin/responses');
        $response->assertRedirect('/login');
    }

    /**
     * Test settings page requires admin role
     */
    public function test_settings_page_requires_admin_role(): void
    {
        // Test as regular user
        $user = User::factory()->create(['role' => 'user']);
        $this->actingAs($user);
        
        $response = $this->get('/settings');
        $response->assertRedirect('/home');
        
        // Test as admin
        $admin = User::factory()->create(['role' => 'admin']);
        $this->actingAs($admin);
        
        $response = $this->get('/settings');
        $response->assertStatus(200);
    }
}