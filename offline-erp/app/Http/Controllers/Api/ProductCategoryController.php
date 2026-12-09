<?php
namespace App\\Http\\Controllers\\Api;
use App\\Http\\Controllers\\Controller;
use App\\Models\\ProductCategory;
use Illuminate\\Http\\JsonResponse;
use Illuminate\\Http\\Request;
class ProductCategoryController extends Controller {
 public function index(): JsonResponse {return response()->json(ProductCategory::with('children')->whereNull('parent_id')->orderBy('name')->get());}
 public function store(Request $request): JsonResponse {
  $data=$request->validate(['name'=>'required|string|max:255|unique:product_categories,name','parent_id'=>'nullable|exists:product_categories,id']);
  return response()->json(['data'=>ProductCategory::create($data)],201);
 }
 public function update(Request $request,ProductCategory $category): JsonResponse {
  $data=$request->validate(['name'=>'sometimes|required|string|max:255|unique:product_categories,name,'.$category->id,'parent_id'=>'nullable|exists:product_categories,id']);
  if(($data['parent_id']??null)===$category->id) return response()->json(['message'=>'لا يمكن جعل التصنيف تابعاً لنفسه.'],422);
  $category->update($data); return response()->json(['data'=>$category->refresh()]);
 }
 public function destroy(ProductCategory $category): JsonResponse {
  if($category->children()->exists() || $category->products()->exists()) return response()->json(['message'=>'لا يمكن حذف تصنيف يحتوي على تصنيفات فرعية أو أصناف.'],409);
  $category->delete(); return response()->json(['message'=>'تم حذف التصنيف.']);
 }
}