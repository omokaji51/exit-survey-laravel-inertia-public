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
| Here is where you can register web routes for your application. These
| routes are loaded by the RouteServiceProvider and all of them will
| be assigned to the "web" middleware group. Make something great!
|
*/

Route::get('/', function () {
    return Inertia::render('Landing');
})->name('landing');

Route::get('/login', function () {
    return Inertia::render('Auth/Login');
})->name('login');

Route::get('/register', function () {
    return Inertia::render('Auth/Register');
})->name('register');

Route::get('/test-login', function () {
    return Inertia::render('Auth/Login');
});

Route::get('/test', function () {
    return Inertia::render('Test');
});

// テスト環境用のルート（より安全な実装）
if (app()->environment('testing')) {
    Route::withoutMiddleware(['throttle'])->group(function () {
        Route::post('/test/login', [SurveyController::class, 'login']);
        Route::post('/test/register', [SurveyController::class, 'register']);
    });
}

Route::post('/login', [SurveyController::class, 'login'])->middleware('throttle:5,1');
Route::post('/register', [SurveyController::class, 'register'])->middleware('throttle:3,1');
Route::post('/logout', [SurveyController::class, 'logout']);

Route::middleware(['auth'])->group(function () {
    Route::get('/home', [SurveyController::class, 'home']);
    
    Route::get('/survey/{survey}', [SurveyController::class, 'show']);
    Route::post('/survey/{survey}/start', [ResponseController::class, 'start']);
    Route::post('/survey/{survey}/save', [ResponseController::class, 'save']);
    Route::post('/survey/{survey}/complete', [ResponseController::class, 'complete']);
});

Route::middleware(['auth', 'admin'])->group(function () {
    // 読み取り操作: 30リクエスト/分
    Route::middleware(['throttle:30,1'])->group(function () {
        Route::get('/admin', [AdminController::class, 'index']);
        Route::get('/admin/responses', [AdminController::class, 'responses']);
        Route::get('/admin/responses/{response}', [AdminController::class, 'showResponse']);
        Route::get('/settings', [AdminController::class, 'settings']);
    });
    
    // 書き込み操作: より厳格な制限（5リクエスト/分）
    Route::middleware(['throttle:5,1'])->group(function () {
        Route::delete('/admin/responses/{response}', [AdminController::class, 'deleteResponse']);
        Route::post('/settings', [AdminController::class, 'updateSettings']);
    });
});

Route::middleware(['auth'])->prefix('api')->group(function () {
    Route::get('/surveys', [SurveyController::class, 'index']);
    Route::get('/surveys/{survey}', [SurveyController::class, 'show']);
    Route::post('/responses/{response}/answers', [AnswerController::class, 'store']);
    Route::get('/responses/{response}', [ResponseController::class, 'show']);
});
