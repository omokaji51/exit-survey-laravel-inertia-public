<?php

namespace Tests\Unit;

use App\Models\AuditLog;
use App\Models\User;
use Illuminate\Foundation\Testing\RefreshDatabase;
use Tests\TestCase;

class AuditLogTest extends TestCase
{
    use RefreshDatabase;

    /**
     * Test that sensitive fields are sanitized from audit logs
     */
    public function test_sensitive_fields_are_sanitized(): void
    {
        // Create a user to have an authenticated context
        $user = User::factory()->create();
        $this->actingAs($user);

        // Mock data with sensitive fields
        $sensitiveData = [
            'email' => 'test@example.com',
            'password' => 'secret_password',
            'password_confirmation' => 'secret_password',
            'remember_token' => 'token123',
            'api_token' => 'api123',
            'credit_card' => '1234-5678-9012-3456',
            'safe_field' => 'This should remain',
        ];

        // Log the data
        $log = AuditLog::log('test.action', null, null, $sensitiveData);

        // Check that sensitive fields are redacted
        $this->assertEquals('[REDACTED]', $log->new_values['password']);
        $this->assertEquals('[REDACTED]', $log->new_values['password_confirmation']);
        $this->assertEquals('[REDACTED]', $log->new_values['remember_token']);
        $this->assertEquals('[REDACTED]', $log->new_values['api_token']);
        $this->assertEquals('[REDACTED]', $log->new_values['credit_card']);
        
        // Check that safe fields remain
        $this->assertArrayHasKey('safe_field', $log->new_values);
        $this->assertEquals('This should remain', $log->new_values['safe_field']);
    }

    /**
     * Test that large payloads are truncated
     */
    public function test_large_payloads_are_truncated(): void
    {
        // Create a user to have an authenticated context
        $user = User::factory()->create();
        $this->actingAs($user);

        // Create large data that exceeds 10KB
        $largeData = [];
        for ($i = 0; $i < 1000; $i++) {
            $largeData["field_$i"] = str_repeat('A', 50);
        }

        // Log the data
        $log = AuditLog::log('test.action', null, null, $largeData);

        // Check that data was truncated
        $this->assertArrayHasKey('_truncated', $log->new_values);
        $this->assertTrue($log->new_values['_truncated']);
        $this->assertArrayHasKey('_keys', $log->new_values);
        $this->assertArrayHasKey('_size', $log->new_values);
    }

    /**
     * Test that optional model handling works correctly
     */
    public function test_optional_model_handling(): void
    {
        // Create a user to have an authenticated context
        $user = User::factory()->create();
        $this->actingAs($user);

        // Test with null model
        $log1 = AuditLog::log('test.action', null);
        $this->assertNull($log1->model_id);
        $this->assertNull($log1->model_type);

        // Test with valid model
        $log2 = AuditLog::log('test.action', $user);
        $this->assertEquals($user->id, $log2->model_id);
        $this->assertEquals(get_class($user), $log2->model_type);
    }

    /**
     * Test audit log captures request information
     */
    public function test_audit_log_captures_request_info(): void
    {
        // Create a user to have an authenticated context
        $user = User::factory()->create();
        $this->actingAs($user);

        // Create a log entry
        $log = AuditLog::log('test.action');

        // Check that request info is captured
        $this->assertEquals($user->id, $log->user_id);
        $this->assertNotNull($log->ip_address);
        $this->assertNotNull($log->user_agent);
    }
}