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

        return static::create([
            'user_id' => auth()->id(),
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
     * Remove sensitive fields from data array
     */
    private static function sanitizeData(array $data, array $sensitiveFields): array
    {
        foreach ($sensitiveFields as $field) {
            unset($data[$field]);
        }
        
        return $data;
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
