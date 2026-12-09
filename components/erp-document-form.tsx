"use client";

import { useMemo, useState } from "react";

type Option = { id: string; label: string; price: number };
type Item = { product_id: string; quantity: string; price: string };
type Mode = "sale" | "purchase" | "quote" | "order";

export function ErpDocumentForm({
  mode, parties, warehouses, products, projects = [], action
}: {
  mode: Mode;
  parties: { id: string; label: string }[];
  warehouses: { id: string; label: string }[];
  products: Option[];
  projects?: { id: string; label: string; customer_id?: string }[];
  action: (formData: FormData) => void | Promise<void>;
}) {
  const [items, setItems] = useState<Item[]>([{ product_id: "", quantity: "1", price: "" }]);
  const [party, setParty] = useState("");
  const [warehouse, setWarehouse] = useState("");
  const isSale = mode === "sale" || mode === "quote";
  const isQuote = mode === "quote";
  const isOrder = mode === "order";
  const priceKey = isSale ? "unit_price" : "unit_cost";
  const total = useMemo(() => items.reduce((sum, item) => sum + (Number(item.quantity) || 0) * (Number(item.price) || 0), 0), [items]);
  function update(index: number, key: keyof Item, value: string) {
    setItems(current => current.map((item, i) => i === index ? { ...item, [key]: value, ...(key === "product_id" ? { price: String(products.find(p => p.id === value)?.price ?? 0) } : {}) } : item));
  }
  const partyName = isSale ? "العميل" : "المورد";
  const submitLabel = mode === "sale" ? "ترحيل فاتورة البيع" : mode === "purchase" ? "ترحيل فاتورة الشراء" : isQuote ? "حفظ عرض السعر" : "حفظ أمر الشراء";
  return (
    <form action={action} className="project-create-form erp-document-form">
      <div className="erp-form-grid">
        <label>{partyName}
          <select name={isSale ? "customer_id" : "supplier_id"} value={party} onChange={e => setParty(e.target.value)} required>
            <option value="">اختر {partyName}</option>
            {parties.map(p => <option key={p.id} value={p.id}>{p.label}</option>)}
          </select>
        </label>
        {!isQuote && <label>المخزن
          <select name="warehouse_id" value={warehouse} onChange={e => setWarehouse(e.target.value)} required>
            <option value="">اختر المخزن</option>
            {warehouses.map(w => <option key={w.id} value={w.id}>{w.label}</option>)}
          </select>
        </label>}
        <label>تاريخ المستند<input type="date" name="document_date" defaultValue={new Date().toISOString().slice(0,10)} required /></label>
        {(isQuote || isOrder) && <label>{isQuote ? "صالح حتى" : "تاريخ التوريد المتوقع"}<input type="date" name={isQuote ? "valid_until" : "expected_date"} /></label>}
        {(mode === "sale" || mode === "purchase") && <label>تاريخ الاستحقاق<input type="date" name="due_date" /></label>}
        {(mode === "sale" || mode === "purchase") && <label>المشروع (اختياري)
          <select name="project_id" defaultValue=""><option value="">بدون مشروع</option>{projects.filter(p => !isSale || p.customer_id === party).map(p => <option key={p.id} value={p.id}>{p.label}</option>)}</select>
        </label>}
        {mode === "purchase" && <label>رقم فاتورة المورد<input name="supplier_invoice_number" maxLength={80} /></label>}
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
            <label>{isSale ? "سعر البيع" : "تكلفة الوحدة"}<input type="number" min="0" step="0.01" value={item.price} onChange={e => update(index, "price", e.target.value)} required /></label>
            <button type="button" className="admin-text-button" disabled={items.length === 1} onClick={() => setItems(current => current.filter((_, i) => i !== index))}>حذف البند</button>
          </div>
        ))}
      </div>
      <label>ملاحظات<textarea name="notes" rows={2} /></label>
      <input type="hidden" name="items_json" value={JSON.stringify(items.map(item => ({ product_id: item.product_id, quantity: Number(item.quantity), [priceKey]: Number(item.price) })))} />
      <div className="erp-document-total"><span>الإجمالي قبل الضريبة التقديري</span><strong>{new Intl.NumberFormat("ar-EG",{style:"currency",currency:"EGP"}).format(total)}</strong><small>يتم حساب الضريبة تلقائيًا حسب إعداد الصنف عند الحفظ أو الترحيل.</small></div>
      <button className="button-primary" type="submit">{submitLabel}</button>
    </form>
  );
}

