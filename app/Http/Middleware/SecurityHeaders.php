<?php

namespace App\Http\Middleware;

use Closure;
use Illuminate\Http\Request;

class SecurityHeaders
{
    /**
     * Handle an incoming request.
     *
     * @param  \Illuminate\Http\Request  $request
     * @param  \Closure  $next
     * @return mixed
     */
    public function handle(Request $request, Closure $next)
    {
        $response = $next($request);

        // セキュリティヘッダーを追加
        $response->headers->set('X-Frame-Options', 'DENY');
        $response->headers->set('X-Content-Type-Options', 'nosniff');
        $response->headers->set('X-XSS-Protection', '1; mode=block');
        $response->headers->set('Referrer-Policy', 'strict-origin-when-cross-origin');
        $response->headers->set('Permissions-Policy', 'camera=(), microphone=(), geolocation=()');
        
        // Content Security Policy - 環境に応じて設定
        if (app()->environment('local', 'development', 'testing')) {
            // 開発環境: CSPを無効化（Viteのホットリロード対応）
            // 本番環境では必ずCSPを有効化すること
        } else {
            // 本番環境: 本番ビルドされたアセットに対応したCSP
            $appUrl = config('app.url');
            $parsedUrl = parse_url($appUrl);
            $appHost = $parsedUrl['host'] ?? 'localhost';
            
            // Note: React requires 'unsafe-inline' and 'unsafe-eval' for now
            // Future improvement: implement nonce-based CSP
            $csp = "default-src 'self'; " .
                   "script-src 'self' 'unsafe-inline' 'unsafe-eval' https://cdnjs.cloudflare.com; " .
                   "style-src 'self' 'unsafe-inline' https://fonts.bunny.net https://cdnjs.cloudflare.com; " .
                   "font-src 'self' https://fonts.bunny.net data:; " .
                   "img-src 'self' data: https:; " .
                   "connect-src 'self' https://{$appHost} wss://{$appHost}; " .
                   "object-src 'none'; " .
                   "base-uri 'self'; " .
                   "form-action 'self'; " .
                   "frame-ancestors 'none';";
            
            $response->headers->set('Content-Security-Policy', $csp);
        }

        return $response;
    }
}