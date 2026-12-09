import { NextResponse } from "next/server";
import { createXlsx } from "@/lib/erp/xlsx-lite";
import { requireErpExcelAdmin } from "@/lib/erp/excel-auth";

export const runtime = "nodejs";
export async function GET() {
  const auth = await requireErpExcelAdmin();
  if ("error" in auth) return NextResponse.json({ error: auth.error }, { status: auth.status });
  const headers = ["نوع العميل", "اسم العميل", "اسم الشركة", "البريد الإلكتروني", "الهاتف", "الهاتف البديل", "الرقم الضريبي", "العنوان", "ملاحظات"];
  const sample = [["فرد أو شركة", "مطلوب", "مطلوب للشركات", "اختياري", "مطلوب", "اختياري", "اختياري", "اختياري", "اختياري"]];
  const file = createXlsx(headers, sample, "قالب العملاء");
  return new NextResponse(file, { headers: {
    "Content-Type": "application/vnd.openxmlformats-officedocument.spreadsheetml.sheet",
    "Content-Disposition": "attachment; filename*=UTF-8''AHT-Customers-Template.xlsx",
    "Cache-Control": "no-store"
  }});
}