"use client";

import { useMemo, useState } from "react";

type Option = { id: string; label: string; price: number };
type Item = { product_id: string; quantity: string; price: string };

export function ErpDocumentForm({
  mode, parties, warehouses, products, action
}: {
  mode: "sale" | "purchase";
  parties: { id: string; label: string }[];
  warehouses: { id: string; label: string }[];
  products: Option[];
  action: (formData: FormData) => void | Promise<void>;
}) {
  const [items, setItems] = useState<Item[]>([{ product_id: "", quantity: "1", price: "" }]);
  const [party, setParty] = useState("");
  const [warehouse, setWarehouse] = useState("");
  const isSale = mode === "sale";
  const total = useMemo(() => items.reduce((sum, item) => sum + (Number(item.quantity) || 0) * (Number(item.price) || 0), 0), [items]);
  function update(index: number, key: keyof Item, value: string) {
    setItems(current => current.map((item, i) => i === index ? { ...item, [key]: value, ...(key === "product_id" ? { price: String(products.find(p => p.id === value)?.price ?? 0) } : {}) } : item));
  }
  return (
    <form action={action} className="project-create-form erp-document-form">
      <div className="erp-form-grid">
        <label>{isSale ? "العميل" : "المورد"}
          <select name={isSale ? "customer_id" : "supplier_id"} value={party} onChange={e => setParty(e.target.value)} required>
            <option value="">اختر {isSale ? "العميل" : "المورد"}</option>
            {parties.map(p => <option key={p.id} value={p.id}>{p.label}</option>)}
          </select>
        </label>
        <label>المخزن
          <select name="warehouse_id" value={warehouse} onChange={e => setWarehouse(e.target.value)} required>
            <option value="">اختر المخزن</option>
            {warehouses.map(w => <option key={w.id} value={w.id}>{w.label}</option>)}
          </select>
        </label>
        <label>تاريخ المستند<input type="date" name="document_date" defaultValue={new Date().toISOString().slice(0,10)} required /></label>
        <label>تاريخ الاستحقاق<input type="date" name="due_date" /></label>
        {!isSale && <label>رقم فاتورة المورد<input name="supplier_invoice_number" maxLength={80} /></label>}
      </div>
      <div className="erp-lines-heading"><strong>بنود المستند</strong><button type="button" className="button-secondary" onClick={() => setItems(current => [...current, { product_id: "", quantity: "1", price: "" }])}>+ إضافة صنف</button></div>
      <div className="erp-line-list">
        {items.map((item, index) => (
          <div className="erp-line-row" key={index}>
            <label>الصنف
              <select value={item.product_id} onChange={e => update(index, "product_id", e.target.value)} required>
                <option value="">اختر الصنف</option>
                {products.map(p => <option key={p.id} value={p.id}>{p.label}</option>)}
              </select>
            </label>
            <label>الكمية<input type="number" min="0.001" step="0.001" value={item.quantity} onChange={e => update(index, "quantity", e.target.value)} required /></label>
            <label>{isSale ? "سعر البيع" : "سعر الشراء"}<input type="number" min="0" step="0.01" value={item.price} onChange={e => update(index, "price", e.target.value)} required /></label>
            <button type="button" className="admin-text-button" disabled={items.length === 1} onClick={() => setItems(current => current.filter((_, i) => i !== index))}>حذف البند</button>
          </div>
        ))}
      </div>
      <label>ملاحظات<textarea name="notes" rows={2} /></label>
      <input type="hidden" name="items_json" value={JSON.stringify(items.map(item => ({ product_id: item.product_id, quantity: Number(item.quantity), [isSale ? "unit_price" : "unit_cost"]: Number(item.price) })))} />
      <div className="erp-document-total"><span>الإجمالي قبل الضريبة التقديري</span><strong>{new Intl.NumberFormat("ar-EG",{style:"currency",currency:"EGP"}).format(total)}</strong><small>يتم حساب الضريبة تلقائيًا حسب إعداد الصنف عند الترحيل.</small></div>
      <button className="button-primary" type="submit">{isSale ? "ترحيل فاتورة البيع" : "ترحيل فاتورة الشراء"}</button>
    </form>
  );
}
