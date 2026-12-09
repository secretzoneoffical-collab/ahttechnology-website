<?php
namespace App\\Http\\Controllers\\Api;
use App\\Http\\Controllers\\Controller;
use App\\Models\\Supplier;
use App\\Services\\DocumentNumberService;
use Illuminate\\Http\\JsonResponse;
use Illuminate\\Http\\Request;
class SupplierController extends Controller {
 public function index(): JsonResponse {
  return response()->json(Supplier::query()->orderBy('name')->paginate(25));
 }
 public function store(Request $request, DocumentNumberService $numbers): JsonResponse {
  $data=$request->validate(['name'=>'required|string|max:255','phone'=>'nullable|string|max:50','email'=>'nullable|email|max:255','tax_number'=>'nullable|string|max:100','address'=>'nullable|string','credit_limit'=>'nullable|numeric|min:0','is_active'=>'sometimes|boolean','notes'=>'nullable|string']);
  $data['code']=$numbers->next('supplier');
  return response()->json(['data'=>Supplier::create($data)],201);
 }
 public function show(Supplier $supplier): JsonResponse {return response()->json(['data'=>$supplier->load('bills')]);}
 public function update(Request $request,Supplier $supplier): JsonResponse {
  $supplier->update($request->validate(['name'=>'sometimes|required|string|max:255','phone'=>'nullable|string|max:50','email'=>'nullable|email|max:255','tax_number'=>'nullable|string|max:100','address'=>'nullable|string','credit_limit'=>'nullable|numeric|min:0','is_active'=>'sometimes|boolean','notes'=>'nullable|string']));
  return response()->json(['data'=>$supplier->refresh()]);
 }
 public function destroy(Supplier $supplier): JsonResponse {
  if($supplier->bills()->exists()) return response()->json(['message'=>'لا يمكن حذف المورد لارتباطه بفواتير شراء.'],409);
  $supplier->delete(); return response()->json(['message'=>'تم حذف المورد.']);
 }
}