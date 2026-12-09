<?php
namespace App\\Http\\Controllers\\Api;
use App\\Http\\Controllers\\Controller;
use App\\Models\\Product;
use App\\Models\\PurchaseBill;
use App\\Services\\AccountingPostingService;
use App\\Services\\DocumentNumberService;
use Illuminate\\Http\\JsonResponse;
use Illuminate\\Http\\Request;
use Illuminate\\Support\\Facades\\DB;
use Illuminate\\Validation\\ValidationException;
class PurchaseBillController extends Controller {
 public function index():JsonResponse{return response()->json(PurchaseBill::with('supplier')->latest('bill_date')->paginate(25));}
 public function store(Request $request,DocumentNumberService $numbers):JsonResponse {
  $data=$this->validateDocument($request);
  $bill=DB::transaction(function()use($data,$numbers,$request){
   $bill=PurchaseBill::create(['number'=>$numbers->next('purchase_bill'),'supplier_id'=>$data['supplier_id'],'warehouse_id'=>$data['warehouse_id']??null,'bill_date'=>$data['bill_date'],'due_date'=>$data['due_date']??null,'supplier_reference'=>$data['supplier_reference']??null,'status'=>'draft','notes'=>$data['notes']??null,'created_by'=>$request->user()->id]);
   $this->replaceLines($bill,$data['lines']);return $bill->load(['supplier','lines']);
  });
  return response()->json(['data'=>$bill],201);
 }
 public function show(PurchaseBill $purchaseBill):JsonResponse{return response()->json(['data'=>$purchaseBill->load(['supplier','warehouse','lines.product'])]);}
 public function update(Request $request,PurchaseBill $purchaseBill):JsonResponse {
  if($purchaseBill->status!=='draft')return response()->json(['message'=>'لا يمكن تعديل فاتورة شراء تم ترحيلها.'],409);
  $data=$this->validateDocument($request);
  $updated=DB::transaction(function()use($purchaseBill,$data){
   $purchaseBill->update(['supplier_id'=>$data['supplier_id'],'warehouse_id'=>$data['warehouse_id']??null,'bill_date'=>$data['bill_date'],'due_date'=>$data['due_date']??null,'supplier_reference'=>$data['supplier_reference']??null,'notes'=>$data['notes']??null]);
   $purchaseBill->lines()->delete();$this->replaceLines($purchaseBill,$data['lines']);return $purchaseBill->refresh()->load(['supplier','lines']);
  });
  return response()->json(['data'=>$updated]);
 }
 public function destroy(PurchaseBill $purchaseBill):JsonResponse {
  if($purchaseBill->status!=='draft')return response()->json(['message'=>'لا يمكن حذف فاتورة شراء تم ترحيلها.'],409);
  $purchaseBill->delete();return response()->json(['message'=>'تم حذف المسودة.']);
 }
 public function post(PurchaseBill $purchaseBill,AccountingPostingService $posting):JsonResponse {
  $entry=$posting->postPurchaseBill($purchaseBill,request()->user()->id);
  return response()->json(['message'=>'تم ترحيل فاتورة الشراء والقيد وحركة المخزون.','journal'=>$entry]);
 }
 private function validateDocument(Request $request):array {
  return $request->validate(['supplier_id'=>'required|exists:suppliers,id','warehouse_id'=>'nullable|exists:warehouses,id','bill_date'=>'required|date','due_date'=>'nullable|date','supplier_reference'=>'nullable|string|max:100','notes'=>'nullable|string','lines'=>'required|array|min:1','lines.*.product_id'=>'nullable|exists:products,id','lines.*.description'=>'required|string|max:255','lines.*.quantity'=>'required|numeric|gt:0','lines.*.unit_cost'=>'required|numeric|min:0','lines.*.discount_amount'=>'nullable|numeric|min:0','lines.*.tax_rate'=>'nullable|numeric|min:0|max:100']);
 }
 private function replaceLines(PurchaseBill $bill,array $items):void {
  $subtotal=0.0;$discountTotal=0.0;$taxTotal=0.0;
  foreach($items as $item){
   $product=!empty($item['product_id'])?Product::findOrFail($item['product_id']):null;
   $qty=(float)$item['quantity'];$cost=(float)$item['unit_cost'];$gross=round($qty*$cost,2);$discount=(float)($item['discount_amount']??0);
   if($discount>$gross)throw ValidationException::withMessages(['lines'=>'الخصم لا يمكن أن يتجاوز إجمالي السطر.']);
   $rate=$product?($product->is_taxable?(float)$product->tax_rate:0.0):(float)($item['tax_rate']??0);
   $tax=round(($gross-$discount)*$rate/100,2);$total=round($gross-$discount+$tax,2);
   $bill->lines()->create(['product_id'=>$product?->id,'description'=>$item['description'],'quantity'=>$qty,'unit_cost'=>$cost,'discount_amount'=>$discount,'tax_rate'=>$rate,'tax_amount'=>$tax,'line_total'=>$total]);
   $subtotal+=$gross;$discountTotal+=$discount;$taxTotal+=$tax;
  }
  $bill->update(['subtotal'=>round($subtotal,2),'discount_total'=>round($discountTotal,2),'tax_total'=>round($taxTotal,2),'grand_total'=>round($subtotal-$discountTotal+$taxTotal,2)]);
 }
}