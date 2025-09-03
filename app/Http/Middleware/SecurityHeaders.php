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
        $response->headers->set('X-Content-Type-Options', 'nosniff');
        $response->headers->set('Referrer-Policy', 'strict-origin-when-cross-origin');
        $response->headers->set('Permissions-Policy', 'camera=(), microphone=(), geolocation=()');

        // 追加推奨ヘッダ（必要に応じて有効化）
        $response->headers->set('Cross-Origin-Resource-Policy', 'same-site');
        $response->headers->set('Cross-Origin-Opener-Policy', 'same-origin');

        // Content Security Policy - 環境に応じて設定
        if (app()->environment('local', 'development', 'testing')) {
            // 開発環境: Vite HMR 用に緩める
            $csp = implode(' ', [
                "default-src 'self'",
                "base-uri 'self'",
                "frame-ancestors 'none'",
                "object-src 'none'",
                "form-action 'self'",
                "script-src 'self' 'unsafe-inline' 'unsafe-eval' http://localhost:5173 https://cdnjs.cloudflare.com",
                "style-src 'self' 'unsafe-inline' http://localhost:5173 https://fonts.bunny.net https://cdnjs.cloudflare.com",
                "font-src 'self' https://fonts.bunny.net data:",
                "img-src 'self' data: https:",
                "connect-src 'self' http://localhost:5173 ws://localhost:5173",
            ]);
            $response->headers->set('Content-Security-Policy', $csp);
        } else {
            // 本番環境: 本番ビルドされたアセットに対応したCSP
            $appUrl = config('app.url');
            $parsedUrl = parse_url($appUrl);
            $appHost = $parsedUrl['host'] ?? 'localhost';

            $csp = implode(' ', [
                "default-src 'self'",
                "base-uri 'self'",
                "frame-ancestors 'none'",
                "object-src 'none'",
                "form-action 'self'",
                "script-src 'self' https://cdnjs.cloudflare.com",
                "style-src 'self' 'unsafe-inline' https://fonts.bunny.net https://cdnjs.cloudflare.com",
                "font-src 'self' https://fonts.bunny.net data:",
                "img-src 'self' data: https:",
                "connect-src 'self' https://{$appHost} wss://{$appHost}",
            ]);
            $response->headers->set('Content-Security-Policy', $csp);
        }

        return $response;
    }
}
