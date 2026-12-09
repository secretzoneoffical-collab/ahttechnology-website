<?php
use Illuminate\Database\Migrations\Migration;
use Illuminate\Database\Schema\Blueprint;
use Illuminate\Support\Facades\DB;
use Illuminate\Support\Facades\Schema;
return new class extends Migration {
 public function up():void {
  Schema::create('stock_adjustments',function(Blueprint $table){
   $table->id();$table->string('number',50)->unique();$table->foreignId('warehouse_id')->constrained()->restrictOnDelete();
   $table->date('adjustment_date')->index();$table->string('direction',20);$table->string('reason',255);
   $table->string('status',20)->default('draft')->index();$table->text('notes')->nullable();
   $table->foreignId('created_by')->nullable()->constrained('users')->nullOnDelete();$table->timestamp('posted_at')->nullable();$table->timestamps();
  });
  Schema::create('stock_adjustment_lines',function(Blueprint $table){
   $table->id();$table->foreignId('stock_adjustment_id')->constrained()->cascadeOnDelete();$table->foreignId('product_id')->constrained()->restrictOnDelete();
   $table->decimal('quantity',18,4);$table->decimal('unit_cost',18,4);$table->timestamps();
  });
  DB::table('accounts')->insertOrIgnore([
   ['code'=>'4900','name'=>'أرباح فروقات المخزون','account_type'=>'revenue','is_control'=>false,'is_active'=>true,'created_at'=>now(),'updated_at'=>now()],
   ['code'=>'5900','name'=>'خسائر فروقات المخزون','account_type'=>'expense','is_control'=>false,'is_active'=>true,'created_at'=>now(),'updated_at'=>now()],
  ]);
 }
 public function down():void {
  Schema::dropIfExists('stock_adjustment_lines');Schema::dropIfExists('stock_adjustments');DB::table('accounts')->whereIn('code',['4900','5900'])->delete();
 }
};