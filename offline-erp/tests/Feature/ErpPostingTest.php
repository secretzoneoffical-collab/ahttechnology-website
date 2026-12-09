<?php
namespace Tests\Feature;
use App\Models\Account;
use App\Models\Customer;
use App\Models\Product;
use App\Models\StockMovement;
use App\Models\Supplier;
use App\Models\User;
use App\Models\Warehouse;
use Illuminate\Foundation\Testing\RefreshDatabase;
use Illuminate\Support\Facades\DB;
use Tests\TestCase;
class ErpPostingTest extends TestCase {
 use RefreshDatabase;
 private function user():User{return User::create(['name'=>'ERP Tester','email'=>'erp-tester@example.test','password'=>'A-strong-test-password-123','is_active'=>true]);}
 private function account(string $code,string $name,string $type):Account{return Account::create(['code'=>$code,'name'=>$name,'account_type'=>$type,'is_control'=>in_array($code,['1300','2100']),'is_active'=>true]);}
 private function product(string $name='Test Item'):Product{return Product::create(['code'=>'ITM-'.uniqid(),'name'=>$name,'unit'=>'قطعة','sale_price'=>50,'purchase_price'=>20,'tax_rate'=>14,'is_taxable'=>true,'track_stock'=>true,'is_active'=>true]);}
 private function warehouse(string $name):Warehouse{return Warehouse::create(['code'=>'WH-'.uniqid(),'name'=>$name,'is_active'=>true]);}
 private function openingStock(Product $product,Warehouse $warehouse,float $quantity):void {
  StockMovement::create(['product_id'=>$product->id,'warehouse_id'=>$warehouse->id,'movement_at'=>now(),'movement_type'=>'opening_balance','quantity_in'=>$quantity,'quantity_out'=>0,'unit_cost'=>20]);
 }
 public function test_sales_invoice_posting_creates_balanced_journal_and_reduces_stock():void {
  $user=$this->user();$customer=Customer::create(['code'=>'CUS-1','name'=>'Test Customer']);
  foreach([['1300','العملاء','asset'],['4000','المبيعات','revenue'],['2200','ضريبة المخرجات','liability'],['5000','تكلفة المبيعات','expense'],['1400','المخزون','asset']] as [$c,$n,$t])$this->account($c,$n,$t);
  $product=$this->product();$warehouse=$this->warehouse('Main');$this->openingStock($product,$warehouse,10);
  $this->actingAs($user)->postJson('/api/sales-invoices',[
   'customer_id'=>$customer->id,'warehouse_id'=>$warehouse->id,'invoice_date'=>today()->toDateString(),
   'lines'=>[['product_id'=>$product->id,'description'=>$product->name,'quantity'=>2,'unit_price'=>50,'discount_amount'=>0]],
  ])->assertCreated()->assertJsonPath('data.grand_total','114.00');
  $invoiceId=DB::table('sales_invoices')->value('id');
  $this->actingAs($user)->postJson('/api/sales-invoices/'.$invoiceId.'/post')->assertOk();
  $this->assertDatabaseHas('sales_invoices',['id'=>$invoiceId,'status'=>'posted']);
  $balance=(float)DB::table('stock_movements')->where('product_id',$product->id)->where('warehouse_id',$warehouse->id)->selectRaw('SUM(quantity_in-quantity_out) as balance')->value('balance');
  $this->assertEquals(8.0,$balance);
  $journal=DB::table('journal_entries')->where('source_type','sales_invoice')->where('source_id',$invoiceId)->first();
  $this->assertNotNull($journal);
  $totals=DB::table('journal_lines')->where('journal_entry_id',$journal->id)->selectRaw('SUM(debit) as debit,SUM(credit) as credit')->first();
  $this->assertEquals((float)$totals->debit,(float)$totals->credit);
 }
 public function test_stock_transfer_moves_quantity_between_warehouses_atomically():void {
  $user=$this->user();$product=$this->product();$source=$this->warehouse('Source');$target=$this->warehouse('Target');$this->openingStock($product,$source,10);
  $this->actingAs($user)->postJson('/api/stock-transfers',[
   'from_warehouse_id'=>$source->id,'to_warehouse_id'=>$target->id,'transfer_date'=>today()->toDateString(),
   'lines'=>[['product_id'=>$product->id,'quantity'=>4]],
  ])->assertCreated();
  $transferId=DB::table('stock_transfers')->value('id');
  $this->actingAs($user)->postJson('/api/stock-transfers/'.$transferId.'/post')->assertOk();
  $sourceQty=(float)DB::table('stock_movements')->where('product_id',$product->id)->where('warehouse_id',$source->id)->selectRaw('SUM(quantity_in-quantity_out) as balance')->value('balance');
  $targetQty=(float)DB::table('stock_movements')->where('product_id',$product->id)->where('warehouse_id',$target->id)->selectRaw('SUM(quantity_in-quantity_out) as balance')->value('balance');
  $this->assertEquals(6.0,$sourceQty);$this->assertEquals(4.0,$targetQty);
 }
 public function test_stock_increase_adjustment_creates_inventory_journal():void {
  $user=$this->user();$this->account('1400','المخزون','asset');$this->account('4900','أرباح فروقات المخزون','revenue');$this->account('5900','خسائر فروقات المخزون','expense');
  $product=$this->product();$warehouse=$this->warehouse('Adjustment WH');
  $this->actingAs($user)->postJson('/api/stock-adjustments',[
   'warehouse_id'=>$warehouse->id,'adjustment_date'=>today()->toDateString(),'direction'=>'increase','reason'=>'رصيد افتتاحي',
   'lines'=>[['product_id'=>$product->id,'quantity'=>3,'unit_cost'=>20]],
  ])->assertCreated();
  $id=DB::table('stock_adjustments')->value('id');
  $this->actingAs($user)->postJson('/api/stock-adjustments/'.$id.'/post')->assertOk();
  $this->assertDatabaseHas('stock_adjustments',['id'=>$id,'status'=>'posted']);
  $this->assertDatabaseHas('journal_entries',['source_type'=>'stock_adjustment','source_id'=>$id,'status'=>'posted']);
  $qty=(float)DB::table('stock_movements')->where('product_id',$product->id)->where('warehouse_id',$warehouse->id)->sum('quantity_in');
  $this->assertEquals(3.0,$qty);
 }
 public function test_manual_journal_must_balance_before_it_can_be_posted():void {
  $user=$this->user();$cash=$this->account('1100','الصندوق','asset');$equity=$this->account('3000','رأس المال','equity');
  $this->actingAs($user)->postJson('/api/journal-entries',[
   'entry_date'=>today()->toDateString(),'description'=>'قيد اختبار',
   'lines'=>[['account_id'=>$cash->id,'debit'=>500,'credit'=>0],['account_id'=>$equity->id,'debit'=>0,'credit'=>500]],
  ])->assertCreated();
  $id=DB::table('journal_entries')->value('id');
  $this->actingAs($user)->postJson('/api/journal-entries/'.$id.'/post')->assertOk();
  $this->assertDatabaseHas('journal_entries',['id'=>$id,'status'=>'posted']);
 }
}