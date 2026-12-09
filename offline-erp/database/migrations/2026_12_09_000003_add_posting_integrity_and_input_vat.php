<?php
use Illuminate\\Database\\Migrations\\Migration;
use Illuminate\\Support\\Facades\\DB;
use Illuminate\\Support\\Facades\\Schema;
use Illuminate\\Database\\Schema\\Blueprint;
return new class extends Migration {
 public function up():void {
  Schema::table('journal_entries',function(Blueprint $table){$table->unique(['source_type','source_id'],'journal_entries_source_unique');});
  if(DB::getDriverName()==='pgsql') DB::statement('ALTER TABLE journal_lines ADD CONSTRAINT journal_lines_valid_amounts CHECK (debit >= 0 AND credit >= 0 AND NOT (debit > 0 AND credit > 0))');
  DB::table('accounts')->insertOrIgnore(['code'=>'2210','name'=>'ضريبة مدخلات','account_type'=>'asset','is_control'=>false,'is_active'=>true,'created_at'=>now(),'updated_at'=>now()]);
 }
 public function down():void {
  if(DB::getDriverName()==='pgsql') DB::statement('ALTER TABLE journal_lines DROP CONSTRAINT IF EXISTS journal_lines_valid_amounts');
  Schema::table('journal_entries',function(Blueprint $table){$table->dropUnique('journal_entries_source_unique');});
  DB::table('accounts')->where('code','2210')->delete();
 }
};