/* eslint-disable @typescript-eslint/no-explicit-any */
import { NextResponse } from "next/server";
import { createXlsx, toXlsxArrayBuffer } from "@/lib/erp/xlsx-lite";
import { requireErpExcelAdmin } from "@/lib/erp/excel-auth";

export const runtime = "nodejs";
export async function GET() {
  const auth = await requireErpExcelAdmin();
  if ("error" in auth) return NextResponse.json({ error: auth.error }, { status: auth.status });
  const all: any[] = []; const size = 500;
  for (let from = 0; ; from += size) {
    const { data, error } = await auth.supabase.from("customers")
      .select("customer_code,customer_type,full_name,company_name,email,phone,alternate_phone,tax_number,address,notes,status,source,created_at")
      .order("created_at", { ascending: false }).range(from, from + size - 1);
    if (error) return NextResponse.json({ error: "تعذر تصدير سجل العملاء." }, { status: 500 });
    all.push(...(data ?? [])); if (!data || data.length < size) break;
  }
  const headers = ["نوع العميل (فرد أو شركة) — مطلوب","اسم العميل — مطلوب","اسم الشركة — مطلوب للشركات فقط","البريد الإلكتروني — اختياري","الهاتف — مطلوب","الهاتف البديل — اختياري","الرقم الضريبي — اختياري","العنوان — اختياري","ملاحظات — اختياري","الحالة (تصدير فقط)","المصدر (تصدير فقط)","تاريخ الإضافة (تصدير فقط)","كود العميل (تصدير فقط)"];
  const rows = all.map((c: any) => [c.customer_type==="company"?"شركة":"فرد",c.full_name,c.company_name,c.email,c.phone,c.alternate_phone,c.tax_number,c.address,c.notes,c.status,c.source,c.created_at,c.customer_code].map(v => typeof v === "string" && /^[=+@-]/.test(v) ? "'" + v : v));
  const file = createXlsx(headers, rows, "العملاء");
  return new NextResponse(toXlsxArrayBuffer(file), { headers: {
    "Content-Type": "application/vnd.openxmlformats-officedocument.spreadsheetml.sheet",
    "Content-Disposition": "attachment; filename*=UTF-8''AHT-Customers-Export.xlsx",
    "Cache-Control": "no-store"
  }});
}