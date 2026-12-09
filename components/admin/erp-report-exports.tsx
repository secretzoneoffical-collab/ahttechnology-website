import Link from "next/link";
export function ErpReportExports() {
 const links=[["trial-balance","تصدير ميزان المراجعة"],["income-statement","تصدير قائمة الدخل"],["customer-balances","تصدير أرصدة العملاء"],["supplier-balances","تصدير أرصدة الموردين"],["journal-book","تصدير دفتر اليومية"],["vat-summary","تصدير ملخص الضريبة"],["cash-transactions","تصدير سندات القبض والصرف"]];
 return <section className="admin-panel"><div className="admin-panel-heading"><h2>تصدير التقارير المالية</h2><p>تقارير للقراءة والتصدير فقط؛ لا يمكن استيراد أرصدة أو قيود من ملفات Excel.</p></div><div style={{display:"flex",gap:10,flexWrap:"wrap"}}>{links.map(([key,label])=><Link className="button-secondary" key={key} href={`/api/admin/erp-excel/reports?report=${key}`}>{label}</Link>)}</div></section>;
}
export function ErpStockReportExport() {
 return <section className="admin-panel"><div className="admin-panel-heading"><h2>تصدير أرصدة المخزون</h2><p>تصدير الرصيد المحسوب من حركات المخزون، دون تعديل مباشر للأرصدة.</p></div><Link className="button-secondary" href="/api/admin/erp-excel/reports?report=stock-balances">تصدير أرصدة المخزون</Link></section>;
}