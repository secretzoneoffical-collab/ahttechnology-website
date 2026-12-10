import { ErpStockReportExport } from "@/components/admin/erp-report-exports";
import { ErpExcelTools } from "@/components/admin/erp-excel-tools";
import { requireAdmin } from "@/lib/auth/require-admin";
import { ErpStockTransferForm } from "@/components/erp-document-form";
import { createErpProduct, createErpWarehouse, createErpStockTransfer } from "../erp-actions";

export const dynamic = "force-dynamic";
export default async function InventoryPage({searchParams}:{searchParams:Promise<{transfer?:string}>}) {
  const params=await searchParams;
  const {supabase}=await requireAdmin(); const db=supabase as any;
  const [{data:products,error:productsError},{data:warehouses,error:warehousesError},{data:balances,error:balancesError},{data:transfers}] = await Promise.all([
    db.from("erp_products").select("id,product_code,product_name,barcode,unit_name,sale_price,cost_price,tax_rate,is_taxable,reorder_level,is_active").order("product_name").limit(300),
    db.from("erp_warehouses").select("id,warehouse_code,warehouse_name,location,is_active").order("warehouse_name"),
    db.from("erp_stock_balances").select("*").order("product_name").limit(1000),
    db.from("erp_stock_transfers").select("id,transfer_code,transfer_date,status,source:erp_warehouses!erp_stock_transfers_source_warehouse_id_fkey(warehouse_name),destination:erp_warehouses!erp_stock_transfers_destination_warehouse_id_fkey(warehouse_name)").order("created_at",{ascending:false}).limit(100)
  ]);
  const lowStock=(balances??[]).filter((b:any)=>Number(b.quantity_on_hand)<=Number((products??[]).find((p:any)=>p.id===b.product_id)?.reorder_level??0));
  const warehouseOptions=(warehouses??[]).filter((w:any)=>w.is_active).map((w:any)=>({id:w.id,label:w.warehouse_code+" — "+w.warehouse_name}));
  const productOptions=(products??[]).filter((p:any)=>p.is_active).map((p:any)=>({id:p.id,label:p.product_code+" — "+p.product_name}));
  return <main className="admin-content" dir="rtl">
    <ErpExcelTools entity="products" title="الأصناف" />
    <ErpExcelTools entity="warehouses" title="المخازن" />
    <ErpStockReportExport />


    <div className="admin-page-heading"><div><span className="eyebrow">INVENTORY MANAGEMENT</span><h1>المخازن والأصناف</h1><p>تعريف الأصناف والمخازن ومتابعة الأرصدة وحركات التحويل بين المخازن.</p></div><span className="admin-count">{products?.length??0} صنف · {warehouses?.length??0} مخزن</span></div>
    {params.transfer&&<p className="auth-success">تم تنفيذ التحويل المخزني: {params.transfer}</p>}
    <section className="admin-panel"><div className="admin-panel-heading"><h2>إضافة صنف جديد</h2><p>كود الصنف يُنشأ تلقائيًا. ضريبة القيمة المضافة الافتراضية 14% ويمكن تعطيلها لكل صنف.</p></div>
      <form action={createErpProduct} className="project-create-form erp-form-grid">
        <label>اسم الصنف<input name="product_name" required minLength={2}/></label><label>التصنيف<input name="category_name" placeholder="مثال: أجهزة / مستلزمات"/></label>
        <label>الباركود<input name="barcode"/></label><label>نوع الصنف<select name="product_type" defaultValue="goods"><option value="goods">منتج مخزني</option><option value="service">خدمة</option></select></label><label>وحدة القياس<input name="unit_name" defaultValue="قطعة"/></label>
        <label>سعر البيع<input type="number" name="sale_price" min="0" step="0.01" defaultValue="0" required/></label><label>تكلفة الشراء<input type="number" name="cost_price" min="0" step="0.01" defaultValue="0" required/></label>
        <label>نسبة الضريبة %<input type="number" name="tax_rate" min="0" max="100" step="0.01" defaultValue="14"/></label><label>حد إعادة الطلب<input type="number" name="reorder_level" min="0" step="0.001" defaultValue="0"/></label>
        <label className="project-check"><input type="checkbox" name="is_taxable" defaultChecked/> خاضع لضريبة القيمة المضافة</label>
        <button className="button-primary" type="submit">حفظ الصنف</button>
      </form>
    </section>
    <section className="admin-panel project-list-panel"><div className="admin-panel-heading"><h2>إضافة مخزن</h2><p>كود المخزن يُنشأ تلقائيًا.</p></div>
      <form action={createErpWarehouse} className="project-create-form erp-form-grid"><label>اسم المخزن<input name="warehouse_name" required minLength={2}/></label><label>الموقع<input name="location"/></label><label>مسؤول المخزن<input name="manager_name"/></label><button className="button-primary" type="submit">حفظ المخزن</button></form>
    </section>
    <section className="admin-stats">
      <article className="admin-stat"><span>عدد الأصناف</span><strong>{products?.length??0}</strong></article>
      <article className="admin-stat"><span>عدد المخازن</span><strong>{warehouses?.length??0}</strong></article>
      <article className="admin-stat"><span>أصناف عند حد إعادة الطلب</span><strong>{lowStock.length}</strong></article>
    </section>
    <section className="admin-panel"><div className="admin-panel-heading"><h2>تحويل بين المخازن</h2><p>التحويل يسجل صرفًا من المخزن المصدر وإضافة للمخزن المستلم، دون تغيير قيمة المخزون الإجمالية.</p></div>
      {!warehouseOptions.length||!productOptions.length?<p className="auth-error">أضف مخزنين على الأقل وصنفًا واحدًا قبل تنفيذ التحويل.</p>:warehouseOptions.length<2?<p className="auth-error">التحويل يحتاج إلى مخزنين نشطين على الأقل.</p>:<ErpStockTransferForm warehouses={warehouseOptions} products={productOptions} action={createErpStockTransfer}/>}
      <div className="admin-table-wrap"><table className="admin-table"><thead><tr><th>رقم التحويل</th><th>من</th><th>إلى</th><th>التاريخ</th><th>الحالة</th></tr></thead><tbody>{(transfers??[]).map((t:any)=><tr key={t.id}><td dir="ltr">{t.transfer_code}</td><td>{t.source?.warehouse_name||"—"}</td><td>{t.destination?.warehouse_name||"—"}</td><td>{t.transfer_date}</td><td>{t.status}</td></tr>)}</tbody></table></div>
    </section>
    <section className="admin-panel project-list-panel"><div className="admin-panel-heading"><h2>أرصدة المخزون حسب المخزن</h2><p>الرصيد محسوب من دفتر حركات المخزون ولا يتم تعديله يدويًا.</p></div>
      {balancesError?<p className="auth-error">تعذر تحميل أرصدة المخزون.</p>:!balances?.length?<div className="admin-empty"><strong>لا توجد أرصدة بعد</strong><span>سجّل فاتورة شراء لإضافة أول كمية للمخزون.</span></div>:<div className="admin-table-wrap"><table className="admin-table"><thead><tr><th>كود الصنف</th><th>الصنف</th><th>المخزن</th><th>الرصيد</th><th>الوحدة</th><th>التنبيه</th></tr></thead><tbody>{balances.map((b:any)=><tr key={b.product_id+"-"+b.warehouse_id}><td dir="ltr">{b.product_code}</td><td>{b.product_name}</td><td>{b.warehouse_name}</td><td><strong>{Number(b.quantity_on_hand).toLocaleString("ar-EG")}</strong></td><td>{b.unit_name}</td><td>{Number(b.quantity_on_hand)<=Number((products??[]).find((p:any)=>p.id===b.product_id)?.reorder_level??0)?<span className="admin-status pending">إعادة طلب</span>:<span className="admin-status active">متاح</span>}</td></tr>)}</tbody></table></div>}
    </section>
    <section className="admin-panel project-list-panel"><div className="admin-panel-heading"><h2>دليل الأصناف</h2></div>
      {productsError?<p className="auth-error">تعذر تحميل الأصناف.</p>:<div className="admin-table-wrap"><table className="admin-table"><thead><tr><th>الكود</th><th>اسم الصنف</th><th>النوع</th><th>الباركود</th><th>التكلفة</th><th>سعر البيع</th><th>الضريبة</th></tr></thead><tbody>{(products??[]).map((p:any)=><tr key={p.id}><td dir="ltr">{p.product_code}</td><td>{p.product_name}</td><td>{p.product_type==="service"?"خدمة":"منتج"}</td><td dir="ltr">{p.barcode||"—"}</td><td>{Number(p.cost_price).toFixed(2)}</td><td>{Number(p.sale_price).toFixed(2)}</td><td>{p.is_taxable?p.tax_rate+"%":"غير خاضع"}</td></tr>)}</tbody></table></div>}
    </section>
  </main>;
}
