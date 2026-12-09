import { ErpDocumentImportTools } from "@/components/admin/erp-document-import-tools";
import { ErpDocumentExports } from "@/components/admin/erp-document-exports";
import { requireAdmin } from "@/lib/auth/require-admin";
import { ErpDocumentForm } from "@/components/erp-document-form";
import { convertErpSalesQuoteToInvoice, createErpSalesQuote, postErpSalesInvoice } from "../erp-actions";

export const dynamic = "force-dynamic";
const money=(v:number)=>new Intl.NumberFormat("ar-EG",{style:"currency",currency:"EGP"}).format(v||0);

export default async function SalesPage({searchParams}:{searchParams:Promise<{created?:string;quote?:string}>}) {
  const params=await searchParams;
  const {supabase}=await requireAdmin(); const db=supabase as any;
  const [{data:customers},{data:warehouses},{data:products},{data:invoices,error},{data:quotes},{data:projects}] = await Promise.all([
    db.from("customers").select("id,full_name,company_name").order("full_name"),
    db.from("erp_warehouses").select("id,warehouse_name").eq("is_active",true).order("warehouse_name"),
    db.from("erp_products").select("id,product_code,product_name,sale_price").eq("is_active",true).order("product_name"),
    db.from("erp_sales_invoices").select("id,invoice_code,invoice_date,status,subtotal,tax_total,total,customers(full_name,company_name),projects(project_code,name)").order("created_at",{ascending:false}).limit(100),
    db.from("erp_sales_quotes").select("id,customer_id,quote_code,quote_date,valid_until,status,total,customers(full_name,company_name)").order("created_at",{ascending:false}).limit(100),
    db.from("projects").select("id,project_code,name,customer_id").order("created_at",{ascending:false}).limit(500)
  ]);
  const partyOptions=(customers??[]).map((c:any)=>({id:c.id,label:c.company_name?c.company_name+" — "+c.full_name:c.full_name}));
  const productOptions=(products??[]).map((p:any)=>({id:p.id,label:p.product_code+" — "+p.product_name,price:Number(p.sale_price)}));
  const warehouseOptions=(warehouses??[]).map((w:any)=>({id:w.id,label:w.warehouse_name}));
  const projectOptions=(projects??[]).map((p:any)=>({id:p.id,label:p.project_code+" — "+p.name,customer_id:p.customer_id}));
  return <main className="admin-content" dir="rtl">
    <ErpDocumentExports area="sales" />
    <ErpDocumentImportTools type="sales-quotes" title="عروض الأسعار" />
    <div className="admin-page-heading"><div><span className="eyebrow">SALES MANAGEMENT</span><h1>المبيعات</h1><p>عروض الأسعار وفواتير البيع وترحيل الإيراد والضريبة وتكلفة البضاعة وحركة الصرف من المخزن.</p></div><span className="admin-count">{invoices?.length??0} فاتورة</span></div>
    {params.created&&<p className="auth-success">تم ترحيل فاتورة البيع بنجاح: {params.created}</p>}
    {params.quote&&<p className="auth-success">تم حفظ عرض السعر: {params.quote}</p>}
    <section className="admin-panel"><div className="admin-panel-heading"><h2>إنشاء عرض سعر</h2><p>حفظ عرض متعدد الأصناف مع الضريبة دون التأثير على المخزون أو الحسابات.</p></div>
      {!partyOptions.length||!productOptions.length?<p className="auth-error">أضف عميلًا وصنفًا قبل إنشاء عرض السعر.</p>:<ErpDocumentForm mode="quote" parties={partyOptions} warehouses={[]} products={productOptions} action={createErpSalesQuote}/>}
    </section>
    <section className="admin-panel project-list-panel"><div className="admin-panel-heading"><h2>عروض الأسعار</h2></div>
      {!quotes?.length?<div className="admin-empty"><strong>لا توجد عروض أسعار</strong><span>العروض الجديدة ستظهر هنا.</span></div>:<div className="admin-table-wrap"><table className="admin-table"><thead><tr><th>رقم العرض</th><th>العميل</th><th>التاريخ</th><th>صالح حتى</th><th>الإجمالي</th><th>الحالة</th><th>إجراء</th></tr></thead><tbody>{quotes.map((q:any)=><tr key={q.id}><td dir="ltr">{q.quote_code}</td><td>{q.customers?.company_name||q.customers?.full_name||"—"}</td><td>{q.quote_date}</td><td>{q.valid_until||"—"}</td><td>{money(q.total)}</td><td>{q.status}</td><td>{!["converted","rejected","expired"].includes(q.status)&&warehouseOptions.length>0?<form action={convertErpSalesQuoteToInvoice} className="erp-inline-action"><input type="hidden" name="quote_id" value={q.id}/><select name="project_id" defaultValue=""><option value="">بدون مشروع</option>{projectOptions.filter((p:any)=> (projects??[]).some((x:any)=>x.id===p.id&&x.customer_id===q.customer_id)).map((p:any)=><option key={p.id} value={p.id}>{p.label}</option>)}</select><select name="warehouse_id" required defaultValue=""><option value="" disabled>اختر مخزن الصرف</option>{warehouseOptions.map((w:any)=><option key={w.id} value={w.id}>{w.label}</option>)}</select><button className="button-secondary" type="submit">تحويل لفاتورة</button></form>:"—"}</td></tr>)}</tbody></table></div>}
    </section>
    <section className="admin-panel project-list-panel"><div className="admin-panel-heading"><h2>إنشاء فاتورة بيع وترحيلها</h2><p>الترحيل يحدث المخزون والحسابات في عملية واحدة. لا يسمح ببيع كمية أكبر من الرصيد المتاح.</p></div>
      {!partyOptions.length||!warehouseOptions.length||!productOptions.length?<p className="auth-error">لازم تضيف عميلًا ومخزنًا وصنفًا واحدًا على الأقل قبل إصدار الفاتورة.</p>:<ErpDocumentForm mode="sale" parties={partyOptions} warehouses={warehouseOptions} products={productOptions} projects={projectOptions} action={postErpSalesInvoice}/>}
    </section>
    <section className="admin-panel project-list-panel"><div className="admin-panel-heading"><h2>فواتير المبيعات</h2><p>آخر 100 فاتورة مسجلة.</p></div>
      {error?<p className="auth-error">تعذر تحميل الفواتير.</p>:!invoices?.length?<div className="admin-empty"><strong>لا توجد فواتير مبيعات</strong><span>أنشئ أول فاتورة من النموذج السابق.</span></div>:<div className="admin-table-wrap"><table className="admin-table"><thead><tr><th>رقم الفاتورة</th><th>العميل</th><th>التاريخ</th><th>قبل الضريبة</th><th>الضريبة</th><th>الإجمالي</th><th>المشروع</th><th>الحالة</th></tr></thead><tbody>{invoices.map((i:any)=><tr key={i.id}><td dir="ltr">{i.invoice_code}</td><td>{i.customers?.company_name||i.customers?.full_name||"—"}</td><td>{i.invoice_date}</td><td>{money(i.subtotal)}</td><td>{money(i.tax_total)}</td><td><strong>{money(i.total)}</strong></td><td>{i.projects?.project_code?i.projects.project_code+" — "+i.projects.name:"بدون مشروع"}</td><td><span className={i.status==="posted"?"admin-status active":"admin-role"}>{i.status==="posted"?"مرحّلة":i.status}</span></td></tr>)}</tbody></table></div>}
    </section>
  </main>;
}
