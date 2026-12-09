"use client";
import { useState } from "react";
type Row={rowNumber:number;ref:string;errors:string[]};
type Doc={ref:string;rows:number[];errors:string[];items:number};
export function ErpDocumentImportTools({type,title}:{type:"sales-quotes"|"purchase-orders";title:string}) {
 const [file,setFile]=useState<File|null>(null),[rows,setRows]=useState<Row[]>([]),[docs,setDocs]=useState<Doc[]>([]),[message,setMessage]=useState(""),[busy,setBusy]=useState(false);
 const hasErrors=docs.some(d=>d.errors.length)||rows.some(r=>r.errors.length);
 async function run(action:"preview"|"confirm"){
  if(!file)return;setBusy(true);setMessage("");
  try{const fd=new FormData();fd.set("file",file);fd.set("type",type);fd.set("action",action);const res=await fetch("/api/admin/erp-excel/documents",{method:"POST",body:fd});const data=await res.json();
   if(!res.ok)throw new Error(data.error||"تعذر تنفيذ العملية.");
   if(action==="preview"){setRows(data.rows||[]);setDocs(data.documents||[]);setMessage(`المعاينة: ${data.validCount} مستند صالح و${data.errorCount} مستند يحتاج مراجعة.`);}
   else{setRows([]);setDocs([]);setFile(null);setMessage(`تم إنشاء ${data.imported} مستند كمسودة.${data.failed?` تعذر إنشاء: ${(data.failures||[]).map((f:{ref:string;error:string})=>f.ref+" ("+f.error+")").join("؛ ")}.`:""} ${data.notice||""}`);if(!data.failed)window.location.reload();}
  }catch(e){setMessage(e instanceof Error?e.message:"حدث خطأ.");}finally{setBusy(false);}
 }
 return <section className="admin-panel"><div className="admin-panel-heading"><h2>استيراد {title} من Excel</h2><p>الاستيراد ينشئ مسودات فقط. لن يتم ترحيل قيد محاسبي أو تغيير المخزون تلقائيًا.</p></div>
  <a className="button-secondary" href={`/api/admin/erp-excel/documents?action=template&type=${type}`}>تحميل قالب {title}</a>
  <div style={{display:"flex",gap:10,alignItems:"center",flexWrap:"wrap",marginTop:14}}><input type="file" accept=".xlsx" onChange={e=>{setFile(e.target.files?.[0]??null);setRows([]);setDocs([]);setMessage("");}}/><button type="button" className="button-primary" disabled={!file||busy} onClick={()=>run("preview")}>{busy?"جارٍ المعالجة…":"معاينة المستندات"}</button>{docs.length>0&&<button type="button" className="button-primary" disabled={busy||hasErrors} onClick={()=>run("confirm")}>تأكيد إنشاء {docs.length} مسودة</button>}</div>
  {message&&<p className="admin-note" role="status">{message}</p>}
  {docs.length>0&&<div className="admin-table-wrap" style={{marginTop:12}}><table className="admin-table"><thead><tr><th>مرجع الاستيراد</th><th>عدد البنود</th><th>صفوف Excel</th><th>التحقق</th></tr></thead><tbody>{docs.map(d=><tr key={d.ref}><td dir="ltr">{d.ref}</td><td>{d.items}</td><td>{d.rows.join(", ")}</td><td>{d.errors.length?<span className="auth-error">{d.errors.join(" ")}</span>:<span className="auth-success">صالح</span>}</td></tr>)}</tbody></table></div>}
  {rows.some(r=>r.errors.length>0)&&<div className="admin-table-wrap" style={{marginTop:12}}><table className="admin-table"><thead><tr><th>صف Excel</th><th>مرجع المستند</th><th>الأخطاء</th></tr></thead><tbody>{rows.filter(r=>r.errors.length>0).map(r=><tr key={r.rowNumber}><td>{r.rowNumber}</td><td dir="ltr">{r.ref}</td><td><span className="auth-error">{r.errors.join(" ")}</span></td></tr>)}</tbody></table></div>}
  <p className="admin-note">كل مرجع استيراد فريد ويُحفظ داخل ملاحظات المستند لمنع تكرار نفس المرجع. إذا فشل جزء من الملف، قد تكون بعض المسودات قد أُنشئت بالفعل؛ راجع النتيجة قبل إعادة المحاولة.</p>
 </section>;
}