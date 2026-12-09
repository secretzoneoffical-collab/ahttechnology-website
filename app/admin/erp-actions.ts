"use server";

import { revalidatePath } from "next/cache";
import { redirect } from "next/navigation";
import { createClient } from "@/lib/supabase/server";

async function adminContext() {
  const supabase = await createClient();
  const { data: { user }, error } = await supabase.auth.getUser();
  if (error || !user) redirect("/login?next=/admin");
  const { data: profile } = await supabase.from("profiles").select("role,status").eq("id", user.id).maybeSingle();
  if (!profile || profile.role !== "admin" || profile.status !== "active") redirect("/dashboard");
  return { supabase: supabase as any, user };
}

function textValue(formData: FormData, key: string) {
  return String(formData.get(key) ?? "").trim();
}
function numberValue(formData: FormData, key: string, fallback = 0) {
  const value = Number(formData.get(key));
  return Number.isFinite(value) ? value : fallback;
}
function parseItems(formData: FormData, priceKey: "unit_price" | "unit_cost") {
  const raw = textValue(formData, "items_json");
  let parsed: unknown;
  try { parsed = JSON.parse(raw); } catch { throw new Error("بيانات الأصناف غير صحيحة."); }
  if (!Array.isArray(parsed) || parsed.length < 1 || parsed.length > 50) throw new Error("أضف صنفًا واحدًا على الأقل وبحد أقصى 50 صنفًا.");
  return parsed.map((item: any) => {
    const product_id = String(item.product_id ?? "");
    const quantity = Number(item.quantity);
    const price = Number(item[priceKey]);
    if (!/^[0-9a-f-]{36}$/i.test(product_id) || !Number.isFinite(quantity) || quantity <= 0 || !Number.isFinite(price) || price < 0) {
      throw new Error("راجع الصنف والكمية والسعر في كل بند.");
    }
    return { product_id, quantity, [priceKey]: price };
  });
}

export async function createErpSupplier(formData: FormData) {
  const { supabase } = await adminContext();
  const supplier_name = textValue(formData, "supplier_name");
  if (supplier_name.length < 2) throw new Error("اسم المورد مطلوب.");
  const { error } = await supabase.from("erp_suppliers").insert({
    supplier_name,
    company_name: textValue(formData, "company_name") || null,
    tax_number: textValue(formData, "tax_number") || null,
    phone: textValue(formData, "phone") || null,
    email: textValue(formData, "email") || null,
    address: textValue(formData, "address") || null
  });
  if (error) throw new Error("تعذر حفظ المورد: " + error.message);
  revalidatePath("/admin/purchases");
}

export async function createErpWarehouse(formData: FormData) {
  const { supabase } = await adminContext();
  const warehouse_name = textValue(formData, "warehouse_name");
  if (warehouse_name.length < 2) throw new Error("اسم المخزن مطلوب.");
  const { error } = await supabase.from("erp_warehouses").insert({
    warehouse_name,
    location: textValue(formData, "location") || null,
    manager_name: textValue(formData, "manager_name") || null
  });
  if (error) throw new Error("تعذر حفظ المخزن: " + error.message);
  revalidatePath("/admin/inventory");
  revalidatePath("/admin/sales");
  revalidatePath("/admin/purchases");
}

export async function createErpProduct(formData: FormData) {
  const { supabase } = await adminContext();
  const product_name = textValue(formData, "product_name");
  const sale_price = numberValue(formData, "sale_price");
  const cost_price = numberValue(formData, "cost_price");
  const tax_rate = numberValue(formData, "tax_rate", 14);
  const reorder_level = numberValue(formData, "reorder_level");
  const product_type = textValue(formData, "product_type") || "goods";
  if (product_name.length < 2 || !["goods","service"].includes(product_type) || sale_price < 0 || cost_price < 0 || tax_rate < 0 || tax_rate > 100 || reorder_level < 0) {
    throw new Error("راجع بيانات الصنف والأسعار والضريبة.");
  }
  let category_id: string | null = null;
  const category_name = textValue(formData, "category_name");
  if (category_name) {
    const { data: category, error: categoryError } = await supabase.from("erp_product_categories").upsert({ category_name }, { onConflict: "category_name" }).select("id").single();
    if (categoryError || !category) throw new Error("تعذر حفظ تصنيف الصنف.");
    category_id = category.id;
  }
  const { error } = await supabase.from("erp_products").insert({
    product_name,
    barcode: textValue(formData, "barcode") || null,
    category_id,
    product_type,
    unit_name: textValue(formData, "unit_name") || "قطعة",
    sale_price,
    cost_price,
    tax_rate,
    is_taxable: formData.get("is_taxable") === "on",
    reorder_level
  });
  if (error) throw new Error("تعذر حفظ الصنف: " + error.message);
  revalidatePath("/admin/inventory");
  revalidatePath("/admin/sales");
  revalidatePath("/admin/purchases");
}

