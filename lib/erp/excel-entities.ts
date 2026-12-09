import type { Cell } from "@/lib/erp/xlsx-lite";

export type ExcelEntity = "suppliers" | "products" | "warehouses" | "accounts" | "projects";
type Field = { key: string; label: string; required?: boolean; type?: "number" | "boolean" };
type EntityConfig = { table: string; sheet: string; filename: string; fields: Field[]; exportFields?: Field[]; unique?: string; };
export const ERP_EXCEL_ENTITIES: Record<ExcelEntity, EntityConfig> = {
  suppliers: { table:"erp_suppliers", sheet:"الموردون", filename:"AHT-Suppliers", unique:"supplier_name", exportFields:[{key:"supplier_code",label:"كود المورد (تصدير فقط)"}], fields:[
    {key:"supplier_name",label:"اسم المورد",required:true},{key:"company_name",label:"اسم الشركة"},{key:"tax_number",label:"الرقم الضريبي"},{key:"email",label:"البريد الإلكتروني"},{key:"phone",label:"الهاتف"},{key:"address",label:"العنوان"},{key:"notes",label:"ملاحظات"}
  ]},
  products: { table:"erp_products", sheet:"الأصناف", filename:"AHT-Products", unique:"barcode", exportFields:[{key:"product_code",label:"كود الصنف (تصدير فقط)"}], fields:[
    {key:"product_name",label:"اسم الصنف",required:true},{key:"barcode",label:"الباركود"},{key:"category_name",label:"التصنيف"},{key:"product_type",label:"نوع الصنف (goods/service)",required:true},{key:"unit_name",label:"وحدة القياس",required:true},{key:"sale_price",label:"سعر البيع",required:true,type:"number"},{key:"cost_price",label:"تكلفة الشراء",required:true,type:"number"},{key:"tax_rate",label:"نسبة الضريبة",required:true,type:"number"},{key:"is_taxable",label:"خاضع للضريبة (true/false)",required:true,type:"boolean"},{key:"reorder_level",label:"حد إعادة الطلب",required:true,type:"number"},{key:"notes",label:"ملاحظات"}
  ]},
  warehouses: { table:"erp_warehouses", sheet:"المخازن", filename:"AHT-Warehouses", unique:"warehouse_name", exportFields:[{key:"warehouse_code",label:"كود المخزن (تصدير فقط)"}], fields:[
    {key:"warehouse_name",label:"اسم المخزن",required:true},{key:"location",label:"الموقع"},{key:"manager_name",label:"مسؤول المخزن"}
  ]},
  projects: { table:"projects", sheet:"المشاريع", filename:"AHT-Projects", unique:"project_name", exportFields:[{key:"project_code",label:"كود المشروع (تصدير فقط)"}], fields:[
    {key:"customer_code",label:"كود العميل من CRM",required:true},{key:"project_name",label:"اسم المشروع",required:true},{key:"description",label:"وصف المشروع"},{key:"status",label:"الحالة (planned/active/on_hold/cancelled)",required:true},{key:"progress_percent",label:"نسبة الإنجاز",required:true,type:"number"},{key:"start_date",label:"تاريخ البداية"},{key:"due_date",label:"موعد التسليم"}
  ]},
  accounts: { table:"erp_accounts", sheet:"دليل الحسابات", filename:"AHT-Accounts", unique:"account_code", fields:[
    {key:"account_code",label:"كود الحساب",required:true},{key:"account_name",label:"اسم الحساب",required:true},{key:"account_name_en",label:"اسم الحساب بالإنجليزية"},{key:"parent_account_code",label:"كود الحساب الأب (يجب أن يكون موجودًا مسبقًا)"},{key:"account_type",label:"نوع الحساب (asset/liability/equity/revenue/expense)",required:true},{key:"normal_balance",label:"طبيعة الرصيد (debit/credit)",required:true},{key:"is_control",label:"حساب رقابي (true/false)",required:true,type:"boolean"}
  ]}
};
export function entityConfig(value: string): EntityConfig | null {
  return Object.prototype.hasOwnProperty.call(ERP_EXCEL_ENTITIES,value) ? ERP_EXCEL_ENTITIES[value as ExcelEntity] : null;
}
export function excelSafe(value: unknown): Cell {
  if (typeof value === "string" && /^[=+@-]/.test(value)) return "'" + value;
  return value == null ? "" : value as Cell;
}