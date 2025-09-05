<?php

namespace App\Providers;

use Illuminate\Cache\RateLimiting\Limit;
use Illuminate\Foundation\Support\Providers\RouteServiceProvider as ServiceProvider;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\RateLimiter;
use Illuminate\Support\Facades\Route;

class RouteServiceProvider extends ServiceProvider
{
    /**
     * The path to your application's "home" route.
     */
    public const HOME = '/home';

    /**
     * Define your route model bindings, pattern filters, and other route configuration.
     */
    public function boot(): void
    {
        /**
         * 既定の API レート制限（必要ならこのまま維持）
         * 認証済みは user_id、未認証はIPでキー化
         */
        RateLimiter::for('api', function (Request $request) {
            return Limit::perMinute(60)->by($request->user()?->id ?: $request->ip());
        });

        /**
         * 名前付きレートリミッター
         * web.php 側の `throttle:login` / `throttle:register` / `throttle:admin-read` / `throttle:admin-write`
         * に対応。値は config/rate_limit.php があればそれを参照、なければデフォルトを使用。
         */
        $loginPerMin      = (int) config('rate_limit.login', 5);
        $registerPerMin   = (int) config('rate_limit.register', 3);
        $adminReadPerMin  = (int) config('rate_limit.admin_read', 30);
        $adminWritePerMin = (int) config('rate_limit.admin_write', 5);

        // ログイン：IP + 入力メールでキーを細かく
        RateLimiter::for('login', function (Request $request) use ($loginPerMin) {
            // テスト環境またはRATE_LIMIT_ENABLEDがfalseの場合は無制限
            if (app()->environment('testing', 'local') || env('RATE_LIMIT_ENABLED', true) === false) {
                return [];
            }
            $email = strtolower((string) $request->input('email', ''));
            $key   = sprintf('login:%s:%s', $request->ip(), $email);
            return [ Limit::perMinute($loginPerMin)->by($key) ];
        });

        // 会員登録：IPでキー（Bot連投抑止）
        RateLimiter::for('register', function (Request $request) use ($registerPerMin) {
            // テスト環境またはRATE_LIMIT_ENABLEDがfalseの場合は無制限
            if (app()->environment('testing', 'local') || env('RATE_LIMIT_ENABLED', true) === false) {
                return [];
            }
            return [ Limit::perMinute($registerPerMin)->by('register:'.$request->ip()) ];
        });

        // 管理画面：閲覧系は緩め（ユーザーID優先、なければIP）
        RateLimiter::for('admin-read', function (Request $request) use ($adminReadPerMin) {
            // テスト環境またはRATE_LIMIT_ENABLEDがfalseの場合は無制限
            if (app()->environment('testing', 'local') || env('RATE_LIMIT_ENABLED', true) === false) {
                return [];
            }
            $actor = $request->user()?->id ?? $request->ip();
            return [ Limit::perMinute($adminReadPerMin)->by('admin-read:'.$actor) ];
        });

        // 管理画面：更新系は厳しめ
        RateLimiter::for('admin-write', function (Request $request) use ($adminWritePerMin) {
            // テスト環境またはRATE_LIMIT_ENABLEDがfalseの場合は無制限
            if (app()->environment('testing', 'local') || env('RATE_LIMIT_ENABLED', true) === false) {
                return [];
            }
            $actor = $request->user()?->id ?? $request->ip();
            return [ Limit::perMinute($adminWritePerMin)->by('admin-write:'.$actor) ];
        });

        // ルート登録
        $this->routes(function () {
            Route::middleware('api')
                ->prefix('api')
                ->group(base_path('routes/api.php'));

            Route::middleware('web')
                ->group(base_path('routes/web.php'));
        });
    }
}
