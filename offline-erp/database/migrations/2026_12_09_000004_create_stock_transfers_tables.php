<?php
use Illuminate\Database\Migrations\Migration;
use Illuminate\Database\Schema\Blueprint;
use Illuminate\Support\Facades\Schema;
return new class extends Migration {
 public function up():void {
  Schema::create('stock_transfers',function(Blueprint $table){
   $table->id();$table->string('number',50)->unique();
   $table->foreignId('from_warehouse_id')->constrained('warehouses')->restrictOnDelete();
   $table->foreignId('to_warehouse_id')->constrained('warehouses')->restrictOnDelete();
   $table->date('transfer_date')->index();$table->string('status',20)->default('draft')->index();
   $table->text('notes')->nullable();$table->foreignId('created_by')->nullable()->constrained('users')->nullOnDelete();
   $table->timestamp('posted_at')->nullable();$table->timestamps();
  });
  Schema::create('stock_transfer_lines',function(Blueprint $table){
   $table->id();$table->foreignId('stock_transfer_id')->constrained()->cascadeOnDelete();
   $table->foreignId('product_id')->constrained()->restrictOnDelete();$table->decimal('quantity',18,4);
   $table->timestamps();
  });
 }
 public function down():void{Schema::dropIfExists('stock_transfer_lines');Schema::dropIfExists('stock_transfers');}
};