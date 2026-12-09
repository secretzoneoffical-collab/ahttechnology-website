<?php
namespace App\Http\Controllers\Api;
use App\Http\Controllers\Controller;
use App\Models\Account;
use App\Models\JournalEntry;
use App\Models\Product;
use App\Models\StockAdjustment;
use App\Services\DocumentNumberService;
use Illuminate\Http\JsonResponse;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\DB;
use Illuminate\Validation\ValidationException;
class StockAdjustmentController extends Controller {
 public function index():JsonResponse{return response()->json(StockAdjustment::with('warehouse')->withCount('lines')->latest('adjustment_date')->paginate(25));}
 public function store(Request $request,DocumentNumberService $numbers):JsonResponse {
  $data=$request->validate(['warehouse_id'=>'required|exists:warehouses,id','adjustment_date'=>'required|date','direction'=>'required|in:increase,decrease','reason'=>'required|string|max:255','notes'=>'nullable|string','lines'=>'required|array|min:1','lines.*.product_id'=>'required|exists:products,id','lines.*.quantity'=>'required|numeric|gt:0','lines.*.unit_cost'=>'required|numeric|min:0']);
  $adjustment=DB::transaction(function()use($data,$numbers,$request){
   $adjustment=StockAdjustment::create(['number'=>$numbers->next('stock_adjustment'),'warehouse_id'=>$data['warehouse_id'],'adjustment_date'=>$data['adjustment_date'],'direction'=>$data['direction'],'reason'=>$data['reason'],'status'=>'draft','notes'=>$data['notes']??null,'created_by'=>$request->user()->id]);
   foreach($data['lines'] as $line)$adjustment->lines()->create($line);
   return $adjustment->load(['warehouse','lines.product']);
  });
  return response()->json(['data'=>$adjustment],201);
 }
 public function show(StockAdjustment $stockAdjustment):JsonResponse{return response()->json(['data'=>$stockAdjustment->load(['warehouse','lines.product'])]);}
 public function destroy(StockAdjustment $stockAdjustment):JsonResponse {
  if($stockAdjustment->status!=='draft')return response()->json(['message'=>'لا يمكن حذف تسوية مخزنية مرحلة.'],409);
  $stockAdjustment->delete();return response()->json(['message'=>'تم حذف المسودة.']);
 }
 public function post(StockAdjustment $stockAdjustment):JsonResponse {
  $posted=DB::transaction(function()use($stockAdjustment){
   $adjustment=StockAdjustment::with('lines.product')->lockForUpdate()->findOrFail($stockAdjustment->id);
   if($adjustment->status!=='draft')throw ValidationException::withMessages(['status'=>'تم ترحيل التسوية من قبل.']);
   $requested=[];$products=[];$amount=0.0;
   foreach($adjustment->lines as $line){
    $product=Product::whereKey($line->product_id)->lockForUpdate()->firstOrFail();
    if(!$product->track_stock)throw ValidationException::withMessages(['lines'=>'لا يمكن تسوية صنف غير مخزني: '.$product->name]);
    $products[$product->id]=$product;$requested[$product->id]=($requested[$product->id]??0)+(float)$line->quantity;
    $amount+=round((float)$line->quantity*(float)$line->unit_cost,2);
   }
   if($adjustment->direction==='decrease'){
    foreach($requested as $productId=>$qty){
     $available=(float)DB::table('stock_movements')->where('product_id',$productId)->where('warehouse_id',$adjustment->warehouse_id)->selectRaw('COALESCE(SUM(quantity_in-quantity_out),0) as balance')->value('balance');
     if($available+0.0001<$qty)throw ValidationException::withMessages(['stock'=>'الرصيد غير كافٍ للصنف '.$products[$productId]->name.'، المتاح '.$available.'.']);
    }
   }
   foreach($adjustment->lines as $line){
    $increase=$adjustment->direction==='increase';
    DB::table('stock_movements')->insert(['product_id'=>$line->product_id,'warehouse_id'=>$adjustment->warehouse_id,'movement_at'=>now(),'movement_type'=>$increase?'adjustment_in':'adjustment_out','quantity_in'=>$increase?$line->quantity:0,'quantity_out'=>$increase?0:$line->quantity,'unit_cost'=>$line->unit_cost,'source_type'=>StockAdjustment::class,'source_id'=>$adjustment->id,'created_by'=>auth()->id(),'created_at'=>now(),'updated_at'=>now()]);
   }
   if($amount>0){
    $entry=JournalEntry::create(['number'=>app(DocumentNumberService::class)->next('journal'),'entry_date'=>$adjustment->adjustment_date,'description'=>'تسوية مخزنية '.$adjustment->number.' - '.$adjustment->reason,'source_type'=>'stock_adjustment','source_id'=>$adjustment->id,'status'=>'posted','created_by'=>auth()->id(),'posted_by'=>auth()->id(),'posted_at'=>now()]);
    $debitCode=$adjustment->direction==='increase'?'1400':'5900';$creditCode=$adjustment->direction==='increase'?'4900':'1400';
    $debit=Account::where('code',$debitCode)->firstOrFail();$credit=Account::where('code',$creditCode)->firstOrFail();
    $entry->lines()->create(['account_id'=>$debit->id,'description'=>$adjustment->reason,'debit'=>round($amount,2),'credit'=>0]);
    $entry->lines()->create(['account_id'=>$credit->id,'description'=>$adjustment->reason,'debit'=>0,'credit'=>round($amount,2)]);
   }
   $adjustment->update(['status'=>'posted','posted_at'=>now()]);return $adjustment->refresh()->load(['warehouse','lines.product']);
  },3);
  return response()->json(['message'=>'تم ترحيل التسوية وحركة المخزون والقيد المحاسبي.','data'=>$posted]);
 }
}