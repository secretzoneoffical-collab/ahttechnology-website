import { ErpReportExports } from "@/components/admin/erp-report-exports";
import { ErpExcelTools } from "@/components/admin/erp-excel-tools";
import { requireAdmin } from "@/lib/auth/require-admin";
import { ErpCashTransactionForm, ErpJournalForm } from "@/components/erp-document-form";
import { createErpManualJournal, postErpCashTransaction } from "../erp-actions";

export const dynamic = "force-dynamic";
const money = (value: number) => new Intl.NumberFormat("ar-EG", { style: "currency", currency: "EGP" }).format(value || 0);
const types: Record<string,string> = { asset:"أصول", liability:"التزامات", equity:"حقوق ملكية", revenue:"إيرادات", expense:"مصروفات" };

export default async function AccountingPage({searchParams}:{searchParams:Promise<{journal?:string;cash?:string}>}) {
  const params=await searchParams;
  const { supabase } = await requireAdmin(); const db=supabase as any;
  const [{data:accounts,error:accountsError},{data:journals,error:journalsError},{data:sales},{data:purchases},{data:customers},{data:suppliers},{data:customerBalances},{data:supplierBalances},{data:cashTransactions},{data:trialBalance},{data:vatSummary},{data:incomeStatement}] = await Promise.all([
    db.from("erp_accounts").select("*").order("account_code"),
    db.from("erp_journal_entries").select("id,journal_code,entry_date,description,status,total_debit,total_credit,source_type").order("entry_date",{ascending:false}).limit(100),
    db.from("erp_sales_invoices").select("total").eq("status","posted"),
    db.from("erp_purchase_bills").select("total").eq("status","posted"),
    db.from("customers").select("id,full_name,company_name").order("full_name"),
    db.from("erp_suppliers").select("id,supplier_name,supplier_code").eq("is_active",true).order("supplier_name"),
    db.from("erp_customer_balances").select("*").order("outstanding_balance",{ascending:false}),
    db.from("erp_supplier_balances").select("*").order("outstanding_balance",{ascending:false}),
    db.from("erp_cash_transactions").select("id,transaction_code,transaction_type,transaction_date,amount,notes,customers(full_name),erp_suppliers(supplier_name)").order("created_at",{ascending:false}).limit(100),
    db.from("erp_trial_balance").select("*").order("account_code"),
    db.from("erp_vat_summary").select("*").maybeSingle(),
    db.from("erp_income_statement").select("*").order("account_code")
  ]);
  const salesTotal=(sales??[]).reduce((s:any,x:any)=>s+Number(x.total),0);
  const purchaseTotal=(purchases??[]).reduce((s:any,x:any)=>s+Number(x.total),0);
  const accountOptions=(accounts??[]).filter((a:any)=>a.is_active).map((a:any)=>({id:a.id,label:a.account_code+" — "+a.account_name}));
  const cashOptions=(accounts??[]).filter((a:any)=>a.is_active&&["1101","1102"].includes(a.account_code)).map((a:any)=>({id:a.id,label:a.account_code+" — "+a.account_name}));
  return <main className="admin-content" dir="rtl">
    <ErpExcelTools entity="accounts" title="دليل الحسابات" />
    <ErpReportExports />


    <div className="admin-page-heading"><div><span className="eyebrow">ACCOUNTING & FINANCE</span><h1>الحسابات</h1><p>دليل الحسابات والقيود والسندات وأرصدة العملاء والموردين.</p></div></div>
    {params.journal&&<p className="auth-success">تم ترحيل القيد بنجاح: {params.journal}</p>}
    {params.cash&&<p className="auth-success">تم ترحيل السند بنجاح: {params.cash}</p>}
    <section className="admin-stats">
      <article className="admin-stat"><span>إجمالي المبيعات المرحلة</span><strong>{money(salesTotal)}</strong></article>
      <article className="admin-stat"><span>إجمالي المشتريات المرحلة</span><strong>{money(purchaseTotal)}</strong></article>
      <article className="admin-stat"><span>عدد القيود المرحلة</span><strong>{journals?.filter((x:any)=>x.status==="posted").length??0}</strong></article>
    </section>
    <section className="admin-stats">
      <article className="admin-stat"><span>ضريبة المخرجات</span><strong>{money(vatSummary?.output_vat??0)}</strong></article>
      <article className="admin-stat"><span>ضريبة المدخلات</span><strong>{money(vatSummary?.input_vat??0)}</strong></article>
      <article className="admin-stat"><span>صافي ضريبة القيمة المضافة</span><strong>{money(vatSummary?.net_vat??0)}</strong></article>
    </section>
    <section className="admin-panel"><div className="admin-panel-heading"><h2>ميزان المراجعة</h2><p>أرصدة الحسابات من القيود المرحلة فقط.</p></div>
      <div className="admin-table-wrap"><table className="admin-table"><thead><tr><th>كود الحساب</th><th>الحساب</th><th>مدين</th><th>دائن</th><th>صافي مدين / دائن</th></tr></thead><tbody>{(trialBalance??[]).map((x:any)=><tr key={x.account_id}><td dir="ltr">{x.account_code}</td><td>{x.account_name}</td><td>{money(x.total_debit)}</td><td>{money(x.total_credit)}</td><td>{money(Math.abs(Number(x.net_debit_balance)))} {Number(x.net_debit_balance)>=0?"مدين":"دائن"}</td></tr>)}</tbody></table></div>
    </section>
    <section className="admin-panel project-list-panel"><div className="admin-panel-heading"><h2>ملخص قائمة الدخل</h2><p>الإيرادات والمصروفات من القيود المرحلة.</p></div>
      <div className="admin-table-wrap"><table className="admin-table"><thead><tr><th>كود الحساب</th><th>الحساب</th><th>التصنيف</th><th>القيمة</th></tr></thead><tbody>{(incomeStatement??[]).map((x:any)=><tr key={x.account_id}><td dir="ltr">{x.account_code}</td><td>{x.account_name}</td><td>{x.account_type==="revenue"?"إيراد":"مصروف"}</td><td>{money(x.amount)}</td></tr>)}</tbody></table></div>
    </section>
    <section className="admin-panel"><div className="admin-panel-heading"><h2>دليل الحسابات</h2><p>دليل أساسي للحسابات الرئيسية.</p></div>
      {accountsError?<p className="auth-error">تعذر تحميل دليل الحسابات.</p>:<div className="admin-table-wrap"><table className="admin-table"><thead><tr><th>كود الحساب</th><th>اسم الحساب</th><th>النوع</th><th>طبيعة الرصيد</th><th>الحالة</th></tr></thead><tbody>{(accounts??[]).map((a:any)=><tr key={a.id}><td dir="ltr">{a.account_code}</td><td>{a.account_name}<small className="admin-cell-sub">{a.account_name_en}</small></td><td>{types[a.account_type]??a.account_type}</td><td>{a.normal_balance==="debit"?"مدين":"دائن"}</td><td>{a.is_active?"نشط":"موقوف"}</td></tr>)}</tbody></table></div>}
    </section>
    <section className="admin-panel project-list-panel"><div className="admin-panel-heading"><h2>سند قبض / سند صرف</h2><p>القبض يخفض مديونية العميل، والصرف يخفض مستحقات المورد، مع إنشاء قيد محاسبي تلقائي.</p></div>
      {!customers?.length&&!suppliers?.length?<p className="auth-error">لا يوجد عملاء أو موردون مسجلون بعد.</p>:<ErpCashTransactionForm customers={(customers??[]).map((c:any)=>({id:c.id,label:c.company_name?c.company_name+" — "+c.full_name:c.full_name}))} suppliers={(suppliers??[]).map((s:any)=>({id:s.id,label:s.supplier_code+" — "+s.supplier_name}))} cashAccounts={cashOptions} action={postErpCashTransaction}/>}
      <div className="admin-table-wrap"><table className="admin-table"><thead><tr><th>رقم السند</th><th>النوع</th><th>الطرف</th><th>التاريخ</th><th>المبلغ</th><th>البيان</th></tr></thead><tbody>{(cashTransactions??[]).map((x:any)=><tr key={x.id}><td dir="ltr">{x.transaction_code}</td><td>{x.transaction_type==="receipt"?"قبض":"صرف"}</td><td>{x.transaction_type==="receipt"?x.customers?.full_name:x.erp_suppliers?.supplier_name}</td><td>{x.transaction_date}</td><td>{money(x.amount)}</td><td>{x.notes||"—"}</td></tr>)}</tbody></table></div>
    </section>
    <section className="admin-panel project-list-panel"><div className="admin-panel-heading"><h2>أرصدة العملاء</h2><p>الرصيد = فواتير البيع المرحلة − سندات القبض.</p></div>
      <div className="admin-table-wrap"><table className="admin-table"><thead><tr><th>العميل</th><th>إجمالي المبيعات</th><th>المتحصل</th><th>المتبقي</th></tr></thead><tbody>{(customerBalances??[]).map((x:any)=><tr key={x.customer_id}><td>{x.company_name||x.full_name}</td><td>{money(x.total_sales)}</td><td>{money(x.total_receipts)}</td><td><strong>{money(x.outstanding_balance)}</strong></td></tr>)}</tbody></table></div>
    </section>
    <section className="admin-panel project-list-panel"><div className="admin-panel-heading"><h2>أرصدة الموردين</h2><p>الرصيد = فواتير الشراء المرحلة − سندات الصرف.</p></div>
      <div className="admin-table-wrap"><table className="admin-table"><thead><tr><th>المورد</th><th>إجمالي المشتريات</th><th>المدفوع</th><th>المتبقي</th></tr></thead><tbody>{(supplierBalances??[]).map((x:any)=><tr key={x.supplier_id}><td>{x.supplier_name}</td><td>{money(x.total_bills)}</td><td>{money(x.total_payments)}</td><td><strong>{money(x.outstanding_balance)}</strong></td></tr>)}</tbody></table></div>
    </section>
    <section className="admin-panel project-list-panel"><div className="admin-panel-heading"><h2>قيد يومية يدوي</h2><p>لن يتم ترحيل القيد إلا إذا كان إجمالي المدين مساويًا لإجمالي الدائن.</p></div><ErpJournalForm accounts={accountOptions} action={createErpManualJournal}/></section>
    <section className="admin-panel project-list-panel"><div className="admin-panel-heading"><h2>دفتر اليومية</h2><p>القيود المتولدة من المستندات والسندات والقيود اليدوية.</p></div>
      {journalsError?<p className="auth-error">تعذر تحميل دفتر اليومية.</p>:!journals?.length?<div className="admin-empty"><strong>لا توجد قيود بعد</strong><span>سيظهر القيد بعد أول عملية مرحلة.</span></div>:<div className="admin-table-wrap"><table className="admin-table"><thead><tr><th>رقم القيد</th><th>التاريخ</th><th>البيان</th><th>مدين</th><th>دائن</th><th>الحالة</th></tr></thead><tbody>{journals.map((j:any)=><tr key={j.id}><td dir="ltr">{j.journal_code}</td><td>{j.entry_date}</td><td>{j.description}</td><td>{money(j.total_debit)}</td><td>{money(j.total_credit)}</td><td><span className="admin-status active">{j.status==="posted"?"مرحّل":j.status}</span></td></tr>)}</tbody></table></div>}
    </section>
    <p className="admin-note">التقارير الضريبية والإقفال المالي والتسويات البنكية وكشوف الحساب التفصيلية لا تزال ضمن مرحلة الاستكمال.</p>
  </main>;
}
