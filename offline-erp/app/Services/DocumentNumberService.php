<?php
namespace App\Services;
use Illuminate\Support\Facades\DB;
use RuntimeException;
class DocumentNumberService {
 private const PREFIXES=['customer'=>'AHT-CUS','supplier'=>'AHT-SUP','product'=>'AHT-ITM','warehouse'=>'AHT-WH','project'=>'AHT-PRJ','sales_invoice'=>'AHT-SAL','purchase_bill'=>'AHT-PUR','receipt'=>'AHT-RCV','payment'=>'AHT-PAY','journal'=>'AHT-JRN','stock_transfer'=>'AHT-TRF','stock_adjustment'=>'AHT-ADJ'];
 public function next(string $type): string {
  if (!isset(self::PREFIXES[$type])) throw new RuntimeException("Unsupported document type: {$type}");
  return DB::transaction(function () use ($type): string {
   DB::table('document_sequences')->insertOrIgnore(['document_type'=>$type,'last_number'=>0,'created_at'=>now(),'updated_at'=>now()]);
   $row=DB::table('document_sequences')->where('document_type',$type)->lockForUpdate()->first();
   if (!$row) throw new RuntimeException("Could not lock document sequence: {$type}");
   $next=(int)$row->last_number+1;
   DB::table('document_sequences')->where('id',$row->id)->update(['last_number'=>$next,'updated_at'=>now()]);
   return sprintf('%s-%s-%05d',self::PREFIXES[$type],now()->format('Y'),$next);
  },3);
 }
}