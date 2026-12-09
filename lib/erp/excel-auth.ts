/* eslint-disable @typescript-eslint/no-explicit-any */
import { createClient } from "@/lib/supabase/server";

export async function requireErpExcelAdmin() {
  const supabase = await createClient();
  const { data: { user }, error } = await supabase.auth.getUser();
  if (error || !user) return { error: "يجب تسجيل الدخول أولًا.", status: 401 as const };
  const { data: profile } = await supabase.from("profiles").select("role,status").eq("id", user.id).maybeSingle();
  if (!profile || profile.role !== "admin" || profile.status !== "active") return { error: "ليس لديك صلاحية تنفيذ العملية.", status: 403 as const };
  return { supabase: supabase as any, user };
}