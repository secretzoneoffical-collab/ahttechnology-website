import { requireAdmin } from "@/lib/auth/require-admin";
import { ErpJournalForm } from "@/components/erp-document-form";
import { createErpManualJournal } from "../erp-actions";

export const dynamic = "force-dynamic";
const money = (value: number) => new Intl.NumberFormat("ar-EG", { style: "currency", currency: "EGP" }).format(value || 0);
const types: Record<string,string> = { asset:"أصول", liability:"التزامات", equity:"حقوق ملكية", revenue:"إيرادات", expense:"مصروفات" };

export default async function AccountingPage({searchParams}:{searchParams:Promise<{journal?:string}>}) {
  const params=await searchParams;
  const { supabase } = await requireAdmin();
  const db = supabase as any;
  const [{ data: accounts, error: accountsError }, { data: journals, error: journalsError }, { data: sales }, { data: purchases }] = await Promise.all([
    db.from("erp_accounts").select("*").order("account_code"),
    db.from("erp_journal_entries").select("id,journal_code,entry_date,description,status,total_debit,total_credit,source_type").order("entry_date",{ascending:false}).limit(100),
    db.from("erp_sales_invoices").select("total").eq("status","posted"),
    db.from("erp_purchase_bills").select("total").eq("status","posted")
  ]);
  const salesTotal = (sales ?? []).reduce((s:any,x:any)=>s+Number(x.total),0);
  const purchaseTotal = (purchases ?? []).reduce((s:any,x:any)=>s+Number(x.total),0);
  const accountOptions=(accounts??[]).filter((a:any)=>a.is_active).map((a:any)=>({id:a.id,label:a.account_code+" — "+a.account_name}));
  return <main className="admin-content" dir="rtl">
    <div className="admin-page-heading"><div><span className="eyebrow">ACCOUNTING & FINANCE</span><h1>الحسابات</h1><p>دليل الحسابات والقيود المحاسبية الناتجة عن فواتير البيع والشراء.</p></div></div>
    {params.journal&&<p className="auth-success">تم ترحيل القيد بنجاح: {params.journal}</p>}
    <section className="admin-stats">
      <article className="admin-stat"><span>إجمالي المبيعات المرحلة</span><strong>{money(salesTotal)}</strong></article>
      <article className="admin-stat"><span>إجمالي المشتريات المرحلة</span><strong>{money(purchaseTotal)}</strong></article>
      <article className="admin-stat"><span>عدد القيود المرحلة</span><strong>{journals?.filter((x:any)=>x.status==="posted").length ?? 0}</strong></article>
    </section>
    <section className="admin-panel"><div className="admin-panel-heading"><h2>دليل الحسابات</h2><p>دليل أساسي للحسابات الرئيسية.</p></div>
      {accountsError ? <p className="auth-error">تعذر تحميل دليل الحسابات.</p> : <div className="admin-table-wrap"><table className="admin-table"><thead><tr><th>كود الحساب</th><th>اسم الحساب</th><th>النوع</th><th>طبيعة الرصيد</th><th>الحالة</th></tr></thead><tbody>{(accounts??[]).map((a:any)=><tr key={a.id}><td dir="ltr">{a.account_code}</td><td>{a.account_name}<small className="admin-cell-sub">{a.account_name_en}</small></td><td>{types[a.account_type]??a.account_type}</td><td>{a.normal_balance==="debit"?"مدين":"دائن"}</td><td>{a.is_active?"نشط":"موقوف"}</td></tr>)}</tbody></table></div>}
    </section>
    <section className="admin-panel project-list-panel"><div className="admin-panel-heading"><h2>قيد يومية يدوي</h2><p>لن يتم ترحيل القيد إلا إذا كان إجمالي المدين مساويًا لإجمالي الدائن.</p></div>
      <ErpJournalForm accounts={accountOptions} action={createErpManualJournal}/>
    </section>
    <section className="admin-panel project-list-panel"><div className="admin-panel-heading"><h2>دفتر اليومية</h2><p>القيود المتولدة تلقائيًا من ترحيل المستندات والقيود اليدوية.</p></div>
      {journalsError ? <p className="auth-error">تعذر تحميل دفتر اليومية.</p> : !journals?.length ? <div className="admin-empty"><strong>لا توجد قيود بعد</strong><span>سيظهر القيد هنا تلقائيًا بعد ترحيل أول فاتورة أو قيد يدوي.</span></div> : <div className="admin-table-wrap"><table className="admin-table"><thead><tr><th>رقم القيد</th><th>التاريخ</th><th>البيان</th><th>مدين</th><th>دائن</th><th>الحالة</th></tr></thead><tbody>{journals.map((j:any)=><tr key={j.id}><td dir="ltr">{j.journal_code}</td><td>{j.entry_date}</td><td>{j.description}</td><td>{money(j.total_debit)}</td><td>{money(j.total_credit)}</td><td><span className="admin-status active">{j.status==="posted"?"مرحّل":j.status}</span></td></tr>)}</tbody></table></div>}
    </section>
    <p className="admin-note">الترحيل المحاسبي الحالي آلي لفواتير البيع والشراء. سندات القبض والصرف، التسويات البنكية، الإقفال والفترات المالية ضمن مراحل الاستكمال التالية.</p>
  </main>;
}
