<?php

use Illuminate\\Support\\Facades\\Route;

Route::get('/', function () {
    return view('dashboard');
})->middleware('auth')->name('dashboard');

Route::view('/login', 'auth.login')->middleware('guest')->name('login');

Route::get('/health/local', function () {
    return response()->json([
        'application' => config('app.name'),
        'status' => 'ok',
        'mode' => 'offline-lan',
        'time' => now()->toIso8601String(),
    ]);
})->name('health.local');