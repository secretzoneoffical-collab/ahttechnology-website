import { NextResponse } from "next/server";
import { createXlsx, type Cell } from "@/lib/erp/xlsx-lite";
import { requireErpExcelAdmin } from "@/lib/erp/excel-auth";
export const runtime="nodejs";
const specs:Record<string,any>={
 "sales-invoices":{table:"erp_sales_invoices",items:"erp_sales_invoice_items",parent:"invoice_id",code:"invoice_code",partyTable:"customers",partyId:"customer_id",partyName:"full_name,company_name",partyAlias:"customer",sheet:"فواتير المبيعات",file:"AHT-Sales-Invoices",itemPrice:"unit_price",itemFields:"description,quantity,unit_price,tax_rate,line_subtotal,line_tax,line_total"},
 "sales-quotes":{table:"erp_sales_quotes",items:"erp_sales_quote_items",parent:"quote_id",code:"quote_code",partyTable:"customers",partyId:"customer_id",partyName:"full_name,company_name",partyAlias:"customer",sheet:"عروض الأسعار",file:"AHT-Sales-Quotes",itemPrice:"unit_price",itemFields:"description,quantity,unit_price,tax_rate,line_total"},
 "purchase-bills":{table:"erp_purchase_bills",items:"erp_purchase_bill_items",parent:"bill_id",code:"bill_code",partyTable:"erp_suppliers",partyId:"supplier_id",partyName:"supplier_name",partyAlias:"supplier",sheet:"فواتير المشتريات",file:"AHT-Purchase-Bills",itemPrice:"unit_cost",itemFields:"description,quantity,unit_cost,tax_rate,line_subtotal,line_tax,line_total"},
 "purchase-orders":{table:"erp_purchase_orders",items:"erp_purchase_order_items",parent:"order_id",code:"order_code",partyTable:"erp_suppliers",partyId:"supplier_id",partyName:"supplier_name",partyAlias:"supplier",sheet:"أوامر الشراء",file:"AHT-Purchase-Orders",itemPrice:"unit_cost",itemFields:"description,quantity,unit_cost,tax_rate,received_quantity"}
};
const safe=(v:any):Cell=>typeof v==="string"&&/^[=+@-]/.test(v)?"'"+v:v??"";
export async function GET(request:Request){
 const auth=await requireErpExcelAdmin();if("error" in auth)return NextResponse.json({error:auth.error},{status:auth.status});
 const key=new URL(request.url).searchParams.get("type")||"",s=specs[key];if(!s)return NextResponse.json({error:"نوع المستند غير مدعوم."},{status:404});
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
 return new NextResponse(file,{headers:{"Content-Type":"application/vnd.openxmlformats-officedocument.spreadsheetml.sheet","Content-Disposition":`attachment; filename*=UTF-8''${s.file}.xlsx`,"Cache-Control":"no-store"}});
}