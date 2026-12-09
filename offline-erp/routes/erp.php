<?php
use App\\Http\\Controllers\\Api\\CustomerController;
use App\\Http\\Controllers\\Api\\ProductCategoryController;
use App\\Http\\Controllers\\Api\\ProductController;
use App\\Http\\Controllers\\Api\\ProjectController;
use App\\Http\\Controllers\\Api\\SalesInvoiceController;
use App\\Http\\Controllers\\Api\\SupplierController;
use App\\Http\\Controllers\\Api\\WarehouseController;
use Illuminate\\Support\\Facades\\Route;
Route::middleware('auth')->prefix('api')->name('api.')->group(function(){
 Route::apiResource('customers',CustomerController::class);
 Route::apiResource('suppliers',SupplierController::class);
 Route::apiResource('products',ProductController::class);
 Route::apiResource('projects',ProjectController::class);
 Route::apiResource('warehouses',WarehouseController::class);
 Route::get('product-categories',[ProductCategoryController::class,'index']);
 Route::post('product-categories',[ProductCategoryController::class,'store']);
 Route::put('product-categories/{category}',[ProductCategoryController::class,'update']);
 Route::delete('product-categories/{category}',[ProductCategoryController::class,'destroy']);
 Route::post('sales-invoices/{salesInvoice}/post',[SalesInvoiceController::class,'post']);
 Route::apiResource('sales-invoices',SalesInvoiceController::class);
});