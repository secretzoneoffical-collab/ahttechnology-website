<?php
namespace Database\\Seeders;
use App\\Models\\Account;
use App\\Models\\BusinessSetting;
use App\\Models\\User;
use Illuminate\\Database\\Seeder;
class DatabaseSeeder extends Seeder {
 public function run(): void {
  BusinessSetting::firstOrCreate(['id'=>1],['company_name'=>env('ERP_COMPANY_NAME','AHT'),'currency_code'=>'EGP','currency_symbol'=>'ج.م']);
  $email=env('ERP_ADMIN_EMAIL'); $password=env('ERP_ADMIN_PASSWORD');
  if ($email && $password) User::firstOrCreate(['email'=>$email],['name'=>env('ERP_ADMIN_NAME','System Administrator'),'password'=>$password,'is_active'=>true]);
  $accounts=[['1000','الأصول','asset'],['1100','الصندوق','asset'],['1200','البنك','asset'],['1300','العملاء','asset'],['1400','المخزون','asset'],['2000','الالتزامات','liability'],['2100','الموردون','liability'],['2200','ضريبة القيمة المضافة','liability'],['3000','حقوق الملكية','equity'],['4000','الإيرادات','revenue'],['5000','تكلفة المبيعات','expense'],['6000','المصروفات التشغيلية','expense']];
  foreach($accounts as [$code,$name,$type]) Account::firstOrCreate(['code'=>$code],['name'=>$name,'account_type'=>$type,'is_control'=>false,'is_active'=>true]);
 }
}