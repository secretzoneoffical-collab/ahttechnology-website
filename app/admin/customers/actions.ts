"use server";

import { revalidatePath } from "next/cache";
import { redirect } from "next/navigation";
import { createClient } from "@/lib/supabase/server";

async function requireActiveAdmin() {
  const supabase = await createClient();
  const { data: { user }, error } = await supabase.auth.getUser();
  if (error || !user) redirect("/login?next=/admin/customers");

  const { data: profile } = await supabase
    .from("profiles")
    .select("role, status")
    .eq("id", user.id)
    .maybeSingle();

  if (!profile || profile.role !== "admin" || profile.status !== "active") {
    redirect("/dashboard");
  }
  return supabase;
}

export async function createCustomerFromRequest(formData: FormData) {
  const requestId = String(formData.get("request_id") ?? "");
  if (!/^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i.test(requestId)) {
    throw new Error("Invalid request identifier.");
  }

  const supabase = await requireActiveAdmin();
  const { data: request, error: requestError } = await supabase
    .from("service_requests")
    .select("id, full_name, email, phone, company, customer_id")
    .eq("id", requestId)
    .maybeSingle();

  if (requestError || !request) throw new Error("Service request not found.");
  if (request.customer_id) redirect("/admin/customers/" + request.customer_id);

  let customerId: string | null = null;
  const { data: existing } = await supabase
    .from("customers")
    .select("id")
    .ilike("email", request.email)
    .limit(1)
    .maybeSingle();

  if (existing) {
    customerId = existing.id;
  } else {
    const { data: created, error: createError } = await supabase
      .from("customers")
      .insert({
        customer_type: request.company ? "company" : "individual",
        full_name: request.full_name,
        company_name: request.company,
        email: request.email,
        phone: request.phone,
        status: "prospect",
        source: "website"
      })
      .select("id")
      .single();

    if (createError || !created) {
      const { data: duplicate } = await supabase
        .from("customers")
        .select("id")
        .ilike("email", request.email)
        .limit(1)
        .maybeSingle();
      if (!duplicate) throw new Error("Unable to create customer record.");
      customerId = duplicate.id;
    } else {
      customerId = created.id;
    }
  }

  const { error: linkError } = await supabase
    .from("service_requests")
    .update({ customer_id: customerId })
    .eq("id", request.id);

  if (linkError || !customerId) throw new Error("Customer was created but the request could not be linked.");
  revalidatePath("/admin");
  revalidatePath("/admin/requests");
  revalidatePath("/admin/customers");
  redirect("/admin/customers/" + customerId + "?created=1");
}

export async function updateCustomer(formData: FormData) {
  const customerId = String(formData.get("customer_id") ?? "");
  const customerType = String(formData.get("customer_type") ?? "");
  const fullName = String(formData.get("full_name") ?? "").trim();
  const companyName = String(formData.get("company_name") ?? "").trim();
  const email = String(formData.get("email") ?? "").trim().toLowerCase();
  const phone = String(formData.get("phone") ?? "").trim();
  const alternatePhone = String(formData.get("alternate_phone") ?? "").trim();
  const taxNumber = String(formData.get("tax_number") ?? "").trim();
  const address = String(formData.get("address") ?? "").trim();
  const status = String(formData.get("status") ?? "");
  const notes = String(formData.get("notes") ?? "").trim();
  const uuid = /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i;

  if (!uuid.test(customerId)
      || !["individual", "company"].includes(customerType)
      || fullName.length < 2 || fullName.length > 160
      || (customerType === "company" && companyName.length < 2)
      || (email && !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email))
      || email.length > 255
      || phone.length < 7 || phone.length > 30
      || alternatePhone.length > 30 || taxNumber.length > 100
      || address.length > 1000
      || !["prospect", "active", "inactive"].includes(status)
      || notes.length > 5000) {
    throw new Error("Invalid customer details.");
  }

  const supabase = await requireActiveAdmin();
  if (email) {
    const { data: duplicate, error: duplicateError } = await supabase
      .from("customers").select("id").ilike("email", email).neq("id", customerId).limit(1).maybeSingle();
    if (duplicateError) throw new Error("Unable to validate customer email.");
    if (duplicate) throw new Error("This email is already assigned to another customer.");
  }

  const { error } = await supabase.from("customers").update({
    customer_type: customerType,
    full_name: fullName,
    company_name: customerType === "company" ? companyName : null,
    email: email || null,
    phone,
    alternate_phone: alternatePhone || null,
    tax_number: taxNumber || null,
    address: address || null,
    status,
    notes: notes || null,
    updated_at: new Date().toISOString()
  }).eq("id", customerId);

  if (error) throw new Error("Unable to update customer.");
  revalidatePath("/admin/customers");
  revalidatePath("/admin/customers/" + customerId);
  redirect("/admin/customers/" + customerId + "?updated=1");
}

