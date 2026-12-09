<?php
namespace App\\Http\\Controllers\\Api;
use App\\Http\\Controllers\\Controller;
use App\\Models\\Product;
use App\\Models\\SalesInvoice;
use App\\Services\\AccountingPostingService;
use App\\Services\\DocumentNumberService;
use Illuminate\\Http\\JsonResponse;
use Illuminate\\Http\\Request;
use Illuminate\\Support\\Facades\\DB;
use Illuminate\\Validation\\ValidationException;
class SalesInvoiceController extends Controller {
 public function index():JsonResponse{return response()->json(SalesInvoice::with(['customer','project'])->latest('invoice_date')->paginate(25));}
 public function store(Request $request,DocumentNumberService $numbers):JsonResponse {
  $data=$this->validateDocument($request);
  $invoice=DB::transaction(function()use($data,$numbers,$request){
   $invoice=SalesInvoice::create(['number'=>$numbers->next('sales_invoice'),'customer_id'=>$data['customer_id'],'project_id'=>$data['project_id']??null,'warehouse_id'=>$data['warehouse_id']??null,'invoice_date'=>$data['invoice_date'],'due_date'=>$data['due_date']??null,'status'=>'draft','notes'=>$data['notes']??null,'created_by'=>$request->user()->id]);
   $this->replaceLines($invoice,$data['lines']);
   return $invoice->load(['customer','project','lines']);
  });
  return response()->json(['data'=>$invoice],201);
 }
 public function show(SalesInvoice $salesInvoice):JsonResponse{return response()->json(['data'=>$salesInvoice->load(['customer','project','warehouse','lines.product'])]);}
 public function update(Request $request,SalesInvoice $salesInvoice):JsonResponse {
  if($salesInvoice->status!=='draft')return response()->json(['message'=>'لا يمكن تعديل فاتورة تم ترحيلها.'],409);
  $data=$this->validateDocument($request);
  $updated=DB::transaction(function()use($salesInvoice,$data){
   $salesInvoice->update(['customer_id'=>$data['customer_id'],'project_id'=>$data['project_id']??null,'warehouse_id'=>$data['warehouse_id']??null,'invoice_date'=>$data['invoice_date'],'due_date'=>$data['due_date']??null,'notes'=>$data['notes']??null]);
   $salesInvoice->lines()->delete();$this->replaceLines($salesInvoice,$data['lines']);return $salesInvoice->refresh()->load(['customer','project','lines']);
  });
  return response()->json(['data'=>$updated]);
 }
 public function destroy(SalesInvoice $salesInvoice):JsonResponse {
  if($salesInvoice->status!=='draft')return response()->json(['message'=>'لا يمكن حذف فاتورة تم ترحيلها. استخدم مستند عكسي عند الحاجة.'],409);
  $salesInvoice->delete();return response()->json(['message'=>'تم حذف المسودة.']);
 }
 public function post(SalesInvoice $salesInvoice,AccountingPostingService $posting):JsonResponse {
  $entry=$posting->postSalesInvoice($salesInvoice,request()->user()->id);
  return response()->json(['message'=>'تم ترحيل الفاتورة والقيد وحركة المخزون داخل معاملة واحدة.','journal'=>$entry]);
 }
 private function validateDocument(Request $request):array {
  return $request->validate([
   'customer_id'=>'required|exists:customers,id','project_id'=>'nullable|exists:projects,id','warehouse_id'=>'nullable|exists:warehouses,id',
   'invoice_date'=>'required|date','due_date'=>'nullable|date','notes'=>'nullable|string',
   'lines'=>'required|array|min:1','lines.*.product_id'=>'nullable|exists:products,id','lines.*.description'=>'required|string|max:255',
   'lines.*.quantity'=>'required|numeric|gt:0','lines.*.unit_price'=>'required|numeric|min:0','lines.*.discount_amount'=>'nullable|numeric|min:0',
   'lines.*.tax_rate'=>'nullable|numeric|min:0|max:100',
  ]);
 }
 private function replaceLines(SalesInvoice $invoice,array $items):void {
  $subtotal=0.0;$discountTotal=0.0;$taxTotal=0.0;
  foreach($items as $item){
   $product=!empty($item['product_id'])?Product::findOrFail($item['product_id']):null;
   $qty=(float)$item['quantity'];$price=(float)$item['unit_price'];$gross=round($qty*$price,2);
   $discount=(float)($item['discount_amount']??0);
   if($discount>$gross)throw ValidationException::withMessages(['lines'=>'الخصم لا يمكن أن يتجاوز إجمالي السطر.']);
   $rate=$product?($product->is_taxable?(float)$product->tax_rate:0.0):(float)($item['tax_rate']??0);
   $tax=round(($gross-$discount)*$rate/100,2);$total=round($gross-$discount+$tax,2);
   $invoice->lines()->create(['product_id'=>$product?->id,'description'=>$item['description'],'quantity'=>$qty,'unit_price'=>$price,'discount_amount'=>$discount,'tax_rate'=>$rate,'tax_amount'=>$tax,'line_total'=>$total]);
   $subtotal+=$gross;$discountTotal+=$discount;$taxTotal+=$tax;
  }
  $invoice->update(['subtotal'=>round($subtotal,2),'discount_total'=>round($discountTotal,2),'tax_total'=>round($taxTotal,2),'grand_total'=>round($subtotal-$discountTotal+$taxTotal,2)]);
 }
}