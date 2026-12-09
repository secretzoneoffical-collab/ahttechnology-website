import { NextResponse } from "next/server";
import { createXlsx, type Cell } from "@/lib/erp/xlsx-lite";
import { requireErpExcelAdmin } from "@/lib/erp/excel-auth";
export const runtime="nodejs";
const reports:Record<string,{table:string;sheet:string;filename:string;columns:[string,string][];order:string}> = {
 "trial-balance":{table:"erp_trial_balance",sheet:"ميزان المراجعة",filename:"AHT-Trial-Balance",order:"account_code",columns:[["account_code","كود الحساب"],["account_name","اسم الحساب"],["account_type","نوع الحساب"],["total_debit","إجمالي المدين"],["total_credit","إجمالي الدائن"],["net_debit_balance","صافي مدين / دائن"]]},
 "income-statement":{table:"erp_income_statement",sheet:"قائمة الدخل",filename:"AHT-Income-Statement",order:"account_code",columns:[["account_code","كود الحساب"],["account_name","اسم الحساب"],["account_type","نوع الحساب"],["amount","القيمة"]]},
 "customer-balances":{table:"erp_customer_balances",sheet:"أرصدة العملاء",filename:"AHT-Customer-Balances",order:"full_name",columns:[["customer_code","كود العميل"],["full_name","اسم العميل"],["company_name","الشركة"],["total_sales","إجمالي المبيعات"],["total_receipts","المتحصل"],["outstanding_balance","الرصيد المستحق"]]},
 "supplier-balances":{table:"erp_supplier_balances",sheet:"أرصدة الموردين",filename:"AHT-Supplier-Balances",order:"supplier_name",columns:[["supplier_code","كود المورد"],["supplier_name","اسم المورد"],["total_bills","إجمالي المشتريات"],["total_payments","المدفوع"],["outstanding_balance","الرصيد المستحق"]]},
 "stock-balances":{table:"erp_stock_balances",sheet:"أرصدة المخزون",filename:"AHT-Stock-Balances",order:"product_name",columns:[["product_code","كود الصنف"],["product_name","الصنف"],["warehouse_code","كود المخزن"],["warehouse_name","المخزن"],["quantity_on_hand","الرصيد"],["unit_name","الوحدة"]]},
 "journal-book":{table:"erp_journal_entries",sheet:"دفتر اليومية",filename:"AHT-Journal-Book",order:"entry_date",columns:[["journal_code","رقم القيد"],["entry_date","التاريخ"],["description","البيان"],["source_type","مصدر القيد"],["status","الحالة"],["total_debit","إجمالي المدين"],["total_credit","إجمالي الدائن"]]},
 "vat-summary":{table:"erp_vat_summary",sheet:"ملخص الضريبة",filename:"AHT-VAT-Summary",order:"output_vat",columns:[["output_vat","ضريبة المخرجات"],["input_vat","ضريبة المدخلات"],["net_vat","صافي الضريبة"]]}
};
export async function GET(request:Request){
 const auth=await requireErpExcelAdmin();if("error" in auth)return NextResponse.json({error:auth.error},{status:auth.status});
 const key=new URL(request.url).searchParams.get("report")||"";
 if(key==="cash-transactions") {
  const all:any[]=[];const size=500;
  for(let from=0;;from+=size){const {data,error}=await auth.supabase.from("erp_cash_transactions").select("transaction_code,transaction_type,transaction_date,amount,notes,customer:customers(full_name,company_name),supplier:erp_suppliers(supplier_name),cash_account:erp_accounts(account_code,account_name)").order("transaction_date",{ascending:false}).range(from,from+size-1);if(error)return NextResponse.json({error:"تعذر تصدير سندات القبض والصرف."},{status:500});all.push(...(data??[]));if(!data||data.length<size)break;}
  const rows:Cell[][]=all.map(r=>[r.transaction_code,r.transaction_type==="receipt"?"قبض":"صرف",r.transaction_date,r.customer?.company_name? r.customer.company_name+" — "+r.customer.full_name:r.customer?.full_name||r.supplier?.supplier_name||"",r.cash_account?.account_code+" — "+r.cash_account?.account_name,r.amount,r.notes].map(safe));
  const file=createXlsx(["رقم السند","النوع","التاريخ","الطرف","الحساب النقدي","المبلغ","ملاحظات"],rows,"سندات القبض والصرف");
  return new NextResponse(file,{headers:{"Content-Type":"application/vnd.openxmlformats-officedocument.spreadsheetml.sheet","Content-Disposition":"attachment; filename*=UTF-8''AHT-Cash-Transactions.xlsx","Cache-Control":"no-store"}});
 }
 const cfg=reports[key];if(!cfg)return NextResponse.json({error:"التقرير غير مدعوم."},{status:404});
 const auth=await requireErpExcelAdmin();if("error" in auth)return NextResponse.json({error:auth.error},{status:auth.status});
 const key=new URL(request.url).searchParams.get("report")||"",cfg=reports[key];if(!cfg)return NextResponse.json({error:"التقرير غير مدعوم."},{status:404});
 const all:any[]=[];const size=500;
 for(let from=0;;from+=size){const {data,error}=await auth.supabase.from(cfg.table).select(cfg.columns.map(x=>x[0]).join(",")).order(cfg.order).range(from,from+size-1);if(error)return NextResponse.json({error:"تعذر تصدير التقرير."},{status:500});all.push(...(data??[]));if(!data||data.length<size)break;}
 const rows:Cell[][]=all.map(r=>cfg.columns.map(([key])=>{const v=r[key];return typeof v==="string"&&/^[=+@-]/.test(v)?"'"+v:v??"";}));
 const file=createXlsx(cfg.columns.map(x=>x[1]),rows,cfg.sheet);
 return new NextResponse(file,{headers:{"Content-Type":"application/vnd.openxmlformats-officedocument.spreadsheetml.sheet","Content-Disposition":`attachment; filename*=UTF-8''${cfg.filename}.xlsx`,"Cache-Control":"no-store"}});
}