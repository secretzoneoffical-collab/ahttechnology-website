<?php
namespace App\\Http\\Controllers\\Api;
use App\\Http\\Controllers\\Controller;
use App\\Models\\Customer;
use App\\Services\\DocumentNumberService;
use Illuminate\\Http\\JsonResponse;
use Illuminate\\Http\\Request;
use Illuminate\\Support\\Facades\\DB;
class CustomerController extends Controller {
 public function index(): JsonResponse {
  $rows=Customer::query()->withSum(['invoices as invoiced_total'=>fn($q)=>$q->where('status','posted')],'grand_total')
   ->withSum(['invoices as receipts_total'=>fn($q)=>$q->whereRaw('1 = 0')],'grand_total')
   ->orderBy('name')->paginate(25);
  return response()->json($rows);
 }
 public function store(Request $request, DocumentNumberService $numbers): JsonResponse {
  $data=$request->validate(['name'=>'required|string|max:255','phone'=>'nullable|string|max:50','email'=>'nullable|email|max:255','tax_number'=>'nullable|string|max:100','address'=>'nullable|string','credit_limit'=>'nullable|numeric|min:0','is_active'=>'sometimes|boolean','notes'=>'nullable|string']);
  $customer=DB::transaction(fn()=>Customer::create($data+['code'=>$numbers->next('customer')]));
  return response()->json(['data'=>$customer],201);
 }
 public function show(Customer $customer): JsonResponse {
  return response()->json(['data'=>$customer->load(['projects','invoices'=>fn($q)=>$q->latest()->limit(20)])]);
 }
 public function update(Request $request, Customer $customer): JsonResponse {
  $data=$request->validate(['name'=>'sometimes|required|string|max:255','phone'=>'nullable|string|max:50','email'=>'nullable|email|max:255','tax_number'=>'nullable|string|max:100','address'=>'nullable|string','credit_limit'=>'nullable|numeric|min:0','is_active'=>'sometimes|boolean','notes'=>'nullable|string']);
  $customer->update($data);
  return response()->json(['data'=>$customer->refresh()]);
 }
 public function destroy(Customer $customer): JsonResponse {
  if ($customer->invoices()->exists() || $customer->projects()->exists()) return response()->json(['message'=>'لا يمكن حذف العميل لارتباطه بفواتير أو مشاريع.'],409);
  $customer->delete();
  return response()->json(['message'=>'تم حذف العميل.']);
 }
}