export async function postErpSalesInvoice(formData: FormData) {
  const { supabase } = await adminContext();
  const customer_id = textValue(formData, "customer_id");
  const warehouse_id = textValue(formData, "warehouse_id");
  if (!customer_id || !warehouse_id) throw new Error("اختر العميل والمخزن.");
  const items = parseItems(formData, "unit_price");
  const { data, error } = await supabase.rpc("erp_post_sales_invoice", {
    p_customer_id: customer_id,
    p_warehouse_id: warehouse_id,
    p_invoice_date: textValue(formData, "document_date") || null,
    p_due_date: textValue(formData, "due_date") || null,
    p_notes: textValue(formData, "notes") || null,
    p_items: items
  });
  if (error) throw new Error("تعذر ترحيل فاتورة البيع: " + error.message);
  const project_id = textValue(formData, "project_id") || null;
  if (data?.[0]?.invoice_id) {
    const { error: projectError } = await supabase.from("erp_sales_invoices").update({ project_id }).eq("id", data[0].invoice_id);
    if (projectError) throw new Error("تم إنشاء الفاتورة لكن تعذر ربطها بالمشروع: " + projectError.message);
  }
  revalidatePath("/admin/sales");
  revalidatePath("/admin/inventory");
  revalidatePath("/admin/accounting");
  redirect("/admin/sales?created=" + encodeURIComponent(data?.[0]?.invoice_code ?? "1"));
}

export async function postErpPurchaseBill(formData: FormData) {
  const { supabase } = await adminContext();
  const supplier_id = textValue(formData, "supplier_id");
  const warehouse_id = textValue(formData, "warehouse_id");
  if (!supplier_id || !warehouse_id) throw new Error("اختر المورد والمخزن.");
  const items = parseItems(formData, "unit_cost");
  const { data, error } = await supabase.rpc("erp_post_purchase_bill", {
    p_supplier_id: supplier_id,
    p_warehouse_id: warehouse_id,
    p_supplier_invoice_number: textValue(formData, "supplier_invoice_number") || null,
    p_bill_date: textValue(formData, "document_date") || null,
    p_due_date: textValue(formData, "due_date") || null,
    p_notes: textValue(formData, "notes") || null,
    p_items: items
  });
  if (error) throw new Error("تعذر ترحيل فاتورة الشراء: " + error.message);
  const project_id = textValue(formData, "project_id") || null;
  if (data?.[0]?.bill_id) {
    const { error: projectError } = await supabase.from("erp_purchase_bills").update({ project_id }).eq("id", data[0].bill_id);
    if (projectError) throw new Error("تم إنشاء الفاتورة لكن تعذر ربطها بالمشروع: " + projectError.message);
  }
  revalidatePath("/admin/purchases");
  revalidatePath("/admin/inventory");
  revalidatePath("/admin/accounting");
  redirect("/admin/purchases?created=" + encodeURIComponent(data?.[0]?.bill_code ?? "1"));
}


export async function createErpSalesQuote(formData: FormData) {
  const { supabase } = await adminContext();
  const items = parseItems(formData, "unit_price");
  const { data, error } = await supabase.rpc("erp_create_sales_quote", {
    p_customer_id: textValue(formData, "customer_id"),
    p_quote_date: textValue(formData, "document_date") || null,
    p_valid_until: textValue(formData, "valid_until") || null,
    p_notes: textValue(formData, "notes") || null,
    p_items: items
  });
  if (error) throw new Error("تعذر إنشاء عرض السعر: " + error.message);
  revalidatePath("/admin/sales");
  redirect("/admin/sales?quote=" + encodeURIComponent(data?.[0]?.quote_code ?? "1"));
}

export async function createErpPurchaseOrder(formData: FormData) {
  const { supabase } = await adminContext();
  const items = parseItems(formData, "unit_cost");
  const { data, error } = await supabase.rpc("erp_create_purchase_order", {
    p_supplier_id: textValue(formData, "supplier_id"),
    p_warehouse_id: textValue(formData, "warehouse_id"),
    p_order_date: textValue(formData, "document_date") || null,
    p_expected_date: textValue(formData, "expected_date") || null,
    p_notes: textValue(formData, "notes") || null,
    p_items: items
  });
  if (error) throw new Error("تعذر إنشاء أمر الشراء: " + error.message);
  revalidatePath("/admin/purchases");
  redirect("/admin/purchases?order=" + encodeURIComponent(data?.[0]?.order_code ?? "1"));
}

export async function createErpManualJournal(formData: FormData) {
  const { supabase } = await adminContext();
  const raw = textValue(formData, "lines_json");
  let lines: unknown;
  try { lines = JSON.parse(raw); } catch { throw new Error("بيانات القيد غير صحيحة."); }
  if (!Array.isArray(lines) || lines.length < 2 || lines.length > 100) throw new Error("القيد يحتاج سطرين على الأقل.");
  const { data, error } = await supabase.rpc("erp_create_manual_journal", {
    p_entry_date: textValue(formData, "entry_date") || null,
    p_description: textValue(formData, "description"),
    p_lines: lines
  });
  if (error) throw new Error("تعذر ترحيل القيد: " + error.message);
  revalidatePath("/admin/accounting");
  redirect("/admin/accounting?journal=" + encodeURIComponent(data?.[0]?.journal_code ?? "1"));
}


