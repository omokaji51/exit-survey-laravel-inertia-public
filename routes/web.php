<?php

use Illuminate\Support\Facades\Route;
use App\Http\Controllers\SurveyController;
use App\Http\Controllers\ResponseController;
use App\Http\Controllers\AnswerController;
use App\Http\Controllers\AdminController;
use Inertia\Inertia;

/*
|--------------------------------------------------------------------------
| Web Routes
|--------------------------------------------------------------------------
|
| Routes loaded by the "web" middleware group.
|
*/

// Landing
Route::get('/', fn () => Inertia::render('Landing'))->name('landing');

// 認証画面（未ログインのみ）
Route::middleware('guest')->group(function () {
    Route::get('/login', fn () => Inertia::render('Auth/Login'))->name('login');
    Route::get('/register', fn () => Inertia::render('Auth/Register'))->name('register');

    // 認証アクション（名前付きレート制限を推奨：RateLimiter::for('login'/'register')）
    Route::post('/login', [SurveyController::class, 'login'])->middleware('throttle:login');       // 例: 5/min
    Route::post('/register', [SurveyController::class, 'register'])->middleware('throttle:register'); // 例: 3/min
});

// ログアウトは認証必須
Route::post('/logout', [SurveyController::class, 'logout'])->middleware('auth')->name('logout');

// テスト用ページ（開発確認用）
Route::get('/test-login', fn () => Inertia::render('Auth/Login'));
Route::get('/test', fn () => Inertia::render('Test'));

// テスト環境専用エンドポイント（本番で誤有効化されないよう環境条件でガード）
if (app()->environment('testing') && env('ENABLE_TEST_ROUTES', false)) {
    // throttle を無効化したい場合は、ConditionalThrottle 等の実装に合わせて調整
    Route::withoutMiddleware(['throttle'])->group(function () {
        Route::post('/test/login', [SurveyController::class, 'login']);
        Route::post('/test/register', [SurveyController::class, 'register']);
    });
}

// 認証後に閲覧できる画面
Route::middleware(['auth'])->group(function () {
    Route::get('/home', [SurveyController::class, 'home'])->name('home');

    Route::get('/survey/{survey}', [SurveyController::class, 'show'])->name('survey.show');
    Route::post('/survey/{survey}/start', [ResponseController::class, 'start'])->name('survey.start');
    Route::post('/survey/{survey}/save', [ResponseController::class, 'save'])->name('survey.save');
    Route::post('/survey/{survey}/complete', [ResponseController::class, 'complete'])->name('survey.complete');
});

// 管理領域（admin ミドルウェア or can:access-admin に置き換え可）
Route::middleware(['auth', 'admin'])->group(function () {
    // 読み取り操作：緩め（例: 30/min）— 名前付きリミッター推奨
    Route::middleware('throttle:admin-read')->group(function () {
        Route::get('/admin', [AdminController::class, 'index'])->name('admin');
        Route::get('/admin/responses', [AdminController::class, 'responses'])->name('admin.responses');
        Route::get('/admin/responses/{response}', [AdminController::class, 'showResponse'])->name('admin.responses.show');
        Route::get('/settings', [AdminController::class, 'settings'])->name('settings');
    });

    // 書き込み操作：厳しめ（例: 5/min）— 名前付きリミッター推奨
    Route::middleware('throttle:admin-write')->group(function () {
        Route::delete('/admin/responses/{response}', [AdminController::class, 'deleteResponse']);
        Route::post('/settings', [AdminController::class, 'updateSettings']);
    });
});

// 内部API（同一オリジン想定・CSRFあり）
Route::middleware(['auth'])->prefix('api')->group(function () {
    Route::get('/surveys', [SurveyController::class, 'index']);
    Route::get('/surveys/{survey}', [SurveyController::class, 'show']);
    Route::post('/responses/{response}/answers', [AnswerController::class, 'store']);
    Route::get('/responses/{response}', [ResponseController::class, 'show']);
});

// Inertia SPA 用フォールバック（任意）
Route::fallback(fn () => Inertia::render('NotFound'));
