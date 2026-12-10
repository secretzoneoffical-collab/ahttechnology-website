"use client";

import { useState } from "react";

type PreviewRow = { rowNumber: number; data: Record<string, unknown>; errors: string[] };
export function CustomerExcelTools() {
  const [file, setFile] = useState<File | null>(null);
  const [rows, setRows] = useState<PreviewRow[]>([]);
  const [message, setMessage] = useState("");
  const [busy, setBusy] = useState(false);
  const valid = rows.filter(r => !r.errors.length).length;
  async function send(action: "preview" | "confirm") {
    if (!file) { setMessage("اختر ملف Excel أولًا."); return; }
    setBusy(true); setMessage("");
    try {
      const body = new FormData(); body.set("file", file); body.set("action", action);
      const response = await fetch("/api/admin/customers/excel/import", { method: "POST", body });
      const result = await response.json();
      if (!response.ok) throw new Error(result.error || "تعذر تنفيذ العملية.");
      if (action === "preview") { setRows(result.rows ?? []); setMessage(`المعاينة: ${result.validCount} سجل صالح و${result.errorCount} سجل به أخطاء.`); }
      else { setRows([]); setFile(null); setMessage(`تم استيراد ${result.imported} عميل بنجاح.`); window.location.reload(); }
    } catch (error) { setMessage(error instanceof Error ? error.message : "حدث خطأ."); }
    finally { setBusy(false); }
  }
  return <section className="admin-panel">
    <div className="admin-panel-heading"><h2>استيراد وتصدير Excel</h2><p>قالب مستقل للعملاء. كود العميل والحالة الأولية يتم إنشاؤهما تلقائيًا.</p></div>
    <div className="admin-customers-heading-actions" style={{display:"flex",gap:10,flexWrap:"wrap"}}>
      <a className="button-secondary" href="/api/admin/customers/excel/template">تحميل قالب Excel</a>
      <a className="button-secondary" href="/api/admin/customers/excel/export">تصدير Excel</a>
    </div>
    <div style={{display:"flex",gap:10,alignItems:"center",flexWrap:"wrap",marginTop:16}}>
      <input type="file" accept=".xlsx,application/vnd.openxmlformats-officedocument.spreadsheetml.sheet" onChange={e=>{setFile(e.target.files?.[0]??null);setRows([]);setMessage("");}} />
      <button className="button-primary" type="button" disabled={!file||busy} onClick={()=>send("preview")}>{busy?"جارٍ المعالجة…":"معاينة الاستيراد"}</button>
      {rows.length>0&&<button className="button-primary" type="button" disabled={busy||rows.some(r=>r.errors.length>0)} onClick={()=>send("confirm")}>تأكيد استيراد {valid} عميل</button>}
    </div>
    {message&&<p className="admin-note" role="status">{message}</p>}
    {rows.length>0&&<div className="admin-table-wrap" style={{marginTop:14}}><table className="admin-table"><thead><tr><th>صف Excel</th><th>اسم العميل</th><th>الهاتف</th><th>البريد الإلكتروني</th><th>التحقق</th></tr></thead><tbody>{rows.map(r=><tr key={r.rowNumber}><td>{r.rowNumber}</td><td>{String(r.data.full_name??"")}</td><td>{String(r.data.phone??"")}</td><td>{String(r.data.email??"—")}</td><td>{r.errors.length?<span className="auth-error">{r.errors.join(" ")}</span>:<span className="auth-success">صالح</span>}</td></tr>)}</tbody></table></div>}
    <p className="admin-note">القالب يقبل حتى 1000 عميل في الملف وبحجم أقصى 5 ميجابايت. لا تستورد الأكواد أو الأرصدة؛ النظام ينشئ كود العميل تلقائيًا.</p>
  </section>;
}