export async function postErpCashTransaction(formData: FormData) {
  const { supabase } = await adminContext();
  const transaction_type = textValue(formData, "transaction_type");
  const { data, error } = await supabase.rpc("erp_post_cash_transaction", {
    p_type: transaction_type,
    p_party_id: textValue(formData, "party_id"),
    p_cash_account_id: textValue(formData, "cash_account_id"),
    p_date: textValue(formData, "transaction_date") || null,
    p_amount: numberValue(formData, "amount"),
    p_notes: textValue(formData, "notes") || null
  });
  if (error) throw new Error("تعذر ترحيل سند القبض/الصرف: " + error.message);
  revalidatePath("/admin/accounting");
  redirect("/admin/accounting?cash=" + encodeURIComponent(data?.[0]?.transaction_code ?? "1"));
}

export async function createErpStockTransfer(formData: FormData) {
  const { supabase } = await adminContext();
  const raw = textValue(formData, "items_json");
  let parsed: unknown;
  try { parsed = JSON.parse(raw); } catch { throw new Error("بيانات التحويل غير صحيحة."); }
  if (!Array.isArray(parsed) || parsed.length < 1 || parsed.length > 50) throw new Error("أضف صنفًا واحدًا على الأقل للتحويل.");
  const items = parsed.map((item: any) => {
    const product_id = String(item.product_id ?? "");
    const quantity = Number(item.quantity);
    if (!/^[0-9a-f-]{36}$/i.test(product_id) || !Number.isFinite(quantity) || quantity <= 0) throw new Error("راجع الصنف والكمية.");
    return { product_id, quantity };
  });
  const { data, error } = await supabase.rpc("erp_create_stock_transfer", {
    p_source_warehouse: textValue(formData, "source_warehouse_id"),
    p_destination_warehouse: textValue(formData, "destination_warehouse_id"),
    p_transfer_date: textValue(formData, "transfer_date") || null,
    p_notes: textValue(formData, "notes") || null,
    p_items: items
  });
  if (error) throw new Error("تعذر تنفيذ التحويل المخزني: " + error.message);
  revalidatePath("/admin/inventory");
  redirect("/admin/inventory?transfer=" + encodeURIComponent(data?.[0]?.transfer_code ?? "1"));
}


export async function convertErpSalesQuoteToInvoice(formData: FormData) {
  const { supabase } = await adminContext();
  const project_id = textValue(formData, "project_id") || null;
  const { data, error } = await supabase.rpc("erp_convert_sales_quote_to_invoice", {
    p_quote_id: textValue(formData, "quote_id"),
    p_warehouse_id: textValue(formData, "warehouse_id"),
    p_due_date: textValue(formData, "due_date") || null
  });
  if (error) throw new Error("تعذر تحويل عرض السعر إلى فاتورة: " + error.message);
  if (data?.[0]?.invoice_id) {
    const { error: projectError } = await supabase.from("erp_sales_invoices").update({ project_id }).eq("id", data[0].invoice_id);
    if (projectError) throw new Error("تم إنشاء الفاتورة لكن تعذر ربطها بالمشروع: " + projectError.message);
  }
  revalidatePath("/admin/sales");
  revalidatePath("/admin/inventory");
  revalidatePath("/admin/accounting");
  redirect("/admin/sales?created=" + encodeURIComponent(data?.[0]?.invoice_code ?? "1"));
}

export async function convertErpPurchaseOrderToBill(formData: FormData) {
  const { supabase } = await adminContext();
  const project_id = textValue(formData, "project_id") || null;
  const { data, error } = await supabase.rpc("erp_convert_purchase_order_to_bill", {
    p_order_id: textValue(formData, "order_id"),
    p_supplier_invoice_number: textValue(formData, "supplier_invoice_number") || null,
    p_bill_date: textValue(formData, "bill_date") || null,
    p_due_date: textValue(formData, "due_date") || null
  });
  if (error) throw new Error("تعذر استلام أمر الشراء وتحويله إلى فاتورة: " + error.message);
  if (data?.[0]?.bill_id) {
    const { error: projectError } = await supabase.from("erp_purchase_bills").update({ project_id }).eq("id", data[0].bill_id);
    if (projectError) throw new Error("تم إنشاء الفاتورة لكن تعذر ربطها بالمشروع: " + projectError.message);
  }
  revalidatePath("/admin/purchases");
  revalidatePath("/admin/inventory");
  revalidatePath("/admin/accounting");
  redirect("/admin/purchases?created=" + encodeURIComponent(data?.[0]?.bill_code ?? "1"));
}
