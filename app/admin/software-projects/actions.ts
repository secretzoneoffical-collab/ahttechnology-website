"use server";

import { revalidatePath } from "next/cache";
import { redirect } from "next/navigation";
import { requireAdmin } from "@/lib/auth/require-admin";

function textValue(value: FormDataEntryValue | null, max: number, required = false) {
  const valueText = String(value ?? "").trim();
  if (required && !valueText) throw new Error("A required field is missing.");
  if (valueText.length > max) throw new Error("A field exceeds its allowed length.");
  return valueText;
}

function slugify(value: string) {
  const slug = value.toLowerCase()
    .normalize("NFKD")
    .replace(/[\u0300-\u036f]/g, "")
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/^-|-$/g, "")
    .slice(0, 90);
  return slug;
}

function revalidateProjectViews(id?: string) {
  revalidatePath("/admin/software-projects");
  revalidatePath("/software-projects");
  if (id) revalidatePath("/admin/software-projects/" + id);
}

export async function createSoftwareProject(formData: FormData) {
  const { supabase, user } = await requireAdmin();
  const projectKind = textValue(formData.get("project_kind"), 30, true);
  const name = textValue(formData.get("name"), 160, true);
  const summary = textValue(formData.get("summary"), 500, true);
  const description = textValue(formData.get("description"), 8000) || null;
  const category = textValue(formData.get("category"), 60, true);
  const customerId = textValue(formData.get("customer_id"), 64) || null;
  const startDate = textValue(formData.get("start_date"), 10) || null;
  const targetDate = textValue(formData.get("target_date"), 10) || null;
  const techStack = textValue(formData.get("tech_stack"), 1000)
    .split(",").map((item) => item.trim()).filter(Boolean).slice(0, 20);
  const budgetRaw = textValue(formData.get("budget"), 30);
  const budget = budgetRaw ? Number(budgetRaw) : null;
  const slug = slugify(textValue(formData.get("slug"), 120) || name) || "software-project-" + crypto.randomUUID().slice(0, 8);
  const isPublished = formData.get("is_published") === "on";

  if (!["aht_product", "client_project"].includes(projectKind)) throw new Error("Invalid project type.");
  if ((projectKind === "client_project" && !customerId) || (projectKind === "aht_product" && customerId)) {
    throw new Error("Choose a customer only for client projects.");
  }
  if (startDate && targetDate && targetDate < startDate) throw new Error("Target date must not be before the start date.");
  if (budget !== null && (!Number.isFinite(budget) || budget < 0)) throw new Error("Invalid project budget.");

  const { data, error } = await supabase.from("software_projects").insert({
    project_kind: projectKind,
    customer_id: customerId,
    name,
    slug,
    category,
    summary,
    description,
    start_date: startDate,
    target_date: targetDate,
    tech_stack: techStack,
    budget,
    is_published: isPublished,
    created_by: user.id
  }).select("id").single();

  if (error || !data) {
    if (error?.code === "23505") throw new Error("This project URL is already in use. Change the project slug.");
    throw new Error("Unable to create the software project.");
  }

  revalidateProjectViews(data.id);
  redirect("/admin/software-projects/" + data.id);
}

