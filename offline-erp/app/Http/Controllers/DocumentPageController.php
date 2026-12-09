<?php
namespace App\Http\Controllers;
use Illuminate\View\View;
class DocumentPageController extends Controller {
 private const PAGES=[
  'sales-invoices'=>['title'=>'فواتير البيع','endpoint'=>'sales-invoices','partner'=>'customer_id','partnerLabel'=>'العميل','fields'=>[
   ['name'=>'customer_id','label'=>'العميل','type'=>'lookup','source'=>'customers','required'=>true],['name'=>'project_id','label'=>'المشروع (اختياري)','type'=>'lookup','source'=>'projects'],['name'=>'warehouse_id','label'=>'المخزن','type'=>'lookup','source'=>'warehouses'],['name'=>'invoice_date','label'=>'تاريخ الفاتورة','type'=>'date','required'=>true],['name'=>'due_date','label'=>'تاريخ الاستحقاق','type'=>'date'],['name'=>'notes','label'=>'ملاحظات','type'=>'text']
  ],'lines'=>true],
  'purchase-bills'=>['title'=>'فواتير الشراء','endpoint'=>'purchase-bills','partner'=>'supplier_id','partnerLabel'=>'المورد','fields'=>[
   ['name'=>'supplier_id','label'=>'المورد','type'=>'lookup','source'=>'suppliers','required'=>true],['name'=>'warehouse_id','label'=>'المخزن','type'=>'lookup','source'=>'warehouses'],['name'=>'bill_date','label'=>'تاريخ الفاتورة','type'=>'date','required'=>true],['name'=>'due_date','label'=>'تاريخ الاستحقاق','type'=>'date'],['name'=>'supplier_reference','label'=>'رقم فاتورة المورد','type'=>'text'],['name'=>'notes','label'=>'ملاحظات','type'=>'text']
  ],'lines'=>true],
  'stock-adjustments'=>['title'=>'تسويات المخزون','endpoint'=>'stock-adjustments','partner'=>'warehouse_id','partnerLabel'=>'المخزن','fields'=>[
   ['name'=>'warehouse_id','label'=>'المخزن','type'=>'lookup','source'=>'warehouses','required'=>true],['name'=>'adjustment_date','label'=>'تاريخ التسوية','type'=>'date','required'=>true],['name'=>'direction','label'=>'نوع التسوية','type'=>'select','options'=>['increase'=>'زيادة مخزون','decrease'=>'نقص مخزون'],'default'=>'increase'],['name'=>'reason','label'=>'سبب التسوية','type'=>'text','required'=>true],['name'=>'notes','label'=>'ملاحظات','type'=>'text']
  ],'lines'=>true],
  'stock-transfers'=>['title'=>'تحويلات المخازن','endpoint'=>'stock-transfers','partner'=>'from_warehouse_id','partnerLabel'=>'من مخزن إلى مخزن','fields'=>[
   ['name'=>'from_warehouse_id','label'=>'من مخزن','type'=>'lookup','source'=>'warehouses','required'=>true],['name'=>'to_warehouse_id','label'=>'إلى مخزن','type'=>'lookup','source'=>'warehouses','required'=>true],['name'=>'transfer_date','label'=>'تاريخ التحويل','type'=>'date','required'=>true],['name'=>'notes','label'=>'ملاحظات','type'=>'text']
  ],'lines'=>true],
  'cash-receipts'=>['title'=>'سندات القبض','endpoint'=>'cash-receipts','partner'=>'customer_id','partnerLabel'=>'العميل','fields'=>[
   ['name'=>'customer_id','label'=>'العميل','type'=>'lookup','source'=>'customers','required'=>true],['name'=>'receipt_date','label'=>'تاريخ القبض','type'=>'date','required'=>true],['name'=>'amount','label'=>'المبلغ','type'=>'number','min'=>'0.01','step'=>'0.01','required'=>true],['name'=>'method','label'=>'طريقة التحصيل','type'=>'select','options'=>['cash'=>'نقدي','bank'=>'تحويل بنكي'],'default'=>'cash'],['name'=>'reference','label'=>'رقم مرجعي','type'=>'text'],['name'=>'notes','label'=>'ملاحظات','type'=>'text']
  ],'lines'=>false],
  'cash-payments'=>['title'=>'سندات الصرف','endpoint'=>'cash-payments','partner'=>'supplier_id','partnerLabel'=>'المورد','fields'=>[
   ['name'=>'supplier_id','label'=>'المورد','type'=>'lookup','source'=>'suppliers','required'=>true],['name'=>'payment_date','label'=>'تاريخ الصرف','type'=>'date','required'=>true],['name'=>'amount','label'=>'المبلغ','type'=>'number','min'=>'0.01','step'=>'0.01','required'=>true],['name'=>'method','label'=>'طريقة الصرف','type'=>'select','options'=>['cash'=>'نقدي','bank'=>'تحويل بنكي'],'default'=>'cash'],['name'=>'reference','label'=>'رقم مرجعي','type'=>'text'],['name'=>'notes','label'=>'ملاحظات','type'=>'text']
  ],'lines'=>false],
 ];
 public function show(string $document):View {abort_unless(isset(self::PAGES[$document]),404);return view('modules.documents',['document'=>$document,'config'=>self::PAGES[$document]]);}
}