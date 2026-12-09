/* eslint-disable @typescript-eslint/no-explicit-any */
import { NextResponse } from "next/server";
import { parseXlsx } from "@/lib/erp/xlsx-lite";
import { requireErpExcelAdmin } from "@/lib/erp/excel-auth";

export const runtime = "nodejs";
const keys = ["customer_type","full_name","company_name","email","phone","alternate_phone","tax_number","address","notes"];
const headers = ["نوع العميل (فرد أو شركة) — مطلوب","اسم العميل — مطلوب","اسم الشركة — مطلوب للشركات فقط","البريد الإلكتروني — اختياري","الهاتف — مطلوب","الهاتف البديل — اختياري","الرقم الضريبي — اختياري","العنوان — اختياري","ملاحظات — اختياري"];
function normalize(value: string) { return String(value ?? "").trim(); }
function parseRows(rows: string[][]) {
  const header = rows[0]?.map(normalize);
  if (!header || headers.some((h, i) => header[i] !== h)) throw new Error("القالب غير مطابق. استخدم قالب العملاء الذي تم تنزيله من صفحة العملاء.");
  if (rows.length > 1001) throw new Error("الحد الأقصى للاستيراد 1000 عميل في الملف الواحد.");
  const data = rows.slice(1).map((cells, index) => {
    const raw: Record<string,string> = {}; keys.forEach((key, i) => raw[key] = normalize(cells[i] ?? ""));
    const type = raw.customer_type === "شركة" ? "company" : raw.customer_type === "فرد" ? "individual" : raw.customer_type;
    const row = { customer_type: type, full_name: raw.full_name, company_name: raw.company_name || null, email: raw.email.toLowerCase() || null, phone: raw.phone, alternate_phone: raw.alternate_phone || null, tax_number: raw.tax_number || null, address: raw.address || null, notes: raw.notes || null, status: "prospect", source: "manual" };
    const errors: string[] = [];
    if (!["individual","company"].includes(type)) errors.push("نوع العميل يجب أن يكون فرد أو شركة.");
    if (row.full_name.length < 2 || row.full_name.length > 160) errors.push("اسم العميل مطلوب (2 إلى 160 حرفًا).");
    if (type === "company" && (!row.company_name || row.company_name.length < 2)) errors.push("اسم الشركة مطلوب لحساب الشركة.");
    if (row.company_name && row.company_name.length > 180) errors.push("اسم الشركة أطول من 180 حرفًا.");
    if (row.email && (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(row.email) || row.email.length > 254)) errors.push("البريد الإلكتروني غير صحيح.");
    if (row.phone.length < 7 || row.phone.length > 30) errors.push("رقم الهاتف مطلوب (7 إلى 30 حرفًا).");
    if (row.alternate_phone && row.alternate_phone.length > 30) errors.push("الهاتف البديل أطول من المسموح.");
    if (row.tax_number && row.tax_number.length > 100) errors.push("الرقم الضريبي أطول من المسموح.");
    if (row.address && row.address.length > 1000) errors.push("العنوان أطول من المسموح.");
    if (row.notes && row.notes.length > 5000) errors.push("الملاحظات أطول من المسموح.");
    return { rowNumber: index + 2, data: row, errors, hasInput: keys.some(key => raw[key] !== "") };
  }).filter(x => x.hasInput);
  const emails = new Set<string>(); const identities = new Set<string>();
  for (const item of data) {
    if (item.data.email) { if (emails.has(item.data.email)) item.errors.push("البريد الإلكتروني مكرر داخل الملف."); emails.add(item.data.email); }
    const identity=item.data.full_name.toLowerCase()+"|"+item.data.phone; if(identities.has(identity)) item.errors.push("العميل مكرر بالاسم ورقم الهاتف داخل الملف."); identities.add(identity);
  }
  return data;
}
export async function POST(request: Request) {
  const auth = await requireErpExcelAdmin();
  if ("error" in auth) return NextResponse.json({ error: auth.error }, { status: auth.status });
  try {
    const form = await request.formData(); const file = form.get("file");
    if (!(file instanceof File) || !file.name.toLowerCase().endsWith(".xlsx") || file.size > 5 * 1024 * 1024) return NextResponse.json({ error: "اختر ملف Excel بصيغة .xlsx وبحجم لا يتجاوز 5 ميجابايت." }, { status: 400 });
    const rows = parseXlsx(new Uint8Array(await file.arrayBuffer()));
    const parsed = parseRows(rows);
    if (!parsed.length) return NextResponse.json({ error: "لا توجد بيانات لاستيرادها." }, { status: 400 });
    const emails = parsed.map(x => x.data.email).filter(Boolean);
    if (emails.length) {
      const { data: existing, error } = await auth.supabase.from("customers").select("email").in("email", emails);
      if (error) return NextResponse.json({ error: "تعذر التحقق من تكرار البريد الإلكتروني." }, { status: 500 });
      const found = new Set((existing ?? []).map((x: any) => String(x.email).toLowerCase()));
      for (const item of parsed) if (item.data.email && found.has(item.data.email)) item.errors.push("البريد الإلكتروني مسجل بالفعل في النظام.");
    }
    const phones=[...new Set(parsed.map(x=>x.data.phone).filter(Boolean))];
    if(phones.length){
      const {data:existingPhones,error}=await auth.supabase.from("customers").select("full_name,phone").in("phone",phones);
      if(error)return NextResponse.json({error:"تعذر التحقق من تكرار أرقام الهاتف."},{status:500});
      for(const item of parsed) if((existingPhones??[]).some((x:any)=>x.phone===item.data.phone&&String(x.full_name).toLowerCase()===item.data.full_name.toLowerCase())) item.errors.push("يوجد عميل بنفس الاسم ورقم الهاتف بالفعل.");
    }
    const action = String(form.get("action") ?? "preview");
    if (action === "preview") return NextResponse.json({ rows: parsed.map(x => ({ rowNumber: x.rowNumber, data: x.data, errors: x.errors })), validCount: parsed.filter(x => !x.errors.length).length, errorCount: parsed.filter(x => x.errors.length).length });
    if (action !== "confirm") return NextResponse.json({ error: "طلب غير صحيح." }, { status: 400 });
    if (parsed.some(x => x.errors.length)) return NextResponse.json({ error: "لا يمكن تأكيد الاستيراد قبل إصلاح كل الأخطاء.", rows: parsed.map(x => ({ rowNumber: x.rowNumber, errors: x.errors })) }, { status: 422 });
    const { error } = await auth.supabase.from("customers").insert(parsed.map(x => x.data));
    if (error) return NextResponse.json({ error: "فشل حفظ البيانات؛ لم يتم تأكيد الاستيراد. " + error.message }, { status: 500 });
    return NextResponse.json({ imported: parsed.length });
  } catch (error) { return NextResponse.json({ error: error instanceof Error ? error.message : "تعذر قراءة ملف Excel." }, { status: 400 }); }
}