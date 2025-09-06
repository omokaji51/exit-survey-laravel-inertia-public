<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Factories\HasFactory;
use Illuminate\Database\Eloquent\Model;

class AuditLog extends Model
{
    use HasFactory;

    protected $fillable = [
        'user_id',
        'action',
        'model_type',
        'model_id',
        'old_values',
        'new_values',
        'ip_address',
        'user_agent',
    ];

    protected $casts = [
        'old_values' => 'array',
        'new_values' => 'array',
    ];

    public function user()
    {
        return $this->belongsTo(User::class);
    }

    public static function log($action, $model = null, $oldValues = null, $newValues = null)
    {
        // Define sensitive fields that should be filtered out
        $sensitiveFields = [
            'password',
            'password_confirmation',
            'remember_token',
            'api_token',
            'two_factor_secret',
            'two_factor_recovery_codes',
            'credit_card',
            'ssn',
            'bank_account',
        ];

        // Sanitize old values
        if (is_array($oldValues)) {
            $oldValues = self::sanitizeData($oldValues, $sensitiveFields);
            $oldValues = self::truncateData($oldValues);
        }

        // Sanitize new values
        if (is_array($newValues)) {
            $newValues = self::sanitizeData($newValues, $sensitiveFields);
            $newValues = self::truncateData($newValues);
        }

        // Handle user_id for CLI context
        $userId = auth()->id();
        
        // If model is a User and action indicates it's a self-action, use the model's id
        if (!$userId && $model instanceof User && in_array($action, ['admin.created', 'admin.password_updated', 'user.promoted_to_admin'])) {
            $userId = $model->id;
        }

        return static::create([
            'user_id' => $userId,
            'action' => $action,
            'model_type' => $model ? get_class($model) : null,
            'model_id' => optional($model)->id,
            'old_values' => $oldValues,
            'new_values' => $newValues,
            'ip_address' => request()->ip(),
            'user_agent' => request()->userAgent(),
        ]);
    }

    /**
     * Remove sensitive fields from data array recursively
     */
    private static function sanitizeData($data, array $sensitiveFields): array
    {
        if (!is_array($data)) {
            return $data;
        }
        
        $sanitized = [];
        $sensitivePattern = '/password|token|secret|authorization|cookie|session|credit_card|ssn|bank_account/i';
        
        foreach ($data as $key => $value) {
            // Check if key is in explicit sensitive fields list
            if (in_array($key, $sensitiveFields, true)) {
                $sanitized[$key] = '[REDACTED]';
                continue;
            }
            
            // Check if key matches sensitive pattern
            if (preg_match($sensitivePattern, $key)) {
                $sanitized[$key] = '[REDACTED]';
                continue;
            }
            
            // Recursively sanitize nested arrays
            if (is_array($value)) {
                $sanitized[$key] = self::sanitizeData($value, $sensitiveFields);
            } else {
                $sanitized[$key] = $value;
            }
        }
        
        return $sanitized;
    }

    /**
     * Truncate data if it exceeds maximum size (10KB)
     */
    private static function truncateData($data)
    {
        $maxSize = 10240; // 10KB limit
        $json = json_encode($data);
        
        if (strlen($json) > $maxSize) {
            // If data is too large, store only keys with truncated indicator
            return [
                '_truncated' => true,
                '_keys' => array_keys($data),
                '_size' => strlen($json),
            ];
        }
        
        return $data;
    }
}
