<?php

namespace App\Http\Middleware;

use Illuminate\Foundation\Http\Middleware\VerifyCsrfToken as Middleware;

class VerifyCsrfToken extends Middleware
{
    /**
     * The URIs that should be excluded from CSRF verification.
     *
     * @var array<int, string>
     */
    protected $except = [
        // APIルートのCSRF検証を一時的に無効化
        // 'survey/*/start',
        // 'survey/*/save',
        // 'survey/*/complete',
    ];
    
}
