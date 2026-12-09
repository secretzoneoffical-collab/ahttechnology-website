<?php
namespace App\\Http\\Controllers\\Api;
use App\\Http\\Controllers\\Controller;
use App\\Models\\Warehouse;
use App\\Services\\DocumentNumberService;
use Illuminate\\Http\\JsonResponse;
use Illuminate\\Http\\Request;
class WarehouseController extends Controller {
 public function index(): JsonResponse {return response()->json(Warehouse::orderBy('name')->paginate(25));}
 public function store(Request $request,DocumentNumberService $numbers): JsonResponse {
  $data=$request->validate(['name'=>'required|string|max:255','location'=>'nullable|string|max:255','is_active'=>'sometimes|boolean']);
  $data['code']=$numbers->next('warehouse'); return response()->json(['data'=>Warehouse::create($data)],201);
 }
 public function show(Warehouse $warehouse): JsonResponse {return response()->json(['data'=>$warehouse]);}
 public function update(Request $request,Warehouse $warehouse): JsonResponse {
  $warehouse->update($request->validate(['name'=>'sometimes|required|string|max:255','location'=>'nullable|string|max:255','is_active'=>'sometimes|boolean']));
  return response()->json(['data'=>$warehouse->refresh()]);
 }
 public function destroy(Warehouse $warehouse): JsonResponse {
  if(\\App\\Models\\StockMovement::where('warehouse_id',$warehouse->id)->exists()) return response()->json(['message'=>'لا يمكن حذف مخزن له حركات مخزنية.'],409);
  $warehouse->delete(); return response()->json(['message'=>'تم حذف المخزن.']);
 }
}