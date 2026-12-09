import Link from "next/link";
import { requireAdmin } from "@/lib/auth/require-admin";
import { deleteCustomerRecord } from "../delete-actions";
import { AdminDeleteButton } from "@/components/admin-delete-button";
import { createCustomerManually } from "./actions";
import { CustomerExcelTools } from "@/components/admin/customer-excel-tools";

export const dynamic = "force-dynamic";

const statusLabels: Record<string, string> = {
  prospect: "عميل محتمل",
  active: "عميل نشط",
  inactive: "غير نشط"
};

export default async function AdminCustomersPage({ searchParams }: { searchParams: Promise<{ delete_error?: string; created?: string; create_error?: string }> }) {
  const params = await searchParams;
  const { supabase } = await requireAdmin();
  const { data: customers, error } = await supabase
    .from("customers")
    .select("id, customer_code, customer_type, full_name, company_name, email, phone, status, created_at")
    .order("created_at", { ascending: false })
    .limit(200);

  return (
    <main className="admin-content">
      <div className="admin-page-heading">
        <div>
          <span className="eyebrow">CUSTOMER RELATIONSHIP MANAGEMENT</span>
          <h1>إدارة العملاء</h1>
          <p>ملفات العملاء وسجل التواصل المرتبط بطلبات الخدمات.</p>
        </div>
        <div className="admin-customers-heading-actions">
          <span className="admin-count">{customers?.length ?? 0} عميل</span>
          <a className="button-primary" href="#add-customer">+ إضافة عميل</a>
        </div>
      </div>

      {params.created === "1" && <p className="auth-success" role="status">تم إضافة العميل بنجاح.</p>}
      {params.create_error === "duplicate" && <p className="auth-error" role="alert">يوجد عميل مسجل بالفعل بنفس البريد الإلكتروني. افتح ملف العميل الموجود بدل إنشاء سجل مكرر.</p>}
      {params.create_error === "invalid" && <p className="auth-error" role="alert">راجع البيانات: الاسم ورقم الهاتف مطلوبان، وتأكد من صحة البريد الإلكتروني والحقول الأخرى.</p>}
      {params.create_error === "failed" && <p className="auth-error" role="alert">تعذر إضافة العميل. لم يتم حفظ السجل؛ راجع البيانات وصلاحيات قاعدة البيانات.</p>}
      {params.delete_error === "related" && <p className="auth-error" role="alert">لا يمكن حذف العميل لأنه مرتبط بمشروع أو سجل آخر. احذف أو انقل السجلات المرتبطة أولًا، ثم حاول مرة أخرى.</p>}
      {params.delete_error === "failed" && <p className="auth-error" role="alert">تعذر حذف العميل بسبب خطأ في قاعدة البيانات. لم يتم تأكيد الحذف.</p>}

      <CustomerExcelTools />

      <section className="admin-panel admin-add-customer" id="add-customer">
        <div className="admin-panel-heading">
          <div><h2>إضافة عميل جديد</h2><p>أدخل بيانات العميل، وسيتم إنشاء كود AHT تلقائيًا.</p></div>
        </div>
        <form action={createCustomerManually} className="admin-add-customer-form">
          <label>نوع الحساب
            <select name="customer_type" defaultValue="individual">
              <option value="individual">فرد</option>
              <option value="company">شركة</option>
            </select>
          </label>
          <label>اسم العميل <span>*</span>
            <input name="full_name" required minLength={2} maxLength={160} placeholder="الاسم بالكامل" />
          </label>
          <label>اسم الشركة
            <input name="company_name" maxLength={200} placeholder="اسم الشركة (مطلوب عند اختيار شركة)" />
          </label>
          <label>رقم الهاتف <span>*</span>
            <input name="phone" required minLength={7} maxLength={30} inputMode="tel" dir="ltr" placeholder="01xxxxxxxxx" />
          </label>
          <label>هاتف بديل
            <input name="alternate_phone" maxLength={30} inputMode="tel" dir="ltr" />
          </label>
          <label>البريد الإلكتروني
            <input name="email" type="email" maxLength={255} dir="ltr" placeholder="name@example.com" />
          </label>
          <label>الرقم الضريبي
            <input name="tax_number" maxLength={100} dir="ltr" />
          </label>
          <label>العنوان
            <input name="address" maxLength={1000} />
          </label>
          <label className="admin-add-customer-wide">ملاحظات
            <textarea name="notes" rows={3} maxLength={5000} />
          </label>
          <div className="admin-add-customer-actions admin-add-customer-wide">
            <button className="button-primary" type="submit">حفظ العميل</button>
            <span>كود العميل والحالة الأولية «عميل محتمل» يتم تعيينهما تلقائيًا.</span>
          </div>
        </form>
      </section>

      <section className="admin-panel">
        {error ? (
          <p className="auth-error">تعذر تحميل سجل العملاء. راجع صلاحيات قاعدة البيانات.</p>
        ) : !customers?.length ? (
          <div className="admin-empty">
            <strong>سجل العملاء لسه فاضي</strong>
            <span>استخدم نموذج إضافة عميل جديد بالأعلى أو حوّل طلبًا واردًا إلى ملف عميل.</span>
            <Link className="button-primary" href="/admin/requests">فتح طلبات الخدمات</Link>
          </div>
        ) : (
          <div className="admin-table-wrap">
            <table className="admin-table">
              <thead><tr><th>العميل</th><th>نوع الحساب</th><th>بيانات التواصل</th><th>الحالة</th><th>تاريخ الإضافة</th><th>الملف</th><th>حذف</th></tr></thead>
              <tbody>
                {customers.map((customer) => (
                  <tr key={customer.id}>
                    <td>{customer.full_name}<small className="admin-cell-sub" dir="ltr">{customer.customer_code}</small><small className="admin-cell-sub">{customer.company_name || "—"}</small></td>
                    <td>{customer.customer_type === "company" ? "شركة" : "فرد"}</td>
                    <td><a href={customer.email ? `mailto:${customer.email}` : undefined}>{customer.email || "—"}</a><small className="admin-cell-sub" dir="ltr">{customer.phone}</small></td>
                    <td><span className={customer.status === "active" ? "admin-status active" : "admin-role"}>{statusLabels[customer.status] || customer.status}</span></td>
                    <td>{new Intl.DateTimeFormat("ar-EG", { dateStyle: "medium" }).format(new Date(customer.created_at))}</td>
                    <td><Link className="auth-link" href={`/admin/customers/${customer.id}`}>فتح الملف ←</Link></td>
                    <td><AdminDeleteButton action={deleteCustomerRecord} recordId={customer.id} label="حذف العميل" /></td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </section>
      <p className="admin-note">يتم إنشاء كود العميل تلقائيًا، مع منع تكرار العميل عند تطابق البريد الإلكتروني.</p>
    </main>
  );
}
