import { NextResponse } from "next/server";
import { createXlsx } from "@/lib/erp/xlsx-lite";
import { requireErpExcelAdmin } from "@/lib/erp/excel-auth";

export const runtime = "nodejs";
export async function GET() {
  const auth = await requireErpExcelAdmin();
  if ("error" in auth) return NextResponse.json({ error: auth.error }, { status: auth.status });
  const all: any[] = []; const size = 500;
  for (let from = 0; ; from += size) {
    const { data, error } = await auth.supabase.from("customers")
      .select("customer_type,full_name,company_name,email,phone,alternate_phone,tax_number,address,notes,status,source,created_at")
      .order("created_at", { ascending: false }).range(from, from + size - 1);
    if (error) return NextResponse.json({ error: "تعذر تصدير سجل العملاء." }, { status: 500 });
    all.push(...(data ?? [])); if (!data || data.length < size) break;
    if (all.length >= 20000) break;
  }
  const headers = ["نوع العميل","اسم العميل","اسم الشركة","البريد الإلكتروني","الهاتف","الهاتف البديل","الرقم الضريبي","العنوان","ملاحظات","الحالة","المصدر","تاريخ الإضافة"];
  const rows = all.map((c: any) => [c.customer_type,c.full_name,c.company_name,c.email,c.phone,c.alternate_phone,c.tax_number,c.address,c.notes,c.status,c.source,c.created_at].map(v => typeof v === "string" && /^[=+@-]/.test(v) ? "'" + v : v));
  const file = createXlsx(headers, rows, "العملاء");
  return new NextResponse(file, { headers: {
    "Content-Type": "application/vnd.openxmlformats-officedocument.spreadsheetml.sheet",
    "Content-Disposition": "attachment; filename*=UTF-8''AHT-Customers-Export.xlsx",
    "Cache-Control": "no-store"
  }});
}