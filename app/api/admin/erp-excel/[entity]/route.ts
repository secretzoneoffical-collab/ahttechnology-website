/* eslint-disable @typescript-eslint/no-explicit-any */
import { NextResponse } from "next/server";
import { createXlsx, parseXlsx, toXlsxArrayBuffer } from "@/lib/erp/xlsx-lite";
import { requireErpExcelAdmin } from "@/lib/erp/excel-auth";
import { entityConfig, excelSafe } from "@/lib/erp/excel-entities";

export const runtime = "nodejs";
type Context = { params: Promise<{ entity: string }> };
const clean = (v: string) => String(v ?? "").trim();
const templateHeaders = (cfg: NonNullable<ReturnType<typeof entityConfig>>) => cfg.fields.map(f => f.label + (f.required ? " — مطلوب" : " — اختياري") + (f.type === "number" ? " — رقم" : f.type === "boolean" ? " — true/false" : ""));
const bool = (v: string) => ["true","1","yes","نعم"].includes(v.toLowerCase());
function validate(entity: string, raw: Record<string,string>) {
  const errors: string[] = [];
  const required = (key: string, label: string) => { if (!raw[key]) errors.push(label + " مطلوب."); };
  if (entity === "projects") {
    required("customer_code","كود العميل"); required("project_name","اسم المشروع"); required("status","حالة المشروع");
    if(!["planned","active","on_hold","completed","cancelled"].includes(raw.status)) errors.push("حالة المشروع غير صحيحة.");
    if(raw.status==="completed" && Number(raw.progress_percent)!==100) errors.push("المشروع المكتمل يجب أن تكون نسبة إنجازه 100%.");
    const progress=Number(raw.progress_percent); if(raw.progress_percent===""||!Number.isInteger(progress)||progress<0||progress>100) errors.push("نسبة الإنجاز يجب أن تكون رقمًا صحيحًا من 0 إلى 100.");
    for(const key of ["start_date","due_date"]) if(raw[key] && !/^\d{4}-\d{2}-\d{2}$/.test(raw[key])) errors.push("التاريخ يجب أن يكون بصيغة YYYY-MM-DD.");
    if(raw.start_date&&raw.due_date&&raw.due_date<raw.start_date) errors.push("موعد التسليم لا يمكن أن يسبق تاريخ البداية.");
    if(raw.project_name.length>160) errors.push("اسم المشروع أطول من المسموح.");
  } else if (entity === "suppliers") {
    required("supplier_name","اسم المورد");
    if (raw.supplier_name.length > 180) errors.push("اسم المورد أطول من المسموح.");
    if (raw.email && !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(raw.email)) errors.push("البريد الإلكتروني غير صحيح.");
  } else if (entity === "warehouses") {
    required("warehouse_name","اسم المخزن");
    if (raw.warehouse_name.length > 180) errors.push("اسم المخزن أطول من المسموح.");
  } else if (entity === "products") {
    required("product_name","اسم الصنف"); required("product_type","نوع الصنف"); required("unit_name","وحدة القياس");
    if (!["goods","service"].includes(raw.product_type)) errors.push("نوع الصنف يجب أن يكون goods أو service.");
    for (const k of ["sale_price","cost_price","tax_rate","reorder_level"]) {
      const n=Number(raw[k]); if (raw[k]==="" || !Number.isFinite(n) || n<0 || (k==="tax_rate"&&n>100)) errors.push("قيمة " + k + " غير صحيحة.");
    }
    if (!["true","false","1","0","yes","no","نعم","لا"].includes(raw.is_taxable.toLowerCase())) errors.push("خاضع للضريبة يجب أن يكون true أو false.");
  } else if (entity === "accounts") {
    for (const [k,l] of [["account_code","كود الحساب"],["account_name","اسم الحساب"],["account_type","نوع الحساب"],["normal_balance","طبيعة الرصيد"]] as const) required(k,l);
    if (!["asset","liability","equity","revenue","expense"].includes(raw.account_type)) errors.push("نوع الحساب غير صحيح.");
    if (!["debit","credit"].includes(raw.normal_balance)) errors.push("طبيعة الرصيد يجب أن تكون debit أو credit.");
    if (!["true","false","1","0","yes","no","نعم","لا"].includes(raw.is_control.toLowerCase())) errors.push("حساب رقابي يجب أن يكون true أو false.");
  }
  return errors;
}
export async function GET(request: Request, context: Context) {
  const auth=await requireErpExcelAdmin(); if("error" in auth) return NextResponse.json({error:auth.error},{status:auth.status});
  const {entity}=await context.params, cfg=entityConfig(entity); if(!cfg) return NextResponse.json({error:"نوع بيانات غير مدعوم."},{status:404});
  const action=new URL(request.url).searchParams.get("action")||"template";
  if(action==="template") {
    const headers=templateHeaders(cfg);
    const file=createXlsx(headers,[],cfg.sheet);
    return new NextResponse(toXlsxArrayBuffer(file),{headers:{"Content-Type":"application/vnd.openxmlformats-officedocument.spreadsheetml.sheet","Content-Disposition":`attachment; filename*=UTF-8''${cfg.filename}-Template.xlsx`,"Cache-Control":"no-store"}});
  }
  if(action!=="export") return NextResponse.json({error:"طلب غير صحيح."},{status:400});
  const select=entity==="projects" ? "name,description,status,progress_percent,start_date,due_date,project_code,customer:customers(customer_code)" : entity==="accounts" ? "account_code,account_name,account_name_en,account_type,normal_balance,is_control,parent:erp_accounts!erp_accounts_parent_id_fkey(account_code)" : [...cfg.fields,...(cfg.exportFields??[])].map(f=>f.key==="category_name"?"category:erp_product_categories(category_name)":f.key).join(",");
  const all:any[]=[]; const size=500;
  for(let from=0; ;from+=size){
    const {data,error}=await auth.supabase.from(cfg.table).select(select).order("created_at",{ascending:false}).range(from,from+size-1);
    if(error) return NextResponse.json({error:"تعذر تصدير البيانات."},{status:500});
    all.push(...(data??[])); if(!data||data.length<size) break;
  }
  const headers=[...templateHeaders(cfg),...(cfg.exportFields??[]).map(f=>f.label)];
  const rows=all.map(row=>[...cfg.fields.map(f=>excelSafe(entity==="projects" ? ({customer_code:row.customer?.customer_code,project_name:row.name}[f.key] ?? row[f.key]) : f.key==="category_name"?row.category?.category_name:f.key==="parent_account_code"?row.parent?.account_code:row[f.key])),...(cfg.exportFields??[]).map(f=>excelSafe(row[f.key]))]);
  const file=createXlsx(headers,rows,cfg.sheet);
  return new NextResponse(toXlsxArrayBuffer(file),{headers:{"Content-Type":"application/vnd.openxmlformats-officedocument.spreadsheetml.sheet","Content-Disposition":`attachment; filename*=UTF-8''${cfg.filename}-Export.xlsx`,"Cache-Control":"no-store"}});
}
export async function POST(request: Request, context: Context) {
  const auth=await requireErpExcelAdmin(); if("error" in auth) return NextResponse.json({error:auth.error},{status:auth.status});
  const {entity}=await context.params, cfg=entityConfig(entity); if(!cfg) return NextResponse.json({error:"نوع بيانات غير مدعوم."},{status:404});
  try {
    const form=await request.formData(), file=form.get("file"), action=String(form.get("action")||"preview");
    if(!(file instanceof File)||!file.name.toLowerCase().endsWith(".xlsx")||file.size>5*1024*1024) return NextResponse.json({error:"اختر ملف .xlsx لا يتجاوز 5 ميجابايت."},{status:400});
    const rows=parseXlsx(new Uint8Array(await file.arrayBuffer())); const labels=templateHeaders(cfg);
    if(labels.some((h,i)=>clean(rows[0]?.[i]||"")!==h)) return NextResponse.json({error:"القالب لا يطابق هذا القسم. حمّل القالب الخاص بالصفحة."},{status:400});
    if(rows.length>1001) return NextResponse.json({error:"الحد الأقصى 1000 سجل في الملف."},{status:400});
    const parsed=rows.slice(1).map((cells,index)=>{
      const raw:Record<string,string>={}; cfg.fields.forEach((f,i)=>raw[f.key]=clean(cells[i]||""));
      const errors=validate(entity,raw);
      return {rowNumber:index+2,raw,errors};
    }).filter(x=>Object.values(x.raw).some(Boolean));
    if(!parsed.length) return NextResponse.json({error:"لا توجد بيانات للاستيراد."},{status:400});
    if(entity==="projects") {
      const projectKeys=new Set<string>();
      for(const item of parsed) {
        if(!item.raw.customer_code) continue;
        const {data:customer,error}=await auth.supabase.from("customers").select("id").eq("customer_code",item.raw.customer_code).maybeSingle();
        if(error||!customer) item.errors.push("كود العميل غير موجود أو غير فريد.");
        else {
          (item as any).customerId=customer.id;
          const importKey=customer.id+"|"+item.raw.project_name.toLowerCase(); if(projectKeys.has(importKey)) item.errors.push("المشروع مكرر داخل الملف."); projectKeys.add(importKey);
          const {data:existing,error:existingError}=await auth.supabase.from("projects").select("id").eq("customer_id",customer.id).eq("name",item.raw.project_name).limit(1);
          if(existingError) item.errors.push("تعذر التحقق من تكرار المشروع.");
          else if(existing?.length) item.errors.push("يوجد مشروع بنفس الاسم لهذا العميل بالفعل.");
        }
      }
    }
    if(entity==="accounts") {
      for(const item of parsed) {
        if(!item.raw.parent_account_code) continue;
        if(item.raw.parent_account_code===item.raw.account_code) { item.errors.push("لا يمكن أن يكون الحساب أبًا لنفسه."); continue; }
        const {data:parent,error}=await auth.supabase.from("erp_accounts").select("id").eq("account_code",item.raw.parent_account_code).maybeSingle();
        if(error||!parent) item.errors.push("كود الحساب الأب غير موجود؛ استورد الحساب الأب أولًا.");
        else (item as any).parentAccountId=parent.id;
      }
    }
    if(entity==="products") {
      const seenNames=new Set<string>();
      for(const item of parsed) if(!item.raw.barcode) {
        const key=item.raw.product_name.toLowerCase()+"|"+item.raw.product_type;
        if(seenNames.has(key)) item.errors.push("الصنف بدون باركود مكرر داخل الملف.");
        seenNames.add(key);
      }
      const names=[...new Set(parsed.filter(x=>!x.raw.barcode).map(x=>x.raw.product_name))];
      if(names.length) {
        const {data:existing,error}=await auth.supabase.from("erp_products").select("product_name,product_type,barcode").in("product_name",names);
        if(error) return NextResponse.json({error:"تعذر فحص تكرار الأصناف."},{status:500});
        for(const item of parsed) if(!item.raw.barcode && (existing??[]).some((p:any)=>p.product_name.toLowerCase()===item.raw.product_name.toLowerCase()&&p.product_type===item.raw.product_type&&!p.barcode)) item.errors.push("يوجد صنف بنفس الاسم والنوع دون باركود بالفعل.");
      }
    }
    const uniqueField=entity==="projects" ? null : cfg.unique;
    if(uniqueField){
      const seen=new Set<string>();
      for(const item of parsed){const value=item.raw[uniqueField]; if(value){const normalized=value.toLowerCase();if(seen.has(normalized)) item.errors.push("قيمة مكررة داخل الملف.");seen.add(normalized);}}
      const values=[...new Set(parsed.map(x=>x.raw[uniqueField]).filter(Boolean))];
      if(values.length){const {data,error}=await auth.supabase.from(cfg.table).select(uniqueField).in(uniqueField,values); if(error)return NextResponse.json({error:"تعذر فحص التكرار."},{status:500}); const existing=new Set((data??[]).map((x:any)=>String(x[uniqueField]).toLowerCase())); for(const item of parsed) if(item.raw[uniqueField]&&existing.has(item.raw[uniqueField].toLowerCase())) item.errors.push("هذا السجل موجود بالفعل.");}
    }
    const actionResult=parsed.map(x=>({rowNumber:x.rowNumber,values:x.raw,errors:x.errors}));
    if(action==="preview") return NextResponse.json({rows:actionResult,validCount:parsed.filter(x=>!x.errors.length).length,errorCount:parsed.filter(x=>x.errors.length).length});
    if(action!=="confirm") return NextResponse.json({error:"إجراء غير صحيح."},{status:400});
    if(parsed.some(x=>x.errors.length)) return NextResponse.json({error:"أصلح كل الأخطاء قبل التأكيد.",rows:actionResult},{status:422});
    const inserts:any[]=[];
    for(const item of parsed){
      const r=item.raw, row:any={};
      if(entity==="projects") {
        row.customer_id=(item as any).customerId; row.name=r.project_name; row.description=r.description||null; row.status=r.status; row.progress_percent=Number(r.progress_percent); row.start_date=r.start_date||null; row.due_date=r.due_date||null; row.created_by=auth.user.id; if(r.status==="completed") row.completed_at=new Date().toISOString();
        inserts.push(row); continue;
      }
      for(const f of cfg.fields) if(f.key!=="category_name") {
        if(f.type==="number") row[f.key]=Number(r[f.key]);
        else if(f.type==="boolean") row[f.key]=bool(r[f.key]);
        else if(f.key==="parent_account_code") { if(r[f.key]) row.parent_id=(item as any).parentAccountId; }
        else if(r[f.key]!=="") row[f.key]=r[f.key];
      }
      if(entity==="suppliers") row.is_active=true;
      if(entity==="warehouses") row.is_active=true;
      if(entity==="products"){
        row.is_active=true;
        if(r.category_name){const {data,error}=await auth.supabase.from("erp_product_categories").upsert({category_name:r.category_name},{onConflict:"category_name"}).select("id").single();if(error||!data)return NextResponse.json({error:"تعذر ربط تصنيف الصنف."},{status:400});row.category_id=data.id;}
      }
      inserts.push(row);
    }
    const {error}=await auth.supabase.from(cfg.table).insert(inserts);
    if(error) return NextResponse.json({error:"فشل حفظ السجلات. "+error.message},{status:500});
    return NextResponse.json({imported:inserts.length});
  } catch(e){return NextResponse.json({error:e instanceof Error?e.message:"تعذر معالجة ملف Excel."},{status:400});}
}