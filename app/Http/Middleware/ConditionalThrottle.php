<?php

namespace App\Http\Middleware;

use Closure;
use Illuminate\Http\Request;
use Illuminate\Routing\Middleware\ThrottleRequests;

class ConditionalThrottle extends ThrottleRequests
{
    /**
     * Handle an incoming request.
     *
     * @param  \Illuminate\Http\Request  $request
     * @param  \Closure  $next
     * @param  int|string  $maxAttempts
     * @param  float|int  $decayMinutes
     * @param  string  $prefix
     * @return mixed
     */
    public function handle($request, Closure $next, $maxAttempts = 60, $decayMinutes = 1, $prefix = '')
    {
        // テスト環境でレート制限が無効化されている場合はスキップ
        if (app()->environment('testing') && env('RATE_LIMIT_ENABLED', true) === false) {
            return $next($request);
        }
        
        // X-Testing ヘッダーは local/testing 環境でのみ有効
        if ($request->header('X-Testing') === 'true' && app()->environment(['local', 'testing'])) {
            return $next($request);
        }

        // 通常のレート制限を適用
        return parent::handle($request, $next, $maxAttempts, $decayMinutes, $prefix);
    }
}