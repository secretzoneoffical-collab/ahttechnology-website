/* eslint-disable @typescript-eslint/no-explicit-any */
import { NextResponse } from "next/server";
import { createXlsx, parseXlsx, toXlsxArrayBuffer, type Cell } from "@/lib/erp/xlsx-lite";
import { requireErpExcelAdmin } from "@/lib/erp/excel-auth";
export const runtime="nodejs";
const specs:Record<string,any>={
 "sales-invoices":{table:"erp_sales_invoices",items:"erp_sales_invoice_items",parent:"invoice_id",code:"invoice_code",partyTable:"customers",partyId:"customer_id",partyName:"full_name,company_name",partyAlias:"customer",sheet:"فواتير المبيعات",file:"AHT-Sales-Invoices",itemPrice:"unit_price",itemFields:"description,quantity,unit_price,tax_rate,line_subtotal,line_tax,line_total"},
 "sales-quotes":{table:"erp_sales_quotes",items:"erp_sales_quote_items",parent:"quote_id",code:"quote_code",partyTable:"customers",partyId:"customer_id",partyName:"full_name,company_name",partyAlias:"customer",sheet:"عروض الأسعار",file:"AHT-Sales-Quotes",itemPrice:"unit_price",itemFields:"description,quantity,unit_price,tax_rate,line_total"},
 "purchase-bills":{table:"erp_purchase_bills",items:"erp_purchase_bill_items",parent:"bill_id",code:"bill_code",partyTable:"erp_suppliers",partyId:"supplier_id",partyName:"supplier_name",partyAlias:"supplier",sheet:"فواتير المشتريات",file:"AHT-Purchase-Bills",itemPrice:"unit_cost",itemFields:"description,quantity,unit_cost,tax_rate,line_subtotal,line_tax,line_total"},
 "purchase-orders":{table:"erp_purchase_orders",items:"erp_purchase_order_items",parent:"order_id",code:"order_code",partyTable:"erp_suppliers",partyId:"supplier_id",partyName:"supplier_name",partyAlias:"supplier",sheet:"أوامر الشراء",file:"AHT-Purchase-Orders",itemPrice:"unit_cost",itemFields:"description,quantity,unit_cost,tax_rate,received_quantity"}
};
const safe=(v:any):Cell=>typeof v==="string"&&/^[=+@-]/.test(v)?"'"+v:v??"";
const importHeaders:Record<string,string[]> = {
 "sales-quotes":["مرجع الاستيراد — مطلوب","كود العميل من CRM — مطلوب","كود الصنف — مطلوب","الكمية — مطلوب","سعر الوحدة — اختياري","تاريخ العرض — اختياري YYYY-MM-DD","صالح حتى — اختياري YYYY-MM-DD","ملاحظات — اختياري"],
 "purchase-orders":["مرجع الاستيراد — مطلوب","كود المورد — مطلوب","كود المخزن — مطلوب","كود الصنف — مطلوب","الكمية — مطلوب","تكلفة الوحدة — اختياري","تاريخ الأمر — اختياري YYYY-MM-DD","تاريخ التوريد المتوقع — اختياري YYYY-MM-DD","ملاحظات — اختياري"]
};
const safeRef=(v:string)=>/^[A-Za-z0-9.-]{1,80}$/.test(v);
const validDate=(v:string)=>{if(!v)return true;if(!/^\d{4}-\d{2}-\d{2}$/.test(v))return false;const d=new Date(v+"T00:00:00Z");return !Number.isNaN(d.getTime())&&d.toISOString().slice(0,10)===v;};
async function prepareDraftImport(auth:any,type:string,file:File) {
 const headers=importHeaders[type]; if(!headers) throw new Error("استيراد هذا النوع من المستندات غير متاح.");
 const rows=parseXlsx(new Uint8Array(await file.arrayBuffer()));
 if(headers.some((h,i)=>String(rows[0]?.[i]??"").trim()!==h)) throw new Error("القالب لا يطابق نوع المستند. نزّل القالب الخاص بالصفحة.");
 if(rows.length>1001) throw new Error("الحد الأقصى 1000 صف بنود في الملف.");
 const groups=new Map<string,any>(), rowErrors:any[]=[];
 rows.slice(1).forEach((cells,index)=>{
  const rowNumber=index+2, r=cells.map(v=>String(v??"").trim());
  if(!r.some(Boolean)) return;
  const ref=(r[0]||"").toUpperCase(), errors:string[]=[];
  if(!safeRef(ref)) errors.push("مرجع الاستيراد مطلوب ويقبل الحروف الإنجليزية والأرقام والنقطة والشرطة فقط.");
  const party=r[1], warehouse=type==="purchase-orders"?r[2]:"";
  const productCode=type==="sales-quotes"?r[2]:r[3], qty=Number(type==="sales-quotes"?r[3]:r[4]), price=Number(type==="sales-quotes"?r[4]:r[5]);
  const date=type==="sales-quotes"?r[5]:r[6], due=type==="sales-quotes"?r[6]:r[7], notes=type==="sales-quotes"?r[7]:r[8];
  if(!party) errors.push(type==="sales-quotes"?"كود العميل مطلوب.":"كود المورد مطلوب.");
  if(type==="purchase-orders"&&!warehouse) errors.push("كود المخزن مطلوب.");
  if(!productCode) errors.push("كود الصنف مطلوب.");
  if(!Number.isFinite(qty)||qty<=0) errors.push("الكمية يجب أن تكون أكبر من صفر.");
  if((type==="sales-quotes"?r[4]:r[5])!==""&&(!Number.isFinite(price)||price<0)) errors.push("السعر أو التكلفة غير صحيحة.");
  if(!validDate(date)||!validDate(due)) errors.push("التاريخ غير صحيح؛ استخدم YYYY-MM-DD.");
  if(date&&due&&due<date) errors.push("تاريخ الصلاحية أو التوريد لا يمكن أن يسبق تاريخ المستند.");
  if(!ref) errors.push("مرجع الاستيراد مطلوب.");
  const headerKey=JSON.stringify([party,warehouse,date,due,notes]);
  const group=groups.get(ref)??{ref,party,warehouse,date,due,notes,headerKey,items:[],rows:[],errors:[]};
  if(group.headerKey!==headerKey) errors.push("بيانات رأس المستند يجب أن تكون متطابقة في كل صفوف المرجع نفسه.");
  group.rows.push(rowNumber); group.errors.push(...errors);
  group.items.push({productCode,quantity:qty,price:((type==="sales-quotes"?r[4]:r[5])===""?null:price),rowNumber});
  groups.set(ref,group); rowErrors.push({rowNumber,ref,errors});
 });
 if(!groups.size) throw new Error("لا توجد بنود للاستيراد.");
 const partyValues=[...new Set([...groups.values()].map(g=>g.party))], productCodes=[...new Set([...groups.values()].flatMap(g=>g.items.map((i:any)=>i.productCode)))];
 const productMap=new Map<string,any>();
 for(let i=0;i<productCodes.length;i+=200){const {data,error}=await auth.supabase.from("erp_products").select("id,product_code,product_type,is_active,sale_price,cost_price").in("product_code",productCodes.slice(i,i+200));if(error)throw new Error("تعذر التحقق من الأصناف.");for(const p of data??[])productMap.set(p.product_code,p);}
 const partyMap=new Map<string,any>(),warehouseMap=new Map<string,any>();
 if(type==="sales-quotes"){
  const {data,error}=await auth.supabase.from("customers").select("id,customer_code").in("customer_code",partyValues);if(error)throw new Error("تعذر التحقق من العملاء.");for(const p of data??[])partyMap.set(p.customer_code,[...(partyMap.get(p.customer_code)??[]),p]);
 } else {
  const {data,error}=await auth.supabase.from("erp_suppliers").select("id,supplier_code").eq("is_active",true).in("supplier_code",partyValues);if(error)throw new Error("تعذر التحقق من الموردين.");for(const p of data??[])partyMap.set(p.supplier_code,p);
  const warehouseCodes=[...new Set([...groups.values()].map(g=>g.warehouse))];const {data:warehouses,error:warehouseError}=await auth.supabase.from("erp_warehouses").select("id,warehouse_code").in("warehouse_code",warehouseCodes).eq("is_active",true);if(warehouseError)throw new Error("تعذر التحقق من المخازن.");for(const w of warehouses??[])warehouseMap.set(w.warehouse_code,w);
 }
 for(const group of groups.values()){
  if(type==="sales-quotes"){const found=partyMap.get(group.party)??[];if(found.length!==1)group.errors.push(found.length?"كود العميل غير فريد.":"العميل غير موجود.");}
  else {if(!partyMap.has(group.party))group.errors.push("المورد غير موجود أو كوده غير صحيح.");if(!warehouseMap.has(group.warehouse))group.errors.push("المخزن غير موجود أو غير نشط.");}
  const marker=`[AHT-EXCEL:${type.toUpperCase()}:${group.ref}]`;
  const table=type==="sales-quotes"?"erp_sales_quotes":"erp_purchase_orders";
  const {data:existing,error}=await auth.supabase.from(table).select("id").ilike("notes",marker+"%").limit(1);
  if(error)group.errors.push("تعذر فحص تكرار مرجع الاستيراد.");else if(existing?.length)group.errors.push("مرجع الاستيراد مستخدم بالفعل؛ لن يتم إنشاء مستند مكرر.");
  for(const item of group.items){const product=productMap.get(item.productCode);if(!product||!product.is_active)group.errors.push(`الصنف ${item.productCode} غير موجود أو غير نشط (صف ${item.rowNumber}).`);else if(type==="purchase-orders"&&product.product_type!=="goods")group.errors.push(`الصنف ${item.productCode} ليس صنفًا مخزنيًا (صف ${item.rowNumber}).`);item.productId=product?.id;}
 }
 for(const row of rowErrors){const group=groups.get(row.ref);if(group?.errors.length)row.errors.push(...group.errors);}
 const summaries=[...groups.values()].map(g=>({ref:g.ref,rows:g.rows,errors:g.errors,items:g.items.length}));
 return {groups:[...groups.values()],rowErrors,summaries,validCount:summaries.filter(x=>!x.errors.length).length,errorCount:summaries.filter(x=>x.errors.length).length};
}
export async function GET(request:Request){
 const auth=await requireErpExcelAdmin();if("error" in auth)return NextResponse.json({error:auth.error},{status:auth.status});
 const key=new URL(request.url).searchParams.get("type")||"",s=specs[key];
 if(new URL(request.url).searchParams.get("action")==="template"){
  if(!importHeaders[key])return NextResponse.json({error:"استيراد هذا النوع من المستندات غير متاح."},{status:404});
  const file=createXlsx(importHeaders[key],[],key==="sales-quotes"?"قالب عروض الأسعار":"قالب أوامر الشراء");
  return new NextResponse(toXlsxArrayBuffer(file),{headers:{"Content-Type":"application/vnd.openxmlformats-officedocument.spreadsheetml.sheet","Content-Disposition":`attachment; filename*=UTF-8''AHT-${key}-Template.xlsx`,"Cache-Control":"no-store"}});
 }
 if(!s)return NextResponse.json({error:"نوع المستند غير مدعوم."},{status:404});
 const docs:any[]=[];for(let from=0;;from+=300){const {data,error}=await auth.supabase.from(s.table).select("*").order("created_at",{ascending:false}).range(from,from+299);if(error)return NextResponse.json({error:"تعذر تحميل المستندات للتصدير."},{status:500});docs.push(...(data??[]));if(!data||data.length<300)break;}
 const ids=docs.map(d=>d.id),items:any[]=[];
 for(let i=0;i<ids.length;i+=200){const {data,error}=await auth.supabase.from(s.items).select(`${s.parent},${s.itemFields},product:erp_products(product_code,product_name)`).in(s.parent,ids.slice(i,i+200));if(error)return NextResponse.json({error:"تعذر تحميل بنود المستندات."},{status:500});items.push(...(data??[]));}
 const partyIds=[...new Set(docs.map(d=>d[s.partyId]).filter(Boolean))],parties:any[]=[];
 for(let i=0;i<partyIds.length;i+=200){const {data,error}=await auth.supabase.from(s.partyTable).select(`id,${s.partyName}`).in("id",partyIds.slice(i,i+200));if(error)return NextResponse.json({error:"تعذر تحميل بيانات العملاء أو الموردين."},{status:500});parties.push(...(data??[]));}
 const partyMap=new Map(parties.map(p=>[p.id,p]));const itemMap=new Map<string,any[]>();for(const item of items){const arr=itemMap.get(item[s.parent])??[];arr.push(item);itemMap.set(item[s.parent],arr);}
 const headers=["رقم المستند","الطرف","التاريخ","تاريخ الاستحقاق / الصلاحية","الحالة","قبل الضريبة","الضريبة","الإجمالي","ملاحظات","كود الصنف","اسم الصنف","الوصف","الكمية","سعر الوحدة","نسبة الضريبة","إجمالي البند"];
 const rows:Cell[][]=[];
 for(const d of docs){const party=partyMap.get(d[s.partyId]),partyName=party?.company_name?party.company_name+" — "+(party.full_name||""):party?.supplier_name||party?.full_name||"";const lines=itemMap.get(d.id)??[null];
  for(const it of lines){rows.push([d[s.code],partyName,d.invoice_date||d.quote_date||d.bill_date||d.order_date,d.due_date||d.valid_until||d.expected_date,d.status,d.subtotal,d.tax_total,d.total,d.notes,it?.product?.product_code,it?.product?.product_name,it?.description,it?.quantity,it?.unit_price??it?.unit_cost,it?.tax_rate,it?.line_total??(Number(it?.quantity??0)*Number(it?.unit_cost??it?.unit_price??0))].map(safe));}
 }
 const file=createXlsx(headers,rows,s.sheet);
 return new NextResponse(toXlsxArrayBuffer(file),{headers:{"Content-Type":"application/vnd.openxmlformats-officedocument.spreadsheetml.sheet","Content-Disposition":`attachment; filename*=UTF-8''${s.file}.xlsx`,"Cache-Control":"no-store"}});
}
export async function POST(request:Request){
 const auth=await requireErpExcelAdmin();if("error" in auth)return NextResponse.json({error:auth.error},{status:auth.status});
 try{
  const form=await request.formData(),file=form.get("file"),type=String(form.get("type")||""),action=String(form.get("action")||"preview");
  if(!(file instanceof File)||!file.name.toLowerCase().endsWith(".xlsx")||file.size>5*1024*1024)return NextResponse.json({error:"اختر ملف .xlsx لا يتجاوز 5 ميجابايت."},{status:400});
  if(!importHeaders[type])return NextResponse.json({error:"استيراد هذا النوع من المستندات غير متاح."},{status:400});
  const prepared=await prepareDraftImport(auth,type,file);
  if(action==="preview")return NextResponse.json({rows:prepared.rowErrors,documents:prepared.summaries,validCount:prepared.validCount,errorCount:prepared.errorCount});
  if(action!=="confirm")return NextResponse.json({error:"إجراء غير صحيح."},{status:400});
  if(prepared.errorCount)return NextResponse.json({error:"أصلح أخطاء كل المستندات قبل التأكيد.",rows:prepared.rowErrors,documents:prepared.summaries},{status:422});
  let imported=0;const failures:any[]=[];
  for(const group of prepared.groups){
   const marker=`[AHT-EXCEL:${type.toUpperCase()}:${group.ref}]`,notes=[marker,group.notes].filter(Boolean).join("\n");
   const items=group.items.map((i:any)=>type==="sales-quotes"?{product_id:i.productId,quantity:i.quantity,...(i.price===null?{}:{unit_price:i.price})}:{product_id:i.productId,quantity:i.quantity,...(i.price===null?{}:{unit_cost:i.price})});
   const args:any=type==="sales-quotes"?{p_quote_date:group.date||null,p_valid_until:group.due||null,p_notes:notes,p_items:items}:{p_order_date:group.date||null,p_expected_date:group.due||null,p_notes:notes,p_items:items};
   if(type==="sales-quotes"){const customerList=await auth.supabase.from("customers").select("id").eq("customer_code",group.party).maybeSingle();if(customerList.error||!customerList.data){failures.push({ref:group.ref,error:"تعذر استرجاع العميل أثناء التأكيد."});continue;}args.p_customer_id=customerList.data.id;}
   else {const supplier=await auth.supabase.from("erp_suppliers").select("id").eq("supplier_code",group.party).maybeSingle();const warehouse=await auth.supabase.from("erp_warehouses").select("id").eq("warehouse_code",group.warehouse).maybeSingle();if(supplier.error||warehouse.error||!supplier.data||!warehouse.data){failures.push({ref:group.ref,error:"تعذر استرجاع المورد أو المخزن أثناء التأكيد."});continue;}args.p_supplier_id=supplier.data.id;args.p_warehouse_id=warehouse.data.id;}
   const {error}=await auth.supabase.rpc(type==="sales-quotes"?"erp_create_sales_quote":"erp_create_purchase_order",args);
   if(error)failures.push({ref:group.ref,error:error.message});else imported++;
  }
  return NextResponse.json({imported,failed:failures.length,failures,notice:"تم إنشاء المستندات كمسودات فقط؛ لم يتم ترحيل قيود أو تغيير المخزون."},{status:failures.length?207:200});
 }catch(e){return NextResponse.json({error:e instanceof Error?e.message:"تعذر معالجة ملف Excel."},{status:400});}
}