type JournalAccount = { id: string; label: string };
type JournalLine = { account_id: string; debit: string; credit: string; description: string };
export function ErpJournalForm({ accounts, action }: { accounts: JournalAccount[]; action: (formData: FormData) => void | Promise<void> }) {
  const [lines,setLines]=useState<JournalLine[]>([{account_id:"",debit:"",credit:"",description:""},{account_id:"",debit:"",credit:"",description:""}]);
  const debit=lines.reduce((s,l)=>s+(Number(l.debit)||0),0);
  const credit=lines.reduce((s,l)=>s+(Number(l.credit)||0),0);
  function update(i:number,key:keyof JournalLine,value:string){setLines(old=>old.map((l,n)=>n===i?{...l,[key]:value}:l));}
  return <form action={action} className="project-create-form">
    <div className="erp-form-grid"><label>تاريخ القيد<input type="date" name="entry_date" defaultValue={new Date().toISOString().slice(0,10)} required/></label><label>البيان<input name="description" minLength={3} required/></label></div>
    <div className="erp-lines-heading"><strong>أطراف القيد</strong><button type="button" className="button-secondary" onClick={()=>setLines(old=>[...old,{account_id:"",debit:"",credit:"",description:""}])}>+ إضافة سطر</button></div>
    {lines.map((line,i)=><div className="erp-journal-line" key={i}>
      <label>الحساب<select value={line.account_id} onChange={e=>update(i,"account_id",e.target.value)} required><option value="">اختر الحساب</option>{accounts.map(a=><option key={a.id} value={a.id}>{a.label}</option>)}</select></label>
      <label>مدين<input type="number" min="0" step="0.01" value={line.debit} onChange={e=>update(i,"debit",e.target.value)}/></label>
      <label>دائن<input type="number" min="0" step="0.01" value={line.credit} onChange={e=>update(i,"credit",e.target.value)}/></label>
      <label>البيان<input value={line.description} onChange={e=>update(i,"description",e.target.value)}/></label>
      <button type="button" className="admin-text-button" disabled={lines.length<=2} onClick={()=>setLines(old=>old.filter((_,n)=>n!==i))}>حذف السطر</button>
    </div>)}
    <input type="hidden" name="lines_json" value={JSON.stringify(lines.map(l=>({account_id:l.account_id,debit:Number(l.debit)||0,credit:Number(l.credit)||0,description:l.description})))}/>
    <div className="erp-document-total"><span>المدين: {debit.toFixed(2)} ج.م</span><strong>الدائن: {credit.toFixed(2)} ج.م</strong><small>{Math.abs(debit-credit)<0.005&&debit>0?"القيد متوازن":"القيد غير متوازن — راجع القيم قبل الترحيل."}</small></div>
    <button className="button-primary" type="submit" disabled={debit<=0||Math.abs(debit-credit)>=0.005}>ترحيل القيد</button>
  </form>;
}


