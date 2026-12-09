<?php
use App\\Http\\Controllers\\Auth\\AuthenticatedSessionController;
use App\\Http\\Controllers\\DashboardController;
use Illuminate\\Support\\Facades\\Route;
Route::middleware('guest')->group(function(){Route::get('/login',[AuthenticatedSessionController::class,'create'])->name('login');Route::post('/login',[AuthenticatedSessionController::class,'store'])->middleware('throttle:10,1')->name('login.store');});
Route::post('/logout',[AuthenticatedSessionController::class,'destroy'])->middleware('auth')->name('logout');
Route::middleware('auth')->group(function(){
 Route::get('/',DashboardController::class)->name('dashboard');
 Route::get('/health/local',fn()=>response()->json(['application'=>config('app.name'),'status'=>'ok','mode'=>'offline-lan','database'=>\\Illuminate\\Support\\Facades\\DB::connection()->getPdo()?'connected':'unavailable','time'=>now()->toIso8601String()]))->name('health.local');
 require __DIR__.'/erp.php';
 require __DIR__.'/modules.php';
});