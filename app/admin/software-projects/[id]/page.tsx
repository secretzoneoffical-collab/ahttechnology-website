import Link from "next/link";
import { notFound } from "next/navigation";
import { requireAdmin } from "@/lib/auth/require-admin";
import { createSoftwareProjectTask, updateSoftwareProject, updateSoftwareProjectTask } from "../actions";

export const dynamic = "force-dynamic";

const statusLabels: Record<string, string> = {
  planned: "مخطط", in_progress: "قيد التطوير", on_hold: "متوقف",
  testing: "اختبار", ready: "جاهز", delivered: "تم التسليم", cancelled: "ملغي"
};

export default async function SoftwareProjectDetails({ params }: { params: Promise<{ id: string }> }) {
  const { id } = await params;
  const { supabase } = await requireAdmin();
  const [{ data: project, error }, { data: tasks }, { data: staff }] = await Promise.all([
    supabase.from("software_projects").select("*").eq("id", id).maybeSingle(),
    supabase.from("software_project_tasks").select("id,task_type,title,status,priority,assigned_to,due_date,estimated_hours,actual_hours").eq("project_id", id).order("created_at", { ascending: false }),
    supabase.from("profiles").select("id,full_name").eq("role", "staff").eq("status", "active").order("full_name")
  ]);
  if (error || !project) notFound();

  return (
    <main className="admin-content">
      <div className="admin-page-heading">
        <div><span className="eyebrow" dir="ltr">{project.project_code}</span><h1>{project.name}</h1><p>{project.project_kind === "aht_product" ? "منتج تابع لـ AHT" : "مشروع برمجي منفذ لعميل"} · {statusLabels[project.status] || project.status}</p></div>
        <Link className="button-secondary" href="/admin/software-projects">← كل المشاريع</Link>
      </div>

      <section className="admin-stats-grid">
        <article className="admin-stat-card"><span>نسبة الإنجاز</span><strong>{project.progress_percent}%</strong></article>
        <article className="admin-stat-card"><span>المهام</span><strong>{tasks?.length ?? 0}</strong></article>
        <article className="admin-stat-card"><span>المهام المكتملة</span><strong>{tasks?.filter((task) => task.status === "done").length ?? 0}</strong></article>
        <article className="admin-stat-card"><span>التكلفة الفعلية</span><strong>{Number(project.actual_cost || 0).toLocaleString("en-US")} EGP</strong></article>
      </section>

      <section className="admin-panel">
        <div className="admin-panel-heading"><h2>بيانات المشروع والتحكم في النشر</h2><p>تعديل بيانات المشروع ومراحله الظاهرة للزوار.</p></div>
        <form action={updateSoftwareProject} className="project-create-form">
          <input type="hidden" name="id" value={project.id} />
          <label>اسم المشروع<input name="name" required maxLength={160} defaultValue={project.name} /></label>
          <label>الرابط<input name="slug" maxLength={120} defaultValue={project.slug} /></label>
          <label>التصنيف<input name="category" required maxLength={60} defaultValue={project.category} /></label>
          <label>الملخص العام<input name="summary" required maxLength={500} defaultValue={project.summary} /></label>
          <label>الوصف العام<textarea name="description" rows={5} maxLength={8000} defaultValue={project.description || ""} /></label>
          <label>الحالة<select name="status" defaultValue={project.status}>{Object.entries(statusLabels).map(([value,label]) => <option key={value} value={value}>{label}</option>)}</select></label>
          <label>نسبة الإنجاز %<input name="progress_percent" type="number" min="0" max="100" required defaultValue={project.progress_percent} /></label>
          <div className="project-date-fields"><label>البداية<input name="start_date" type="date" defaultValue={project.start_date || ""} /></label><label>موعد التسليم<input name="target_date" type="date" defaultValue={project.target_date || ""} /></label></div>
          <label>التقنيات المستخدمة<input name="tech_stack" defaultValue={(project.tech_stack || []).join(", ")} /></label>
          <label>رابط صورة الغلاف<input name="cover_image_url" type="url" defaultValue={project.cover_image_url || ""} /></label>
          <div className="project-date-fields"><label>الميزانية<input name="budget" type="number" min="0" step="0.01" defaultValue={project.budget ?? ""} /></label><label>التكلفة الفعلية<input name="actual_cost" type="number" min="0" step="0.01" defaultValue={project.actual_cost ?? 0} /></label></div>
          <label className="project-checkbox"><input type="checkbox" name="is_published" defaultChecked={project.is_published} /> عرض المشروع على الموقع العام</label>
          <button className="button-primary" type="submit">حفظ التعديلات</button>
        </form>
        {project.is_published ? <p className="admin-note">صفحة العرض: <Link href={"/software-projects/" + project.slug} target="_blank">فتح المشروع على الموقع ↗</Link></p> : <p className="admin-note">المشروع غير منشور، وبياناته الداخلية غير متاحة للزوار.</p>}
      </section>

      <section className="admin-panel">
        <div className="admin-panel-heading"><h2>إضافة مهمة أو Bug</h2><p>قسّم التطوير لمهام قابلة للتكليف والمتابعة.</p></div>
        <form action={createSoftwareProjectTask} className="project-create-form">
          <input type="hidden" name="project_id" value={project.id} />
          <label>العنوان<input name="title" required maxLength={180} /></label>
          <label>النوع<select name="task_type"><option value="task">مهمة</option><option value="bug">Bug / مشكلة</option></select></label>
          <label>الأولوية<select name="priority"><option value="normal">عادية</option><option value="low">منخفضة</option><option value="high">عالية</option><option value="urgent">عاجلة</option></select></label>
          <label>المسؤول<select name="assigned_to" defaultValue=""><option value="">غير محدد</option>{staff?.map((person) => <option key={person.id} value={person.id}>{person.full_name || person.id}</option>)}</select></label>
          <label>موعد الاستحقاق<input name="due_date" type="date" /></label>
          <label>ساعات متوقعة<input name="estimated_hours" type="number" min="0" step="0.25" /></label>
          <label>الوصف<textarea name="description" rows={3} maxLength={3000} /></label>
          <button className="button-primary" type="submit">إضافة المهمة</button>
        </form>
      </section>

      <section className="admin-panel">
        <div className="admin-panel-heading"><h2>المهام والأعطال</h2><p>تحديث الحالة وتسجيل ساعات التنفيذ الفعلية.</p></div>
        {!tasks?.length ? <div className="admin-empty"><strong>لا توجد مهام بعد</strong><span>أضف أول مهمة أو Bug من النموذج السابق.</span></div> : <div className="admin-table-wrap"><table className="admin-table"><thead><tr><th>النوع</th><th>المهمة</th><th>الأولوية</th><th>المسؤول</th><th>الاستحقاق</th><th>الحالة والساعات</th><th>حفظ</th></tr></thead><tbody>
          {tasks.map((task) => <tr key={task.id}><td>{task.task_type === "bug" ? "Bug" : "مهمة"}</td><td>{task.title}</td><td>{task.priority}</td><td>{staff?.find((person) => person.id === task.assigned_to)?.full_name || "—"}</td><td>{task.due_date || "—"}</td><td><form action={updateSoftwareProjectTask} className="inline-edit-form"><input type="hidden" name="id" value={task.id} /><input type="hidden" name="project_id" value={project.id} /><select name="status" defaultValue={task.status}><option value="backlog">Backlog</option><option value="todo">To do</option><option value="in_progress">قيد التنفيذ</option><option value="blocked">متوقف</option><option value="in_review">مراجعة</option><option value="done">مكتمل</option><option value="cancelled">ملغي</option></select><input name="actual_hours" aria-label="الساعات الفعلية" type="number" min="0" step="0.25" defaultValue={task.actual_hours || 0} /></form></td><td><span className="admin-note">احفظ من زر التحديث داخل النموذج</span></td></tr>)}
        </tbody></table></div>}
      </section>
    </main>
  );
}
