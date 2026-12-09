<?php
namespace App\\Services;
use App\\Models\\Account;
use App\\Models\\CashPayment;
use App\\Models\\CashReceipt;
use App\\Models\\JournalEntry;
use App\\Models\\Product;
use App\\Models\\PurchaseBill;
use App\\Models\\SalesInvoice;
use Illuminate\\Support\\Facades\\DB;
use Illuminate\\Validation\\ValidationException;
use RuntimeException;
class AccountingPostingService {
 public function postSalesInvoice(SalesInvoice $invoice,int $userId):JournalEntry {
  return DB::transaction(function()use($invoice,$userId){
   $invoice=SalesInvoice::with('lines.product')->lockForUpdate()->findOrFail($invoice->id);$this->assertDraft($invoice->status);$this->assertNotPosted('sales_invoice',$invoice->id);
   $lines=[$this->line('1300',(float)$invoice->grand_total,0,'ذمم العملاء',$invoice->customer_id)];
   $net=round((float)$invoice->subtotal-(float)$invoice->discount_total,2);
   if($net>0)$lines[]=$this->line('4000',0,$net,'إيرادات المبيعات');
   if((float)$invoice->tax_total>0)$lines[]=$this->line('2200',0,(float)$invoice->tax_total,'ضريبة مخرجات');
   $costTotal=0.0;
   foreach($invoice->lines as $line){
    if(!$line->product||!$line->product->track_stock)continue;
    if(!$invoice->warehouse_id)throw ValidationException::withMessages(['warehouse_id'=>'يجب تحديد المخزن قبل ترحيل فاتورة تحتوي على أصناف مخزنية.']);
    $product=Product::whereKey($line->product_id)->lockForUpdate()->firstOrFail();
    $available=(float)DB::table('stock_movements')->where('product_id',$product->id)->where('warehouse_id',$invoice->warehouse_id)->selectRaw('COALESCE(SUM(quantity_in-quantity_out),0) as balance')->value('balance');
    if($available+0.0001<(float)$line->quantity)throw ValidationException::withMessages(['stock'=>'الرصيد المخزني غير كافٍ للصنف '.$product->name.'، المتاح '.$available.'.']);
    $cost=round((float)$line->quantity*(float)$product->purchase_price,2);$costTotal+=$cost;
    DB::table('stock_movements')->insert(['product_id'=>$product->id,'warehouse_id'=>$invoice->warehouse_id,'movement_at'=>now(),'movement_type'=>'sales_invoice','quantity_in'=>0,'quantity_out'=>$line->quantity,'unit_cost'=>$product->purchase_price,'source_type'=>SalesInvoice::class,'source_id'=>$invoice->id,'created_by'=>$userId,'created_at'=>now(),'updated_at'=>now()]);
   }
   if($costTotal>0){$lines[]=$this->line('5000',$costTotal,0,'تكلفة البضاعة المباعة');$lines[]=$this->line('1400',0,$costTotal,'تخفيض المخزون');}
   $entry=$this->createPostedEntry('sales_invoice',$invoice->id,'ترحيل فاتورة بيع '.$invoice->number,$lines,$userId);$invoice->update(['status'=>'posted','posted_at'=>now()]);return $entry;
  },3);
 }
 public function postPurchaseBill(PurchaseBill $bill,int $userId):JournalEntry {
  return DB::transaction(function()use($bill,$userId){
   $bill=PurchaseBill::with('lines.product')->lockForUpdate()->findOrFail($bill->id);$this->assertDraft($bill->status);$this->assertNotPosted('purchase_bill',$bill->id);
   $stock=0.0;$nonStock=0.0;
   foreach($bill->lines as $line){
    $net=round((float)$line->line_total-(float)$line->tax_amount,2);
    if($line->product&&$line->product->track_stock){
     if(!$bill->warehouse_id)throw ValidationException::withMessages(['warehouse_id'=>'يجب تحديد المخزن قبل ترحيل فاتورة شراء تحتوي على أصناف مخزنية.']);
     $stock+=$net;
     DB::table('stock_movements')->insert(['product_id'=>$line->product_id,'warehouse_id'=>$bill->warehouse_id,'movement_at'=>now(),'movement_type'=>'purchase_bill','quantity_in'=>$line->quantity,'quantity_out'=>0,'unit_cost'=>$line->unit_cost,'source_type'=>PurchaseBill::class,'source_id'=>$bill->id,'created_by'=>$userId,'created_at'=>now(),'updated_at'=>now()]);
    }else{$nonStock+=$net;}
   }
   $lines=[];if($stock>0)$lines[]=$this->line('1400',$stock,0,'مشتريات مخزنية');if($nonStock>0)$lines[]=$this->line('6000',$nonStock,0,'مشتريات ومصروفات غير مخزنية');
   if((float)$bill->tax_total>0)$lines[]=$this->line('2210',(float)$bill->tax_total,0,'ضريبة مدخلات');
   $lines[]=$this->line('2100',0,(float)$bill->grand_total,'ذمم الموردين',null,$bill->supplier_id);
   $entry=$this->createPostedEntry('purchase_bill',$bill->id,'ترحيل فاتورة شراء '.$bill->number,$lines,$userId);$bill->update(['status'=>'posted','posted_at'=>now()]);return $entry;
  },3);
 }
 public function postReceipt(CashReceipt $receipt,int $userId):JournalEntry {
  return DB::transaction(function()use($receipt,$userId){
   $receipt=CashReceipt::lockForUpdate()->findOrFail($receipt->id);$this->assertDraft($receipt->status);$this->assertNotPosted('cash_receipt',$receipt->id);$cash=$receipt->method==='bank'?'1200':'1100';
   $entry=$this->createPostedEntry('cash_receipt',$receipt->id,'تحصيل من عميل '.$receipt->number,[$this->line($cash,(float)$receipt->amount,0,'الصندوق / البنك'),$this->line('1300',0,(float)$receipt->amount,'تخفيض ذمم العميل',$receipt->customer_id)],$userId);
   $receipt->update(['status'=>'posted','posted_at'=>now()]);return $entry;
  },3);
 }
 public function postPayment(CashPayment $payment,int $userId):JournalEntry {
  return DB::transaction(function()use($payment,$userId){
   $payment=CashPayment::lockForUpdate()->findOrFail($payment->id);$this->assertDraft($payment->status);$this->assertNotPosted('cash_payment',$payment->id);$cash=$payment->method==='bank'?'1200':'1100';
   $entry=$this->createPostedEntry('cash_payment',$payment->id,'سداد لمورد '.$payment->number,[$this->line('2100',(float)$payment->amount,0,'تخفيض ذمم المورد',null,$payment->supplier_id),$this->line($cash,0,(float)$payment->amount,'الصندوق / البنك')],$userId);
   $payment->update(['status'=>'posted','posted_at'=>now()]);return $entry;
  },3);
 }
 private function createPostedEntry(string $type,int $id,string $description,array $lines,int $userId):JournalEntry {
  $debit=round(array_sum(array_column($lines,'debit')),2);$credit=round(array_sum(array_column($lines,'credit')),2);
  if(abs($debit-$credit)>0.01||$debit<=0)throw new RuntimeException("Unbalanced journal: debit={$debit}, credit={$credit}");
  $entry=JournalEntry::create(['number'=>app(DocumentNumberService::class)->next('journal'),'entry_date'=>today(),'description'=>$description,'source_type'=>$type,'source_id'=>$id,'status'=>'posted','created_by'=>$userId,'posted_by'=>$userId,'posted_at'=>now()]);
  foreach($lines as $line){$account=Account::where('code',$line['account_code'])->firstOrFail();$entry->lines()->create(['account_id'=>$account->id,'customer_id'=>$line['customer_id']??null,'supplier_id'=>$line['supplier_id']??null,'description'=>$line['description'],'debit'=>$line['debit'],'credit'=>$line['credit']]);}
  return $entry->load('lines.account');
 }
 private function line(string $code,float $debit,float $credit,string $description,?int $customerId=null,?int $supplierId=null):array{return ['account_code'=>$code,'debit'=>$debit,'credit'=>$credit,'description'=>$description,'customer_id'=>$customerId,'supplier_id'=>$supplierId];}
 private function assertDraft(string $status):void{if($status!=='draft')throw ValidationException::withMessages(['status'=>'لا يمكن ترحيل مستند إلا إذا كانت حالته مسودة.']);}
 private function assertNotPosted(string $type,int $id):void{if(JournalEntry::where('source_type',$type)->where('source_id',$id)->where('status','posted')->exists())throw ValidationException::withMessages(['status'=>'تم ترحيل هذا المستند من قبل.']);}
}