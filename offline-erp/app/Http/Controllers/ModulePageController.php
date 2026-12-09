<?php
namespace App\Http\Controllers;
use Illuminate\Http\Request;
use Illuminate\View\View;
class ModulePageController extends Controller {
 private const MODULES=[
  'customers'=>['title'=>'العملاء','endpoint'=>'customers','fields'=>[
   ['name'=>'name','label'=>'اسم العميل','type'=>'text','required'=>true],['name'=>'phone','label'=>'رقم الهاتف','type'=>'text'],['name'=>'email','label'=>'البريد الإلكتروني','type'=>'email'],['name'=>'tax_number','label'=>'الرقم الضريبي','type'=>'text'],['name'=>'credit_limit','label'=>'حد الائتمان','type'=>'number','step'=>'0.01','min'=>'0'],['name'=>'address','label'=>'العنوان','type'=>'text'],['name'=>'notes','label'=>'ملاحظات','type'=>'text'],['name'=>'is_active','label'=>'نشط','type'=>'checkbox','default'=>true]
  ],'columns'=>['code'=>'الكود','name'=>'الاسم','phone'=>'الهاتف','email'=>'البريد','credit_limit'=>'حد الائتمان']],
  'suppliers'=>['title'=>'الموردون','endpoint'=>'suppliers','fields'=>[
   ['name'=>'name','label'=>'اسم المورد','type'=>'text','required'=>true],['name'=>'phone','label'=>'رقم الهاتف','type'=>'text'],['name'=>'email','label'=>'البريد الإلكتروني','type'=>'email'],['name'=>'tax_number','label'=>'الرقم الضريبي','type'=>'text'],['name'=>'credit_limit','label'=>'حد الائتمان','type'=>'number','step'=>'0.01','min'=>'0'],['name'=>'address','label'=>'العنوان','type'=>'text'],['name'=>'notes','label'=>'ملاحظات','type'=>'text'],['name'=>'is_active','label'=>'نشط','type'=>'checkbox','default'=>true]
  ],'columns'=>['code'=>'الكود','name'=>'الاسم','phone'=>'الهاتف','email'=>'البريد','credit_limit'=>'حد الائتمان']],
  'products'=>['title'=>'الأصناف والخدمات','endpoint'=>'products','fields'=>[
   ['name'=>'name','label'=>'اسم الصنف','type'=>'text','required'=>true],['name'=>'barcode','label'=>'الباركود','type'=>'text'],['name'=>'category_id','label'=>'رقم التصنيف (اختياري)','type'=>'number','min'=>'1'],['name'=>'unit','label'=>'الوحدة','type'=>'text','default'=>'قطعة','required'=>true],['name'=>'sale_price','label'=>'سعر البيع','type'=>'number','step'=>'0.0001','min'=>'0','required'=>true],['name'=>'purchase_price','label'=>'سعر الشراء','type'=>'number','step'=>'0.0001','min'=>'0','required'=>true],['name'=>'tax_rate','label'=>'نسبة الضريبة %','type'=>'number','step'=>'0.01','min'=>'0','default'=>'14'],['name'=>'is_taxable','label'=>'تطبيق الضريبة','type'=>'checkbox','default'=>true],['name'=>'track_stock','label'=>'صنف مخزني','type'=>'checkbox','default'=>true],['name'=>'is_active','label'=>'نشط','type'=>'checkbox','default'=>true]
  ],'columns'=>['code'=>'الكود','name'=>'الصنف','barcode'=>'الباركود','sale_price'=>'سعر البيع','purchase_price'=>'سعر الشراء','is_taxable'=>'خاضع للضريبة']],
  'projects'=>['title'=>'المشاريع','endpoint'=>'projects','fields'=>[
   ['name'=>'name','label'=>'اسم المشروع','type'=>'text','required'=>true],['name'=>'customer_id','label'=>'رقم العميل (اختياري)','type'=>'number','min'=>'1'],['name'=>'status','label'=>'الحالة','type'=>'select','options'=>['draft'=>'مسودة','active'=>'نشط','on_hold'=>'متوقف مؤقتاً','completed'=>'مكتمل','cancelled'=>'ملغي'],'default'=>'draft'],['name'=>'start_date','label'=>'تاريخ البداية','type'=>'date'],['name'=>'due_date','label'=>'تاريخ التسليم','type'=>'date'],['name'=>'budget','label'=>'الميزانية','type'=>'number','step'=>'0.01','min'=>'0'],['name'=>'description','label'=>'الوصف','type'=>'text']
  ],'columns'=>['code'=>'الكود','name'=>'المشروع','customer_id'=>'رقم العميل','status'=>'الحالة','due_date'=>'تاريخ التسليم','budget'=>'الميزانية']],
  'warehouses'=>['title'=>'المخازن','endpoint'=>'warehouses','fields'=>[
   ['name'=>'name','label'=>'اسم المخزن','type'=>'text','required'=>true],['name'=>'location','label'=>'الموقع','type'=>'text'],['name'=>'is_active','label'=>'نشط','type'=>'checkbox','default'=>true]
  ],'columns'=>['code'=>'الكود','name'=>'المخزن','location'=>'الموقع','is_active'=>'نشط']],
  'accounts'=>['title'=>'دليل الحسابات','endpoint'=>'accounts','fields'=>[
   ['name'=>'code','label'=>'كود الحساب','type'=>'text','required'=>true],['name'=>'name','label'=>'اسم الحساب','type'=>'text','required'=>true],['name'=>'account_type','label'=>'نوع الحساب','type'=>'select','required'=>true,'options'=>['asset'=>'أصول','liability'=>'التزامات','equity'=>'حقوق ملكية','revenue'=>'إيرادات','expense'=>'مصروفات'],'default'=>'asset'],['name'=>'parent_id','label'=>'رقم الحساب الرئيسي (اختياري)','type'=>'number','min'=>'1'],['name'=>'is_control','label'=>'حساب رقابي','type'=>'checkbox'],['name'=>'is_active','label'=>'نشط','type'=>'checkbox','default'=>true]
  ],'columns'=>['code'=>'الكود','name'=>'الحساب','account_type'=>'النوع','parent_id'=>'الحساب الرئيسي','is_control'=>'رقابي','is_active'=>'نشط']],
 ];
 public function show(string $module):View {
  abort_unless(isset(self::MODULES[$module]),404);
  return view('modules.index',['module'=>$module,'config'=>self::MODULES[$module]]);
 }
}