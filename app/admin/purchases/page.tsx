import { ErpDocumentImportTools } from "@/components/admin/erp-document-import-tools";
import { ErpDocumentExports } from "@/components/admin/erp-document-exports";
import { ErpExcelTools } from "@/components/admin/erp-excel-tools";
import { requireAdmin } from "@/lib/auth/require-admin";
import { ErpDocumentForm } from "@/components/erp-document-form";
import { convertErpPurchaseOrderToBill, createErpPurchaseOrder, createErpSupplier, postErpPurchaseBill } from "../erp-actions";

export const dynamic = "force-dynamic";
const money=(v:number)=>new Intl.NumberFormat("ar-EG",{style:"currency",currency:"EGP"}).format(v||0);

export default async function PurchasesPage({searchParams}:{searchParams:Promise<{created?:string;order?:string}>}) {
  const params=await searchParams;
  const {supabase}=await requireAdmin(); const db=supabase as any;
  const [{data:suppliers},{data:warehouses},{data:products},{data:bills,error},{data:orders},{data:projects}] = await Promise.all([
    db.from("erp_suppliers").select("id,supplier_name,supplier_code").eq("is_active",true).order("supplier_name"),
    db.from("erp_warehouses").select("id,warehouse_name").eq("is_active",true).order("warehouse_name"),
    db.from("erp_products").select("id,product_code,product_name,cost_price").eq("is_active",true).eq("product_type","goods").order("product_name"),
    db.from("erp_purchase_bills").select("id,bill_code,supplier_invoice_number,bill_date,status,subtotal,tax_total,total,erp_suppliers(supplier_name),projects(project_code,name)").order("created_at",{ascending:false}).limit(100),
    db.from("erp_purchase_orders").select("id,order_code,order_date,expected_date,status,total,erp_suppliers(supplier_name)").order("created_at",{ascending:false}).limit(100),
    db.from("projects").select("id,project_code,name").order("created_at",{ascending:false}).limit(500)
  ]);
  const partyOptions=(suppliers??[]).map((s:any)=>({id:s.id,label:s.supplier_code+" — "+s.supplier_name}));
  const productOptions=(products??[]).map((p:any)=>({id:p.id,label:p.product_code+" — "+p.product_name,price:Number(p.cost_price)}));
  const warehouseOptions=(warehouses??[]).map((w:any)=>({id:w.id,label:w.warehouse_name}));
  const projectOptions=(projects??[]).map((p:any)=>({id:p.id,label:p.project_code+" — "+p.name}));
  return <main className="admin-content" dir="rtl">
    <ErpExcelTools entity="suppliers" title="الموردون" />

    <ErpDocumentExports area="purchases" />
    <ErpDocumentImportTools type="purchase-orders" title="أوامر الشراء" />
    <div className="admin-page-heading"><div><span className="eyebrow">PURCHASING MANAGEMENT</span><h1>المشتريات</h1><p>إدارة الموردين وأوامر الشراء وفواتير الموردين واستلام الأصناف.</p></div><span className="admin-count">{bills?.length??0} فاتورة شراء</span></div>
    {params.created&&<p className="auth-success">تم ترحيل فاتورة الشراء بنجاح: {params.created}</p>}
    {params.order&&<p className="auth-success">تم إنشاء أمر الشراء: {params.order}</p>}
    <section className="admin-panel"><div className="admin-panel-heading"><h2>إضافة مورد</h2><p>يتم توليد كود المورد تلقائيًا.</p></div>
      <form action={createErpSupplier} className="project-create-form erp-form-grid">
        <label>اسم المورد<input name="supplier_name" required minLength={2}/></label><label>اسم الشركة<input name="company_name"/></label>
        <label>رقم التسجيل الضريبي<input name="tax_number"/></label><label>رقم الهاتف<input name="phone"/></label><label>البريد الإلكتروني<input name="email" type="email"/></label><label>العنوان<input name="address"/></label>
        <button className="button-primary" type="submit">حفظ المورد</button>
      </form>
    </section>
    <section className="admin-panel project-list-panel"><div className="admin-panel-heading"><h2>أمر شراء جديد</h2><p>تسجيل الأصناف والكميات والتكلفة المتوقعة قبل الاستلام.</p></div>
      {!partyOptions.length||!warehouseOptions.length||!productOptions.length?<p className="auth-error">أضف موردًا ومخزنًا وصنفًا قبل إنشاء أمر الشراء.</p>:<ErpDocumentForm mode="order" parties={partyOptions} warehouses={warehouseOptions} products={productOptions} action={createErpPurchaseOrder}/>}
      <div className="admin-table-wrap"><table className="admin-table"><thead><tr><th>رقم الأمر</th><th>المورد</th><th>تاريخ الأمر</th><th>التوريد المتوقع</th><th>الإجمالي</th><th>الحالة</th><th>إجراء</th></tr></thead><tbody>{(orders??[]).map((o:any)=><tr key={o.id}><td dir="ltr">{o.order_code}</td><td>{o.erp_suppliers?.supplier_name||"—"}</td><td>{o.order_date}</td><td>{o.expected_date||"—"}</td><td>{money(o.total)}</td><td>{o.status}</td><td>{!["received","cancelled"].includes(o.status)?<form action={convertErpPurchaseOrderToBill} className="erp-inline-action"><input type="hidden" name="order_id" value={o.id}/><select name="project_id" defaultValue=""><option value="">بدون مشروع</option>{projectOptions.map((x:any)=><option key={x.id} value={x.id}>{x.label}</option>)}</select><input name="supplier_invoice_number" placeholder="رقم فاتورة المورد"/><input type="date" name="bill_date" defaultValue={new Date().toISOString().slice(0,10)}/><button className="button-secondary" type="submit">استلام وتحويل لفاتورة</button></form>:"—"}</td></tr>)}</tbody></table></div>
    </section>
    <section className="admin-panel project-list-panel"><div className="admin-panel-heading"><h2>فاتورة شراء / استلام مخزني</h2><p>ترحيل الفاتورة يضيف الكميات للمخزن ويحدث حساب المخزون والمورد وضريبة المدخلات.</p></div>
      {!partyOptions.length||!warehouseOptions.length||!productOptions.length?<p className="auth-error">أضف موردًا ومخزنًا وصنفًا قبل تسجيل فاتورة الشراء.</p>:<ErpDocumentForm mode="purchase" parties={partyOptions} warehouses={warehouseOptions} products={productOptions} projects={projectOptions} action={postErpPurchaseBill}/>}
    </section>
    <section className="admin-panel project-list-panel"><div className="admin-panel-heading"><h2>فواتير المشتريات</h2><p>آخر 100 فاتورة شراء.</p></div>
      {error?<p className="auth-error">تعذر تحميل فواتير الشراء.</p>:!bills?.length?<div className="admin-empty"><strong>لا توجد فواتير مشتريات</strong><span>سجل أول فاتورة شراء من النموذج السابق.</span></div>:<div className="admin-table-wrap"><table className="admin-table"><thead><tr><th>رقم المستند</th><th>المورد</th><th>رقم فاتورة المورد</th><th>التاريخ</th><th>قبل الضريبة</th><th>الضريبة</th><th>الإجمالي</th><th>المشروع</th></tr></thead><tbody>{bills.map((b:any)=><tr key={b.id}><td dir="ltr">{b.bill_code}</td><td>{b.erp_suppliers?.supplier_name||"—"}</td><td>{b.supplier_invoice_number||"—"}</td><td>{b.bill_date}</td><td>{money(b.subtotal)}</td><td>{money(b.tax_total)}</td><td><strong>{money(b.total)}</strong></td><td>{b.projects?.project_code?b.projects.project_code+" — "+b.projects.name:"بدون مشروع"}</td></tr>)}</tbody></table></div>}
    </section>
  </main>;
}
