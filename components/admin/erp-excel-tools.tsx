"use client";
import { useState } from "react";
type PreviewRow={rowNumber:number;values:Record<string,string>;errors:string[]};
export function ErpExcelTools({entity,title}:{entity:string;title:string}) {
 const [file,setFile]=useState<File|null>(null),[rows,setRows]=useState<PreviewRow[]>([]),[message,setMessage]=useState(""),[busy,setBusy]=useState(false);
 async function run(action:"preview"|"confirm"){
  if(!file)return;setBusy(true);setMessage("");
  try{const fd=new FormData();fd.set("file",file);fd.set("action",action);const res=await fetch(`/api/admin/erp-excel/${entity}`,{method:"POST",body:fd});const data=await res.json();if(!res.ok)throw new Error(data.error||"تعذر تنفيذ العملية.");
   if(action==="preview"){setRows(data.rows||[]);setMessage(`المعاينة: ${data.validCount} صالح، ${data.errorCount} به أخطاء.`);}
   else{setRows([]);setFile(null);setMessage(`تم استيراد ${data.imported} سجل بنجاح.`);window.location.reload();}
  }catch(e){setMessage(e instanceof Error?e.message:"حدث خطأ.");}finally{setBusy(false);}
 }
 return <section className="admin-panel"><div className="admin-panel-heading"><h2>Excel — {title}</h2><p>قالب مخصص لهذا القسم. الأكواد والمعرفات الداخلية لا تُستورد.</p></div>
  <div style={{display:"flex",gap:10,flexWrap:"wrap"}}><a className="button-secondary" href={`/api/admin/erp-excel/${entity}?action=template`}>تحميل قالب {title}</a><a className="button-secondary" href={`/api/admin/erp-excel/${entity}?action=export`}>تصدير {title}</a></div>
  <div style={{display:"flex",gap:10,alignItems:"center",flexWrap:"wrap",marginTop:14}}><input type="file" accept=".xlsx" onChange={e=>{setFile(e.target.files?.[0]??null);setRows([]);setMessage("");}}/><button type="button" className="button-primary" disabled={!file||busy} onClick={()=>run("preview")}>{busy?"جارٍ المعالجة…":"معاينة الاستيراد"}</button>{rows.length>0&&<button type="button" className="button-primary" disabled={busy||rows.some(r=>r.errors.length>0)} onClick={()=>run("confirm")}>تأكيد استيراد {rows.length} سجل</button>}</div>
  {message&&<p className="admin-note" role="status">{message}</p>}
  {rows.length>0&&<div className="admin-table-wrap" style={{marginTop:12}}><table className="admin-table"><thead><tr><th>صف Excel</th><th>البيانات</th><th>التحقق</th></tr></thead><tbody>{rows.map(r=><tr key={r.rowNumber}><td>{r.rowNumber}</td><td>{Object.values(r.values).filter(Boolean).join(" · ")}</td><td>{r.errors.length?<span className="auth-error">{r.errors.join(" ")}</span>:<span className="auth-success">صالح</span>}</td></tr>)}</tbody></table></div>}
  <p className="admin-note">حتى 1000 سجل في الملف، وبحد أقصى 5 ميجابايت. الاستيراد لا يرحّل مستندات مالية أو يغيّر الأرصدة.</p>
 </section>;
}