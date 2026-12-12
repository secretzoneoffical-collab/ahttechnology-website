import Link from "next/link";
import { requireAdmin } from "@/lib/auth/require-admin";
import { createSoftwareProject } from "./actions";

export const dynamic = "force-dynamic";

const statusLabels: Record<string, string> = {
  planned: "مخطط", in_progress: "قيد التطوير", on_hold: "متوقف",
  testing: "اختبار", ready: "جاهز", delivered: "تم التسليم", cancelled: "ملغي"
};

export default async function SoftwareProjectsPage() {
  const { supabase } = await requireAdmin();
  const [{ data: projects, error }, { data: customers }] = await Promise.all([
    supabase.from("software_projects")
      .select("id,project_code,project_kind,name,category,status,progress_percent,target_date,is_published,customers(company_name,full_name)")
      .order("updated_at", { ascending: false }).limit(300),
    supabase.from("customers").select("id,company_name,full_name").order("full_name").limit(500)
  ]);

  const total = projects?.length ?? 0;
  const active = projects?.filter((project) => ["planned","in_progress","testing"].includes(project.status)).length ?? 0;
  const published = projects?.filter((project) => project.is_published).length ?? 0;
  const delivered = projects?.filter((project) => project.status === "delivered").length ?? 0;

  return (
    <main className="admin-content">
      <div className="admin-page-heading">
        <div><span className="eyebrow">SOFTWARE PROJECTS</span><h1>المشاريع البرمجية</h1><p>متابعة منتجات AHT ومشاريع تطوير الأنظمة للعملاء من مكان واحد.</p></div>
        <Link className="button-secondary" href="/software-projects" target="_blank">عرض القسم العام ↗</Link>
      </div>

      <section className="admin-stats-grid">
        <article className="admin-stat-card"><span>إجمالي المشاريع</span><strong>{total}</strong></article>
        <article className="admin-stat-card"><span>قيد التنفيذ والاختبار</span><strong>{active}</strong></article>
        <article className="admin-stat-card"><span>معروضة على الموقع</span><strong>{published}</strong></article>
        <article className="admin-stat-card"><span>تم تسليمها</span><strong>{delivered}</strong></article>
      </section>

      <section className="admin-panel">
        <div className="admin-panel-heading"><h2>إضافة مشروع برمجي</h2><p>اختار هل المشروع منتج تابع لـ AHT أو مشروع منفذ لعميل.</p></div>
        <form action={createSoftwareProject} className="project-create-form">
          <label>نوع المشروع<select name="project_kind" required defaultValue="aht_product"><option value="aht_product">منتج AHT</option><option value="client_project">مشروع عميل</option></select></label>
          <label>اسم المشروع<input name="name" required maxLength={160} placeholder="مثال: AHT POS" /></label>
          <label>رابط المشروع (Slug)<input name="slug" maxLength={120} placeholder="aht-pos (اختياري)" /></label>
          <label>التصنيف<select name="category" required defaultValue="custom_software"><option value="erp">ERP</option><option value="pos">POS</option><option value="crm">CRM</option><option value="inventory">إدارة مخزون</option><option value="automation">Automation</option><option value="custom_software">Custom Software</option><option value="other">أخرى</option></select></label>
          <label>العميل<select name="customer_id" defaultValue=""><option value="">بدون عميل — منتج AHT</option>{customers?.map((customer) => <option key={customer.id} value={customer.id}>{customer.company_name || customer.full_name} — {customer.full_name}</option>)}</select></label>
          <label>ملخص المشروع<input name="summary" required maxLength={500} /></label>
          <label>وصف المشروع<textarea name="description" rows={4} maxLength={8000} /></label>
          <label>التقنيات المستخدمة (افصل بينها بفاصلة)<input name="tech_stack" placeholder="Next.js, Supabase, PostgreSQL" /></label>
          <div className="project-date-fields"><label>تاريخ البداية<input name="start_date" type="date" /></label><label>موعد التسليم المستهدف<input name="target_date" type="date" /></label></div>
          <label>الميزانية المتفق عليها<input name="budget" type="number" min="0" step="0.01" /></label>
          <label className="project-checkbox"><input type="checkbox" name="is_published" /> نشر المشروع على الموقع بعد الحفظ</label>
          <button className="button-primary" type="submit">إنشاء المشروع وبدء المتابعة</button>
        </form>
        <p className="admin-note">بيانات العميل والتكلفة والمهام تظل داخل ERP ولا تظهر في الموقع العام.</p>
      </section>

      <section className="admin-panel">
        <div className="admin-panel-heading"><h2>كل المشاريع البرمجية</h2><p>منتجات AHT ومشاريع العملاء.</p></div>
        {error ? <p className="auth-error">تعذر تحميل المشاريع. تأكد من تطبيق Migration الجديدة وإعداد الصلاحيات.</p> : !projects?.length ? <div className="admin-empty"><strong>لسه مفيش مشاريع برمجية مسجلة</strong><span>ابدأ بإضافة أول منتج أو مشروع عميل من النموذج بالأعلى.</span></div> : (
          <div className="admin-table-wrap"><table className="admin-table"><thead><tr><th>الكود</th><th>المشروع</th><th>النوع</th><th>العميل</th><th>الحالة</th><th>الإنجاز</th><th>الموقع</th><th>التسليم</th></tr></thead><tbody>
            {projects.map((project) => {
              const customer = Array.isArray(project.customers) ? project.customers[0] : project.customers;
              return <tr key={project.id}>
                <td dir="ltr">{project.project_code}</td>
                <td><Link href={"/admin/software-projects/" + project.id}>{project.name} ↗</Link></td>
                <td>{project.project_kind === "aht_product" ? "منتج AHT" : "مشروع عميل"}</td>
                <td>{customer?.company_name || customer?.full_name || "—"}</td>
                <td>{statusLabels[project.status] || project.status}</td>
                <td><div className="project-progress"><span>{project.progress_percent}%</span><i><b style={{ width: project.progress_percent + "%" }} /></i></div></td>
                <td>{project.is_published ? "منشور" : "مخفي"}</td>
                <td>{project.target_date || "—"}</td>
              </tr>;
            })}
          </tbody></table></div>
        )}
      </section>
    </main>
  );
}
