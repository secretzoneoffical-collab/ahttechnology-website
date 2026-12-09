<?php
namespace App\\Http\\Controllers\\Api;
use App\\Http\\Controllers\\Controller;
use App\\Models\\Product;
use App\\Services\\DocumentNumberService;
use Illuminate\\Http\\JsonResponse;
use Illuminate\\Http\\Request;
class ProductController extends Controller {
 public function index(): JsonResponse {return response()->json(Product::with('category')->orderBy('name')->paginate(25));}
 public function store(Request $request,DocumentNumberService $numbers): JsonResponse {
  $data=$request->validate(['name'=>'required|string|max:255','category_id'=>'nullable|exists:product_categories,id','barcode'=>'nullable|string|max:100|unique:products,barcode','unit'=>'required|string|max:30','sale_price'=>'required|numeric|min:0','purchase_price'=>'required|numeric|min:0','tax_rate'=>'nullable|numeric|min:0|max:100','is_taxable'=>'sometimes|boolean','track_stock'=>'sometimes|boolean','is_active'=>'sometimes|boolean']);
  $data['code']=$numbers->next('product'); $data['tax_rate']=$data['tax_rate']??14;
  return response()->json(['data'=>Product::create($data)],201);
 }
 public function show(Product $product): JsonResponse {return response()->json(['data'=>$product->load('category')]);}
 public function update(Request $request,Product $product): JsonResponse {
  $product->update($request->validate(['name'=>'sometimes|required|string|max:255','category_id'=>'nullable|exists:product_categories,id','barcode'=>'nullable|string|max:100|unique:products,barcode,'.$product->id,'unit'=>'sometimes|required|string|max:30','sale_price'=>'sometimes|required|numeric|min:0','purchase_price'=>'sometimes|required|numeric|min:0','tax_rate'=>'nullable|numeric|min:0|max:100','is_taxable'=>'sometimes|boolean','track_stock'=>'sometimes|boolean','is_active'=>'sometimes|boolean']));
  return response()->json(['data'=>$product->refresh()]);
 }
 public function destroy(Product $product): JsonResponse {
  if($product->stockMovements()->exists()) return response()->json(['message'=>'لا يمكن حذف صنف له حركات مخزنية.'],409);
  $product->delete(); return response()->json(['message'=>'تم حذف الصنف.']);
 }
}