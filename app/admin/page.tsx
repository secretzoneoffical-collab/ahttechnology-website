import Link from "next/link";
import { requireAdmin } from "@/lib/auth/require-admin";
import ErpFinancialChart from "@/components/erp-financial-chart";

export const dynamic = "force-dynamic";

export default async function AdminDashboardPage() {
  const { supabase, profile } = await requireAdmin();

  const { count: totalUsers, error: countError } = await supabase
    .from("profiles")
    .select("id", { count: "exact", head: true });

  const { count: activeUsers } = await supabase
    .from("profiles")
    .select("id", { count: "exact", head: true })
    .eq("status", "active");

  const { count: serviceRequests } = await supabase
    .from("service_requests")
    .select("id", { count: "exact", head: true });

  const { count: newRequests } = await supabase
    .from("service_requests")
    .select("id", { count: "exact", head: true })
    .eq("status", "new");

  const { count: staffUsers } = await supabase
    .from("profiles")
    .select("id", { count: "exact", head: true })
    .eq("role", "staff");

  const { count: customers } = await supabase
    .from("customers")
    .select("id", { count: "exact", head: true });

  const { count: totalProjects } = await supabase
    .from("projects")
    .select("id", { count: "exact", head: true });

  const { count: activeProjects } = await supabase
    .from("projects")
    .select("id", { count: "exact", head: true })
    .eq("status", "active");

  const { count: adminUsers } = await supabase
    .from("profiles")
    .select("id", { count: "exact", head: true })
    .eq("role", "admin");

  // Build one 12-month series from posted financial documents only.
  const now = new Date();
  const firstMonth = new Date(now.getFullYear(), now.getMonth() - 11, 1);
  const startDate = `${firstMonth.getFullYear()}-${String(firstMonth.getMonth() + 1).padStart(2, "0")}-01`;
  const monthKeys = Array.from({ length: 12 }, (_, index) => {
    const date = new Date(firstMonth.getFullYear(), firstMonth.getMonth() + index, 1);
    return {
      key: `${date.getFullYear()}-${String(date.getMonth() + 1).padStart(2, "0")}`,
      label: new Intl.DateTimeFormat("ar-EG", { month: "short" }).format(date),
    };
  });
  const financialMap = new Map(monthKeys.map((month) => [month.key, {
    month: month.key, label: month.label, sales: 0, purchases: 0, receipts: 0,
    payments: 0, otherRevenue: 0, otherExpenses: 0,
  }]));
  const [
    { data: salesRows },
    { data: purchaseRows },
    { data: cashRows },
    { data: journalRows },
    { data: accountRows },
  ] = await Promise.all([
    supabase.from("erp_sales_invoices").select("invoice_date,total").eq("status", "posted").gte("invoice_date", startDate),
    supabase.from("erp_purchase_bills").select("bill_date,total").eq("status", "posted").gte("bill_date", startDate),
    supabase.from("erp_cash_transactions").select("transaction_date,transaction_type,amount").gte("transaction_date", startDate),
    supabase.from("erp_journal_entries").select("id,entry_date,source_type").eq("status", "posted").gte("entry_date", startDate),
    supabase.from("erp_accounts").select("id,account_type"),
  ]);
  const addFinancial = (dateValue: string, key: "sales" | "purchases" | "receipts" | "payments" | "otherRevenue" | "otherExpenses", amount: number) => {
    const bucket = financialMap.get(dateValue.slice(0, 7));
    if (bucket) bucket[key] += Number(amount || 0);
  };
  (salesRows ?? []).forEach((row: any) => addFinancial(row.invoice_date, "sales", row.total));
  (purchaseRows ?? []).forEach((row: any) => addFinancial(row.bill_date, "purchases", row.total));
  (cashRows ?? []).forEach((row: any) => addFinancial(row.transaction_date, row.transaction_type === "receipt" ? "receipts" : "payments", row.amount));

  const automaticSources = new Set(["sales_invoice", "purchase_bill", "cash_transaction"]);
  const manualJournalIds = (journalRows ?? []).filter((row: any) => !automaticSources.has(row.source_type ?? "")).map((row: any) => row.id);
  if (manualJournalIds.length) {
    const [{ data: journalLines }] = await Promise.all([
      supabase.from("erp_journal_lines").select("journal_entry_id,debit,credit,account_id").in("journal_entry_id", manualJournalIds),
    ]);
    const accountTypes = new Map((accountRows ?? []).map((account: any) => [account.id, account.account_type]));
    const journalDates = new Map((journalRows ?? []).map((journal: any) => [journal.id, journal.entry_date]));
    (journalLines ?? []).forEach((line: any) => {
      const date = journalDates.get(line.journal_entry_id);
      const accountType = accountTypes.get(line.account_id);
      if (!date) return;
      if (accountType === "revenue") addFinancial(date, "otherRevenue", Math.max(0, Number(line.credit || 0) - Number(line.debit || 0)));
      if (accountType === "expense") addFinancial(date, "otherExpenses", Math.max(0, Number(line.debit || 0) - Number(line.credit || 0)));
    });
  }
  const financialChartData = Array.from(financialMap.values());

  return (
    <main className="admin-content">
      <div className="admin-page-heading">
        <div>
          <span className="eyebrow">ADMINISTRATION</span>
          <h1>لوحة التحكم</h1>
          <p>مرحبًا {profile.full_name || "بك"}، دي نظرة عامة على بوابة AHT.</p>
        </div>
        <Link className="button-primary" href="/admin/users">إدارة المستخدمين</Link>
      </div>

      <section className="admin-welcome">
        <div>
          <span className="admin-welcome-label">مساحة العمل اليومية</span>
          <h2>كل عملياتك في مكان واحد</h2>
          <p>تابع العملاء والمشروعات والحركة المالية والمخزون من لوحة موحدة.</p>
        </div>
        <div className="admin-welcome-actions">
          <Link href="/admin/sales">فتح المبيعات <span aria-hidden="true">←</span></Link>
          <Link href="/admin/accounting">مراجعة الحسابات <span aria-hidden="true">←</span></Link>
          <Link href="/admin/inventory">متابعة المخزون <span aria-hidden="true">←</span></Link>
        </div>
      </section>

      <ErpFinancialChart data={financialChartData} />

      <section className="admin-stats" aria-label="إحصائيات النظام">
        <article className="admin-stat"><span>إجمالي الحسابات</span><strong>{countError ? "—" : totalUsers ?? 0}</strong></article>
        <article className="admin-stat"><span>الحسابات النشطة</span><strong>{activeUsers ?? 0}</strong></article>
        <article className="admin-stat"><span>حسابات الإدارة</span><strong>{adminUsers ?? 0}</strong></article>
        <article className="admin-stat"><span>طلبات الخدمات</span><strong>{serviceRequests ?? 0}</strong><small>{newRequests ?? 0} طلب جديد</small></article>
        <article className="admin-stat"><span>سجل العملاء</span><strong>{customers ?? 0}</strong></article>
        <article className="admin-stat"><span>فريق العمل</span><strong>{staffUsers ?? 0}</strong></article>
        <article className="admin-stat"><span>إجمالي المشاريع</span><strong>{totalProjects ?? 0}</strong></article>
        <article className="admin-stat"><span>مشاريع قيد التنفيذ</span><strong>{activeProjects ?? 0}</strong></article>
      </section>

      <section className="admin-panel">
        <div className="admin-panel-heading">
          <div><h2>إدارة النظام</h2><p>الأقسام المتاحة حاليًا في لوحة الإدارة.</p></div>
        </div>
        <div className="admin-shortcuts">
          <Link href="/admin/users"><strong>المستخدمون والصلاحيات</strong><span>تعيين دور الموظف وإيقاف الحسابات أو تفعيلها.</span></Link>
          <Link href="/admin/team"><strong>فريق العمل</strong><span>عرض حسابات الموظفين النشطة والموقوفة.</span></Link>
          <Link href="/admin/requests"><strong>طلبات الخدمات</strong><span>عرض الطلبات الواردة ومعلومات التواصل وتفاصيل الاحتياج.</span></Link>
          <Link href="/admin/customers"><strong>إدارة العملاء</strong><span>ملفات العملاء وتصنيفهم وملاحظاتهم وسجل طلباتهم.</span></Link>
          <Link href="/admin/projects"><strong>إدارة المشاريع</strong><span>إنشاء المشاريع ومتابعة المراحل والمهام والتحديثات.</span></Link>
          <Link href="/admin/accounting"><strong>الحسابات</strong><span>دليل الحسابات ودفتر اليومية والقيود.</span></Link>
          <Link href="/admin/sales"><strong>المبيعات</strong><span>عروض الأسعار وفواتير البيع والترحيل.</span></Link>
          <Link href="/admin/purchases"><strong>المشتريات</strong><span>الموردون وأوامر الشراء وفواتير الموردين.</span></Link>
          <Link href="/admin/inventory"><strong>المخازن والأصناف</strong><span>الأصناف والمخازن وأرصدة المخزون.</span></Link>
          <div><strong>إعدادات الموقع</strong><span>قيد التطوير — إعدادات المحتوى واللغات.</span></div>
        </div>
      </section>
    </main>
  );
}
