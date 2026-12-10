import { NextResponse } from "next/server";
import { createXlsx, toXlsxArrayBuffer } from "@/lib/erp/xlsx-lite";
import { requireErpExcelAdmin } from "@/lib/erp/excel-auth";

export const runtime = "nodejs";
export async function GET() {
  const auth = await requireErpExcelAdmin();
  if ("error" in auth) return NextResponse.json({ error: auth.error }, { status: auth.status });
  const headers = ["نوع العميل (فرد أو شركة) — مطلوب", "اسم العميل — مطلوب", "اسم الشركة — مطلوب للشركات فقط", "البريد الإلكتروني — اختياري", "الهاتف — مطلوب", "الهاتف البديل — اختياري", "الرقم الضريبي — اختياري", "العنوان — اختياري", "ملاحظات — اختياري"];
  const file = createXlsx(headers, [], "قالب العملاء");
  return new NextResponse(toXlsxArrayBuffer(file), { headers: {
    "Content-Type": "application/vnd.openxmlformats-officedocument.spreadsheetml.sheet",
    "Content-Disposition": "attachment; filename*=UTF-8''AHT-Customers-Template.xlsx",
    "Cache-Control": "no-store"
  }});
}