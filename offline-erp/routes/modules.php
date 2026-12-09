<?php
use App\\Http\\Controllers\\DocumentPageController;
use App\\Http\\Controllers\\JournalPageController;
use App\\Http\\Controllers\\ModulePageController;
use App\\Http\\Controllers\\ReportPageController;
use Illuminate\\Support\\Facades\\Route;
Route::get('/modules/{module}',[ModulePageController::class,'show'])->name('modules.show');
Route::get('/documents/{document}',[DocumentPageController::class,'show'])->name('documents.show');
Route::get('/journals',[JournalPageController::class,'index'])->name('journals.index');
Route::get('/reports',[ReportPageController::class,'index'])->name('reports.index');