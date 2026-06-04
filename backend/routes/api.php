<?php

use App\Http\Controllers\Api\AdminController;
use App\Http\Controllers\Api\AuthController;
use App\Http\Controllers\Api\SurahController;
use App\Http\Controllers\Api\TtsController;
use Illuminate\Support\Facades\Route;

/*
|--------------------------------------------------------------------------
| AUTH ROUTES (Public)
|--------------------------------------------------------------------------
*/
Route::prefix('auth')->group(function () {
    Route::post('/register', [AuthController::class, 'register']);
    Route::post('/login',    [AuthController::class, 'login']);

    Route::middleware('auth:sanctum')->group(function () {
        Route::post('/logout', [AuthController::class, 'logout']);
        Route::get('/me',      [AuthController::class, 'me']);
    });
});

/*
|--------------------------------------------------------------------------
| ADMIN ROUTES (Sanctum + IsAdmin middleware)
|--------------------------------------------------------------------------
*/
Route::middleware(['auth:sanctum', 'is_admin'])
    ->prefix('admin')
    ->group(function () {
        Route::get('/stats',         [AdminController::class, 'getUserStats']);
        Route::get('/users',         [AdminController::class, 'listUsers']);
        Route::post('/users',        [AdminController::class, 'storeUser']);
        Route::delete('/users/{id}', [AdminController::class, 'destroyUser']);
    });

/*
|--------------------------------------------------------------------------
| QURAN ROUTES (Public)
|--------------------------------------------------------------------------
*/
Route::prefix('v1')->group(function () {
    Route::get('/surahs',     [SurahController::class, 'index']);
    Route::get('/surahs/{id}', [SurahController::class, 'show'])->whereNumber('id');
});

// TTS Proxy — public, no auth needed
Route::get('/tts', [TtsController::class, 'speak']);
