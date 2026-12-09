<?php
namespace App\Http\Controllers\Api;
use App\Http\Controllers\Controller;
use App\Models\Product;
use App\Models\StockTransfer;
use App\Services\DocumentNumberService;
use Illuminate\Http\JsonResponse;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\DB;
use Illuminate\Validation\ValidationException;
class StockTransferController extends Controller {
 public function index():JsonResponse{return response()->json(StockTransfer::with(['fromWarehouse','toWarehouse'])->withCount('lines')->latest('transfer_date')->paginate(25));}
 public function store(Request $request,DocumentNumberService $numbers):JsonResponse {
  $data=$request->validate(['from_warehouse_id'=>'required|exists:warehouses,id','to_warehouse_id'=>'required|different:from_warehouse_id|exists:warehouses,id','transfer_date'=>'required|date','notes'=>'nullable|string','lines'=>'required|array|min:1','lines.*.product_id'=>'required|exists:products,id','lines.*.quantity'=>'required|numeric|gt:0']);
  $transfer=DB::transaction(function()use($data,$numbers,$request){
   $transfer=StockTransfer::create(['number'=>$numbers->next('stock_transfer'),'from_warehouse_id'=>$data['from_warehouse_id'],'to_warehouse_id'=>$data['to_warehouse_id'],'transfer_date'=>$data['transfer_date'],'status'=>'draft','notes'=>$data['notes']??null,'created_by'=>$request->user()->id]);
   foreach($data['lines'] as $line)$transfer->lines()->create($line);
   return $transfer->load(['fromWarehouse','toWarehouse','lines.product']);
  });
  return response()->json(['data'=>$transfer],201);
 }
 public function show(StockTransfer $stockTransfer):JsonResponse{return response()->json(['data'=>$stockTransfer->load(['fromWarehouse','toWarehouse','lines.product'])]);}
 public function destroy(StockTransfer $stockTransfer):JsonResponse {
  if($stockTransfer->status!=='draft')return response()->json(['message'=>'لا يمكن حذف تحويل مخزني مرحّل.'],409);
  $stockTransfer->delete();return response()->json(['message'=>'تم حذف المسودة.']);
 }
 public function post(StockTransfer $stockTransfer):JsonResponse {
  $transfer=DB::transaction(function()use($stockTransfer){
   $transfer=StockTransfer::with('lines.product')->lockForUpdate()->findOrFail($stockTransfer->id);
   if($transfer->status!=='draft')throw ValidationException::withMessages(['status'=>'تم ترحيل التحويل من قبل.']);
   if($transfer->from_warehouse_id===$transfer->to_warehouse_id)throw ValidationException::withMessages(['warehouse'=>'مخزن الصرف والاستلام يجب أن يكونا مختلفين.']);
   $requested=[];$products=[];
   foreach($transfer->lines as $line){$product=Product::whereKey($line->product_id)->lockForUpdate()->firstOrFail();$products[$product->id]=$product;$requested[$product->id]=($requested[$product->id]??0)+(float)$line->quantity;}
   foreach($requested as $productId=>$qty){
    $available=(float)DB::table('stock_movements')->where('product_id',$productId)->where('warehouse_id',$transfer->from_warehouse_id)->selectRaw('COALESCE(SUM(quantity_in-quantity_out),0) as balance')->value('balance');
    if($available+0.0001<$qty)throw ValidationException::withMessages(['stock'=>'الرصيد غير كافٍ للصنف '.$products[$productId]->name.'، المتاح '.$available.'.']);
   }
   foreach($transfer->lines as $line){$cost=(float)$products[$line->product_id]->purchase_price;
    foreach([['warehouse'=>$transfer->from_warehouse_id,'type'=>'transfer_out','in'=>0,'out'=>$line->quantity],['warehouse'=>$transfer->to_warehouse_id,'type'=>'transfer_in','in'=>$line->quantity,'out'=>0]] as $m){
     DB::table('stock_movements')->insert(['product_id'=>$line->product_id,'warehouse_id'=>$m['warehouse'],'movement_at'=>now(),'movement_type'=>$m['type'],'quantity_in'=>$m['in'],'quantity_out'=>$m['out'],'unit_cost'=>$cost,'source_type'=>StockTransfer::class,'source_id'=>$transfer->id,'created_by'=>auth()->id(),'created_at'=>now(),'updated_at'=>now()]);
    }
   }
   $transfer->update(['status'=>'posted','posted_at'=>now()]);return $transfer->refresh()->load(['fromWarehouse','toWarehouse','lines.product']);
  },3);
  return response()->json(['message'=>'تم ترحيل التحويل وتسجيل الصرف والاستلام في معاملة واحدة.','data'=>$transfer]);
 }
}