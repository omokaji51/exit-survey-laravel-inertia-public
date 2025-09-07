<?php

namespace App\Providers;

use Illuminate\Support\ServiceProvider;

class AppServiceProvider extends ServiceProvider
{
    /**
     * Register any application services.
     */
    public function register(): void
    {
        //
    }

    /**
     * Bootstrap any application services.
     */
    public function boot(): void
    {
        // これで vendor の Sanctum マイグレーションを実行しない
        Sanctum::ignoreMigrations();

        // ついでの安全策（ほかのstringの既定長を191に）
        Schema::defaultStringLength(191);
    }
}