export async function linkCustomerAccount(formData: FormData) {
  const customerId = String(formData.get("customer_id") ?? "");
  const userId = String(formData.get("user_id") ?? "");
  const uuid = /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i;
  if (!uuid.test(customerId) || !uuid.test(userId)) throw new Error("Invalid customer or user identifier.");
  const supabase = await requireActiveAdmin();
  const { data: profile, error: profileError } = await supabase.from("profiles").select("id, role, status").eq("id", userId).maybeSingle();
  if (profileError || !profile || profile.role !== "customer" || profile.status !== "active") {
    throw new Error("Only active customer accounts can be linked.");
  }
  const { error } = await supabase.from("customer_users").insert({ customer_id: customerId, user_id: userId });
  if (error) throw new Error("Unable to link account. It may already be linked to another customer.");
  revalidatePath("/admin/customers/" + customerId);
  revalidatePath("/dashboard");
  redirect("/admin/customers/" + customerId + "?linked=1");
}

export async function unlinkCustomerAccount(formData: FormData) {
  const customerId = String(formData.get("customer_id") ?? "");
  const userId = String(formData.get("user_id") ?? "");
  const uuid = /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i;
  if (!uuid.test(customerId) || !uuid.test(userId)) throw new Error("Invalid customer or user identifier.");
  const supabase = await requireActiveAdmin();
  const { error } = await supabase.from("customer_users").delete().eq("customer_id", customerId).eq("user_id", userId);
  if (error) throw new Error("Unable to unlink customer account.");
  revalidatePath("/admin/customers/" + customerId);
  revalidatePath("/dashboard");
  redirect("/admin/customers/" + customerId + "?unlinked=1");
}


export async function createCustomerManually(formData: FormData) {
  const customerType = String(formData.get("customer_type") ?? "individual");
  const fullName = String(formData.get("full_name") ?? "").trim();
  const companyName = String(formData.get("company_name") ?? "").trim();
  const email = String(formData.get("email") ?? "").trim().toLowerCase();
  const phone = String(formData.get("phone") ?? "").trim();
  const alternatePhone = String(formData.get("alternate_phone") ?? "").trim();
  const taxNumber = String(formData.get("tax_number") ?? "").trim();
  const address = String(formData.get("address") ?? "").trim();
  const notes = String(formData.get("notes") ?? "").trim();

  if (!["individual", "company"].includes(customerType)
      || fullName.length < 2 || fullName.length > 160
      || (customerType === "company" && companyName.length < 2)
      || (email && !/^[^\\s@]+@[^\\s@]+\\.[^\\s@]+$/.test(email))
      || email.length > 255
      || phone.length < 7 || phone.length > 30
      || alternatePhone.length > 30 || taxNumber.length > 100
      || address.length > 1000 || notes.length > 5000) {
    redirect("/admin/customers?create_error=invalid");
  }

  const supabase = await requireActiveAdmin();

  if (email) {
    const { data: duplicate, error: duplicateError } = await supabase
      .from("customers")
      .select("id")
      .ilike("email", email)
      .limit(1)
      .maybeSingle();
    if (duplicateError) redirect("/admin/customers?create_error=failed");
    if (duplicate) redirect("/admin/customers?create_error=duplicate");
  }

  const { data: customer, error } = await supabase
    .from("customers")
    .insert({
      customer_type: customerType,
      full_name: fullName,
      company_name: customerType === "company" ? companyName : null,
      email: email || null,
      phone,
      alternate_phone: alternatePhone || null,
      tax_number: taxNumber || null,
      address: address || null,
      notes: notes || null,
      status: "prospect",
      source: "manual"
    })
    .select("id")
    .single();

  if (error || !customer) {
    redirect("/admin/customers?create_error=failed");
  }

  revalidatePath("/admin");
  revalidatePath("/admin/customers");
  redirect("/admin/customers?created=1");
}
