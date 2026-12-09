<?php
namespace App\\Http\\Controllers;
use Illuminate\\Support\\Facades\\DB;
use Illuminate\\View\\View;
class DashboardController extends Controller {
 public function __invoke():View {
  $posted=DB::table('journal_entries')->where('status','posted');
  $customerBalance=(float)DB::table('journal_lines')->join('journal_entries','journal_entries.id','=','journal_lines.journal_entry_id')->join('accounts','accounts.id','=','journal_lines.account_id')->where('journal_entries.status','posted')->where('accounts.code','1300')->sum(DB::raw('journal_lines.debit-journal_lines.credit'));
  $supplierBalance=(float)DB::table('journal_lines')->join('journal_entries','journal_entries.id','=','journal_lines.journal_entry_id')->join('accounts','accounts.id','=','journal_lines.account_id')->where('journal_entries.status','posted')->where('accounts.code','2100')->sum(DB::raw('journal_lines.credit-journal_lines.debit'));
  return view('dashboard',['metrics'=>[
   'customers'=>DB::table('customers')->whereNull('deleted_at')->count(),
   'suppliers'=>DB::table('suppliers')->whereNull('deleted_at')->count(),
   'projects'=>DB::table('projects')->whereNull('deleted_at')->whereIn('status',['active','draft'])->count(),
   'sales'=>DB::table('sales_invoices')->whereNull('deleted_at')->where('status','posted')->count(),
   'customer_balance'=>round($customerBalance,2),'supplier_balance'=>round($supplierBalance,2),
  ]]);
 }
}