export function ErpCashTransactionForm({
  customers,suppliers,cashAccounts,action
}:{
  customers:{id:string;label:string}[];
  suppliers:{id:string;label:string}[];
  cashAccounts:{id:string;label:string}[];
  action:(formData:FormData)=>void|Promise<void>;
}) {
  const [type,setType]=useState<"receipt"|"payment">("receipt");
  const parties=type==="receipt"?customers:suppliers;
  return <form action={action} className="project-create-form">
    <div className="erp-form-grid">
      <label>نوع السند<select name="transaction_type" value={type} onChange={e=>setType(e.target.value as "receipt"|"payment")}><option value="receipt">سند قبض من عميل</option><option value="payment">سند صرف لمورد</option></select></label>
      <label>{type==="receipt"?"العميل":"المورد"}<select name="party_id" required><option value="">اختر {type==="receipt"?"العميل":"المورد"}</option>{parties.map(p=><option key={p.id} value={p.id}>{p.label}</option>)}</select></label>
      <label>الصندوق / البنك<select name="cash_account_id" required><option value="">اختر الحساب</option>{cashAccounts.map(a=><option key={a.id} value={a.id}>{a.label}</option>)}</select></label>
      <label>تاريخ السند<input type="date" name="transaction_date" defaultValue={new Date().toISOString().slice(0,10)} required/></label>
      <label>المبلغ<input type="number" name="amount" min="0.01" step="0.01" required/></label>
    </div>
    <label>البيان<textarea name="notes" rows={2}/></label>
    <button className="button-primary" type="submit">ترحيل السند</button>
  </form>;
}

export function ErpStockTransferForm({
  warehouses,products,action
}:{
  warehouses:{id:string;label:string}[];
  products:{id:string;label:string}[];
  action:(formData:FormData)=>void|Promise<void>;
}) {
  const [source,setSource]=useState("");
  const [destination,setDestination]=useState("");
  const [items,setItems]=useState<{product_id:string;quantity:string}[]>([{product_id:"",quantity:"1"}]);
  function update(i:number,key:"product_id"|"quantity",value:string){setItems(old=>old.map((x,n)=>n===i?{...x,[key]:value}:x));}
  return <form action={action} className="project-create-form">
    <div className="erp-form-grid">
      <label>من مخزن<select name="source_warehouse_id" value={source} onChange={e=>setSource(e.target.value)} required><option value="">اختر المخزن المصدر</option>{warehouses.map(w=><option key={w.id} value={w.id}>{w.label}</option>)}</select></label>
      <label>إلى مخزن<select name="destination_warehouse_id" value={destination} onChange={e=>setDestination(e.target.value)} required><option value="">اختر المخزن المستلم</option>{warehouses.filter(w=>w.id!==source).map(w=><option key={w.id} value={w.id}>{w.label}</option>)}</select></label>
      <label>تاريخ التحويل<input type="date" name="transfer_date" defaultValue={new Date().toISOString().slice(0,10)} required/></label>
    </div>
    <div className="erp-lines-heading"><strong>الأصناف والكميات</strong><button type="button" className="button-secondary" onClick={()=>setItems(old=>[...old,{product_id:"",quantity:"1"}])}>+ إضافة صنف</button></div>
    {items.map((item,i)=><div className="erp-line-row" key={i}>
      <label>الصنف<select value={item.product_id} onChange={e=>update(i,"product_id",e.target.value)} required><option value="">اختر الصنف</option>{products.map(p=><option key={p.id} value={p.id}>{p.label}</option>)}</select></label>
      <label>الكمية<input type="number" min="0.001" step="0.001" value={item.quantity} onChange={e=>update(i,"quantity",e.target.value)} required/></label>
      <button type="button" className="admin-text-button" disabled={items.length===1} onClick={()=>setItems(old=>old.filter((_,n)=>n!==i))}>حذف</button>
    </div>)}
    <label>ملاحظات<textarea name="notes" rows={2}/></label>
    <input type="hidden" name="items_json" value={JSON.stringify(items.map(x=>({product_id:x.product_id,quantity:Number(x.quantity)})))}/>
    <button className="button-primary" type="submit" disabled={!source||!destination||source===destination}>تنفيذ التحويل</button>
  </form>;
}
