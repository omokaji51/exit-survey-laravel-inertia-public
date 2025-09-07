<?php

namespace App\Providers;

use Illuminate\Support\Facades\Schema;
use Illuminate\Support\ServiceProvider;
use Laravel\Sanctum\Sanctum;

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
        if (class_exists(\Laravel\Sanctum\Sanctum::class)) {
            Sanctum::ignoreMigrations();
        }

        // ついでの安全策（ほかのstringの既定長を191に）
        Schema::defaultStringLength(191);
    }
}
