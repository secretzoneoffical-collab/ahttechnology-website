<?php
use App\\Http\\Controllers\\ModulePageController;
use Illuminate\\Support\\Facades\\Route;
Route::get('/modules/{module}',[ModulePageController::class,'show'])->name('modules.show');