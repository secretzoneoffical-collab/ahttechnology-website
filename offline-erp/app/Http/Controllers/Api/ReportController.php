<?php
namespace App\\Http\\Controllers\\Api;
use App\\Http\\Controllers\\Controller;
use Illuminate\\Http\\JsonResponse;
use Illuminate\\Http\\Request;
use Illuminate\\Support\\Facades\\DB;
class ReportController extends Controller {
 private function postedLines(){return DB::table('journal_lines')->join('journal_entries','journal_entries.id','=','journal_lines.journal_entry_id')->where('journal_entries.status','posted');}
 public function customerBalances():JsonResponse {
  $rows=$this->postedLines()->join('customers','customers.id','=','journal_lines.customer_id')->where('journal_lines.account_id',function($q){$q->select('id')->from('accounts')->where('code','1300')->limit(1);})->groupBy('customers.id','customers.code','customers.name')->select('customers.id','customers.code','customers.name',DB::raw('SUM(journal_lines.debit-journal_lines.credit) as balance'))->orderBy('customers.name')->get();
  return response()->json(['data'=>$rows,'total'=>round((float)$rows->sum('balance'),2)]);
 }
 public function supplierBalances():JsonResponse {
  $rows=$this->postedLines()->join('suppliers','suppliers.id','=','journal_lines.supplier_id')->where('journal_lines.account_id',function($q){$q->select('id')->from('accounts')->where('code','2100')->limit(1);})->groupBy('suppliers.id','suppliers.code','suppliers.name')->select('suppliers.id','suppliers.code','suppliers.name',DB::raw('SUM(journal_lines.credit-journal_lines.debit) as balance'))->orderBy('suppliers.name')->get();
  return response()->json(['data'=>$rows,'total'=>round((float)$rows->sum('balance'),2)]);
 }
 public function trialBalance(Request $request):JsonResponse {
  $from=$request->date('from');$to=$request->date('to');
  $query=$this->postedLines()->join('accounts','accounts.id','=','journal_lines.account_id');
  if($from)$query->whereDate('journal_entries.entry_date','>=',$from);
  if($to)$query->whereDate('journal_entries.entry_date','<=',$to);
  $rows=$query->groupBy('accounts.id','accounts.code','accounts.name','accounts.account_type')->select('accounts.id','accounts.code','accounts.name','accounts.account_type',DB::raw('SUM(journal_lines.debit) as debit'),DB::raw('SUM(journal_lines.credit) as credit'))->orderBy('accounts.code')->get();
  return response()->json(['data'=>$rows,'totals'=>['debit'=>round((float)$rows->sum('debit'),2),'credit'=>round((float)$rows->sum('credit'),2)]]);
 }
 public function incomeStatement(Request $request):JsonResponse {
  $query=$this->postedLines()->join('accounts','accounts.id','=','journal_lines.account_id')->whereIn('accounts.account_type',['revenue','expense']);
  if($request->date('from'))$query->whereDate('journal_entries.entry_date','>=',$request->date('from'));
  if($request->date('to'))$query->whereDate('journal_entries.entry_date','<=',$request->date('to'));
  $rows=$query->groupBy('accounts.id','accounts.code','accounts.name','accounts.account_type')->select('accounts.code','accounts.name','accounts.account_type',DB::raw('SUM(journal_lines.debit) as debit'),DB::raw('SUM(journal_lines.credit) as credit'))->orderBy('accounts.code')->get();
  $revenue=(float)$rows->where('account_type','revenue')->sum(fn($r)=>(float)$r->credit-(float)$r->debit);
  $expenses=(float)$rows->where('account_type','expense')->sum(fn($r)=>(float)$r->debit-(float)$r->credit);
  return response()->json(['data'=>$rows,'revenue'=>round($revenue,2),'expenses'=>round($expenses,2),'net_profit'=>round($revenue-$expenses,2)]);
 }
 public function stockBalances():JsonResponse {
  $rows=DB::table('stock_movements')->join('products','products.id','=','stock_movements.product_id')->join('warehouses','warehouses.id','=','stock_movements.warehouse_id')->groupBy('products.id','products.code','products.name','warehouses.id','warehouses.code','warehouses.name')->select('products.id as product_id','products.code as product_code','products.name as product_name','warehouses.id as warehouse_id','warehouses.name as warehouse_name',DB::raw('SUM(stock_movements.quantity_in-stock_movements.quantity_out) as quantity'))->orderBy('products.name')->get();
  return response()->json(['data'=>$rows]);
 }
 public function vatSummary(Request $request):JsonResponse {
  $query=$this->postedLines()->join('accounts','accounts.id','=','journal_lines.account_id')->whereIn('accounts.code',['2200','2210']);
  if($request->date('from'))$query->whereDate('journal_entries.entry_date','>=',$request->date('from'));
  if($request->date('to'))$query->whereDate('journal_entries.entry_date','<=',$request->date('to'));
  $rows=$query->groupBy('accounts.code','accounts.name')->select('accounts.code','accounts.name',DB::raw('SUM(journal_lines.debit) as debit'),DB::raw('SUM(journal_lines.credit) as credit'))->get();
  return response()->json(['data'=>$rows]);
 }
}