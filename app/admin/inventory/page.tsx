import { requireAdmin } from "@/lib/auth/require-admin";
import { createErpProduct, createErpWarehouse } from "../erp-actions";

export const dynamic = "force-dynamic";
export default async function InventoryPage() {
  const {supabase}=await requireAdmin(); const db=supabase as any;
  const [{data:products,error:productsError},{data:warehouses,error:warehousesError},{data:balances,error:balancesError}] = await Promise.all([
    db.from("erp_products").select("id,product_code,product_name,barcode,unit_name,sale_price,cost_price,tax_rate,is_taxable,reorder_level,is_active").order("product_name").limit(300),
    db.from("erp_warehouses").select("id,warehouse_code,warehouse_name,location,is_active").order("warehouse_name"),
    db.from("erp_stock_balances").select("*").order("product_name").limit(1000)
  ]);
  const lowStock=(balances??[]).filter((b:any)=>Number(b.quantity_on_hand)<=Number((products??[]).find((p:any)=>p.id===b.product_id)?.reorder_level??0));
  return <main className="admin-content" dir="rtl">
    <div className="admin-page-heading"><div><span className="eyebrow">INVENTORY MANAGEMENT</span><h1>المخازن والأصناف</h1><p>تعريف الأصناف والمخازن ومتابعة الأرصدة الناتجة عن حركات الشراء والبيع.</p></div><span className="admin-count">{products?.length??0} صنف · {warehouses?.length??0} مخزن</span></div>
    <section className="admin-panel"><div className="admin-panel-heading"><h2>إضافة صنف جديد</h2><p>كود الصنف يُنشأ تلقائيًا. ضريبة القيمة المضافة الافتراضية 14% مع إمكانية تعطيلها لكل صنف.</p></div>
      <form action={createErpProduct} className="project-create-form erp-form-grid">
        <label>اسم الصنف<input name="product_name" required minLength={2}/></label><label>التصنيف<input name="category_name" placeholder="مثال: أجهزة / مستلزمات"/></label>
        <label>الباركود<input name="barcode"/></label><label>وحدة القياس<input name="unit_name" defaultValue="قطعة"/></label>
        <label>سعر البيع<input type="number" name="sale_price" min="0" step="0.01" defaultValue="0" required/></label><label>تكلفة الشراء<input type="number" name="cost_price" min="0" step="0.01" defaultValue="0" required/></label>
        <label>نسبة الضريبة %<input type="number" name="tax_rate" min="0" max="100" step="0.01" defaultValue="14"/></label><label>حد إعادة الطلب<input type="number" name="reorder_level" min="0" step="0.001" defaultValue="0"/></label>
        <label className="project-check"><input type="checkbox" name="is_taxable" defaultChecked/> خاضع لضريبة القيمة المضافة</label>
        <button className="button-primary" type="submit">حفظ الصنف</button>
      </form>
    </section>
    <section className="admin-panel project-list-panel"><div className="admin-panel-heading"><h2>إضافة مخزن</h2><p>كود المخزن يُنشأ تلقائيًا.</p></div>
      <form action={createErpWarehouse} className="project-create-form erp-form-grid">
        <label>اسم المخزن<input name="warehouse_name" required minLength={2}/></label><label>الموقع<input name="location"/></label><label>مسؤول المخزن<input name="manager_name"/></label>
        <button className="button-primary" type="submit">حفظ المخزن</button>
      </form>
    </section>
    <section className="admin-stats">
      <article className="admin-stat"><span>عدد الأصناف</span><strong>{products?.length??0}</strong></article>
      <article className="admin-stat"><span>عدد المخازن</span><strong>{warehouses?.length??0}</strong></article>
      <article className="admin-stat"><span>أصناف عند حد إعادة الطلب</span><strong>{lowStock.length}</strong></article>
    </section>
    <section className="admin-panel"><div className="admin-panel-heading"><h2>أرصدة المخزون حسب المخزن</h2><p>الرصيد محسوب من دفتر حركات المخزون، ولا يتم تعديله يدويًا.</p></div>
      {balancesError?<p className="auth-error">تعذر تحميل أرصدة المخزون.</p>:!balances?.length?<div className="admin-empty"><strong>لا توجد أرصدة بعد</strong><span>سجّل فاتورة شراء لإضافة أول كمية للمخزون.</span></div>:<div className="admin-table-wrap"><table className="admin-table"><thead><tr><th>كود الصنف</th><th>الصنف</th><th>المخزن</th><th>الرصيد</th><th>الوحدة</th><th>التنبيه</th></tr></thead><tbody>{balances.map((b:any)=><tr key={b.product_id+"-"+b.warehouse_id}><td dir="ltr">{b.product_code}</td><td>{b.product_name}</td><td>{b.warehouse_name}</td><td><strong>{Number(b.quantity_on_hand).toLocaleString("ar-EG")}</strong></td><td>{b.unit_name}</td><td>{Number(b.quantity_on_hand)<=Number((products??[]).find((p:any)=>p.id===b.product_id)?.reorder_level??0)?<span className="admin-status pending">إعادة طلب</span>:<span className="admin-status active">متاح</span>}</td></tr>)}</tbody></table></div>}
    </section>
    <section className="admin-panel project-list-panel"><div className="admin-panel-heading"><h2>دليل الأصناف</h2></div>
      {productsError?<p className="auth-error">تعذر تحميل الأصناف.</p>:<div className="admin-table-wrap"><table className="admin-table"><thead><tr><th>الكود</th><th>اسم الصنف</th><th>الباركود</th><th>التكلفة</th><th>سعر البيع</th><th>الضريبة</th></tr></thead><tbody>{(products??[]).map((p:any)=><tr key={p.id}><td dir="ltr">{p.product_code}</td><td>{p.product_name}</td><td dir="ltr">{p.barcode||"—"}</td><td>{Number(p.cost_price).toFixed(2)}</td><td>{Number(p.sale_price).toFixed(2)}</td><td>{p.is_taxable?p.tax_rate+"%":"غير خاضع"}</td></tr>)}</tbody></table></div>}
    </section>
  </main>;
}