export async function updateSoftwareProject(formData: FormData) {
  const { supabase } = await requireAdmin();
  const id = textValue(formData.get("id"), 64, true);
  const name = textValue(formData.get("name"), 160, true);
  const summary = textValue(formData.get("summary"), 500, true);
  const description = textValue(formData.get("description"), 8000) || null;
  const category = textValue(formData.get("category"), 60, true);
  const status = textValue(formData.get("status"), 30, true);
  const progress = Number(formData.get("progress_percent"));
  const startDate = textValue(formData.get("start_date"), 10) || null;
  const targetDate = textValue(formData.get("target_date"), 10) || null;
  const techStack = textValue(formData.get("tech_stack"), 1000)
    .split(",").map((item) => item.trim()).filter(Boolean).slice(0, 20);
  const coverImageUrl = textValue(formData.get("cover_image_url"), 1000) || null;
  const budgetRaw = textValue(formData.get("budget"), 30);
  const actualCost = Number(textValue(formData.get("actual_cost"), 30) || 0);
  const budget = budgetRaw ? Number(budgetRaw) : null;
  const slug = slugify(textValue(formData.get("slug"), 120) || name) || "software-project-" + crypto.randomUUID().slice(0, 8);
  const isPublished = formData.get("is_published") === "on";

  if (!["planned","in_progress","on_hold","testing","ready","delivered","cancelled"].includes(status)) throw new Error("Invalid project status.");
  if (!Number.isInteger(progress) || progress < 0 || progress > 100) throw new Error("Progress must be between 0 and 100.");
  if (startDate && targetDate && targetDate < startDate) throw new Error("Target date must not be before the start date.");
  if ((budget !== null && (!Number.isFinite(budget) || budget < 0)) || !Number.isFinite(actualCost) || actualCost < 0) throw new Error("Invalid project costs.");

  const { error } = await supabase.from("software_projects").update({
    name, slug, summary, description, category, status, progress_percent: progress,
    start_date: startDate, target_date: targetDate, tech_stack: techStack,
    cover_image_url: coverImageUrl, budget, actual_cost: actualCost,
    is_published: isPublished,
    completed_at: status === "delivered" ? new Date().toISOString() : null,
    updated_at: new Date().toISOString()
  }).eq("id", id);

  if (error) {
    if (error.code === "23505") throw new Error("This project URL is already in use.");
    throw new Error("Unable to update this software project.");
  }
  revalidateProjectViews(id);
}

export async function createSoftwareProjectTask(formData: FormData) {
  const { supabase, user } = await requireAdmin();
  const projectId = textValue(formData.get("project_id"), 64, true);
  const title = textValue(formData.get("title"), 180, true);
  const description = textValue(formData.get("description"), 3000) || null;
  const taskType = textValue(formData.get("task_type"), 20, true);
  const priority = textValue(formData.get("priority"), 20, true);
  const dueDate = textValue(formData.get("due_date"), 10) || null;
  const assignedTo = textValue(formData.get("assigned_to"), 64) || null;
  const estimatedRaw = textValue(formData.get("estimated_hours"), 20);
  const estimatedHours = estimatedRaw ? Number(estimatedRaw) : null;

  if (!["task","bug"].includes(taskType) || !["low","normal","high","urgent"].includes(priority)) throw new Error("Invalid task type or priority.");
  if (estimatedHours !== null && (!Number.isFinite(estimatedHours) || estimatedHours < 0)) throw new Error("Invalid estimated hours.");
  if (assignedTo) {
    const { data: staff } = await supabase.from("profiles").select("id,role,status").eq("id", assignedTo).maybeSingle();
    if (!staff || staff.role !== "staff" || staff.status !== "active") throw new Error("Choose an active staff account.");
  }

  const { error } = await supabase.from("software_project_tasks").insert({
    project_id: projectId, title, description, task_type: taskType,
    priority, due_date: dueDate, assigned_to: assignedTo,
    estimated_hours: estimatedHours, created_by: user.id
  });
  if (error) throw new Error("Unable to add this task.");
  revalidateProjectViews(projectId);
}

export async function updateSoftwareProjectTask(formData: FormData) {
  const { supabase } = await requireAdmin();
  const id = textValue(formData.get("id"), 64, true);
  const projectId = textValue(formData.get("project_id"), 64, true);
  const status = textValue(formData.get("status"), 30, true);
  const actualHours = Number(textValue(formData.get("actual_hours"), 20) || 0);
  if (!["backlog","todo","in_progress","blocked","in_review","done","cancelled"].includes(status)) throw new Error("Invalid task status.");
  if (!Number.isFinite(actualHours) || actualHours < 0) throw new Error("Invalid actual hours.");

  const { error } = await supabase.from("software_project_tasks").update({
    status, actual_hours: actualHours,
    completed_at: status === "done" ? new Date().toISOString() : null,
    updated_at: new Date().toISOString()
  }).eq("id", id).eq("project_id", projectId);
  if (error) throw new Error("Unable to update task.");
  revalidateProjectViews(projectId);
}
