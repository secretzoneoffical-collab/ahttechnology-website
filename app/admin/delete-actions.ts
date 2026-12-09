"use server";

import { revalidatePath } from "next/cache";
import { redirect } from "next/navigation";
import { requireAdmin } from "@/lib/auth/require-admin";

const uuid = /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i;

function idFrom(formData: FormData, key: string) {
  const value = String(formData.get(key) ?? "");
  if (!uuid.test(value)) throw new Error("Invalid record identifier.");
  return value;
}

export async function deleteCustomerRecord(formData: FormData) {
  const customerId = idFrom(formData, "record_id");
  const { supabase } = await requireAdmin();
  const { error } = await supabase.from("customers").delete().eq("id", customerId);
  if (error) {
    if (error.code === "23503") redirect("/admin/customers?delete_error=related");
    redirect("/admin/customers?delete_error=failed");
  }
  revalidatePath("/admin/customers");
  revalidatePath("/admin/requests");
  revalidatePath("/admin/projects");
}

export async function deleteServiceRequestRecord(formData: FormData) {
  const requestId = idFrom(formData, "record_id");
  const { supabase } = await requireAdmin();
  const { error } = await supabase.from("service_requests").delete().eq("id", requestId);
  if (error) throw new Error("تعذر حذف طلب الخدمة.");
  revalidatePath("/admin/requests");
  revalidatePath("/admin");
}

export async function deleteUserAccountRecord(formData: FormData) {
  const userId = idFrom(formData, "record_id");
  const { supabase, user } = await requireAdmin();
  if (user.id === userId) throw new Error("لا يمكنك حذف حسابك الحالي.");
  const db = supabase as any;
  const { error } = await db.rpc("admin_delete_user_account", { target_user_id: userId });
  if (error) throw new Error("تعذر حذف الحساب. تأكد من عدم وجود ملفات أو تحديثات مشاريع مرتبطة به، وحاول بعد معالجة الارتباطات.");
  revalidatePath("/admin/users");
  revalidatePath("/admin/team");
  revalidatePath("/admin/projects");
}

export async function deleteProjectRecord(formData: FormData) {
  const projectId = idFrom(formData, "record_id");
  const { supabase } = await requireAdmin();
  const { data: files } = await supabase.from("project_files").select("storage_path").eq("project_id", projectId);
  const { error } = await supabase.from("projects").delete().eq("id", projectId);
  if (error) throw new Error("تعذر حذف المشروع.");
  const paths = (files ?? []).map((file) => file.storage_path).filter(Boolean);
  if (paths.length) await supabase.storage.from("aht-project-files").remove(paths);
  revalidatePath("/admin/projects");
  revalidatePath("/admin");
  revalidatePath("/dashboard");
}

export async function deleteProjectChildRecord(formData: FormData) {
  const recordId = idFrom(formData, "record_id");
  const projectId = idFrom(formData, "project_id");
  const kind = String(formData.get("kind") ?? "");
  const { supabase } = await requireAdmin();

  if (kind === "task" || kind === "stage" || kind === "update" || kind === "team") {
    const table = kind === "task" ? "project_tasks" : kind === "stage" ? "project_stages" : kind === "update" ? "project_updates" : "project_team";
    const key = kind === "team" ? "user_id" : "id";
    const db = supabase as any;
    const { error } = await db.from(table).delete().eq(key, recordId).eq("project_id", projectId);
    if (error) throw new Error("تعذر حذف السجل المرتبط بالمشروع.");
  } else if (kind === "file") {
    const { data: file } = await supabase.from("project_files").select("storage_path").eq("id", recordId).eq("project_id", projectId).maybeSingle();
    const { error } = await supabase.from("project_files").delete().eq("id", recordId).eq("project_id", projectId);
    if (error) throw new Error("تعذر حذف ملف المشروع.");
    if (file?.storage_path) await supabase.storage.from("aht-project-files").remove([file.storage_path]);
  } else {
    throw new Error("Unsupported record type.");
  }

  revalidatePath("/admin/projects/" + projectId);
  revalidatePath("/dashboard");
}
