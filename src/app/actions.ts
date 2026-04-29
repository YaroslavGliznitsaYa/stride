"use server";

import { revalidatePath } from "next/cache";
import { redirect } from "next/navigation";
import * as db from "../lib/db";

function parseWeight(raw: FormDataEntryValue | null): number | null {
  if (raw == null || raw === "") return null;
  const n = Number(raw);
  if (!Number.isFinite(n)) return null;
  const clamped = Math.max(0, Math.min(100, Math.round(n)));
  return clamped === 0 ? null : clamped;
}

function parsePriority(raw: FormDataEntryValue | null): 0 | 1 | 2 | 3 {
  const n = Number(raw ?? 0);
  if (n === 1 || n === 2 || n === 3) return n;
  return 0;
}

function revalidateAll(projectId?: number) {
  revalidatePath("/");
  revalidatePath("/stats");
  if (projectId) revalidatePath(`/projects/${projectId}`);
}

export async function createProjectAction(formData: FormData) {
  const name = String(formData.get("name") ?? "").trim();
  const color = String(formData.get("color") ?? "blue");
  if (!name) return;
  const id = db.createProject(name, color, null);
  revalidateAll();
  redirect(`/projects/${id}`);
}

export async function renameProjectAction(formData: FormData) {
  const id = Number(formData.get("id"));
  const name = String(formData.get("name") ?? "").trim();
  if (!id || !name) return;
  db.renameProject(id, name);
  revalidateAll(id);
}

export async function setProjectColorAction(formData: FormData) {
  const id = Number(formData.get("id"));
  const color = String(formData.get("color") ?? "blue");
  if (!id) return;
  db.setProjectColor(id, color);
  revalidateAll(id);
}

export async function setProjectIconAction(formData: FormData) {
  const id = Number(formData.get("id"));
  const icon = String(formData.get("icon") ?? "").trim() || null;
  if (!id) return;
  db.setProjectIcon(id, icon);
  revalidateAll(id);
}

export async function completeProjectAction(formData: FormData) {
  const id = Number(formData.get("id"));
  if (!id) return;
  db.completeProject(id);
  revalidateAll(id);
}

export async function reopenProjectAction(formData: FormData) {
  const id = Number(formData.get("id"));
  if (!id) return;
  db.reopenProject(id);
  revalidateAll(id);
}

export async function deleteProjectAction(formData: FormData) {
  const id = Number(formData.get("id"));
  if (!id) return;
  db.deleteProject(id);
  revalidateAll();
  redirect("/");
}

export async function createTaskAction(formData: FormData) {
  const projectId = Number(formData.get("project_id"));
  const title = String(formData.get("title") ?? "").trim();
  const weight = parseWeight(formData.get("weight"));
  const priority = parsePriority(formData.get("priority"));
  const forToday = formData.get("for_today") === "1";
  if (!projectId || !title) return;
  db.createTask(projectId, title, weight, priority, forToday);
  revalidateAll(projectId);
}

export async function toggleTaskAction(formData: FormData) {
  const id = Number(formData.get("id"));
  const projectId = Number(formData.get("project_id"));
  if (!id) return;
  db.toggleTask(id);
  revalidateAll(projectId || undefined);
}

export async function deleteTaskAction(formData: FormData) {
  const id = Number(formData.get("id"));
  const projectId = Number(formData.get("project_id"));
  if (!id) return;
  db.deleteTask(id);
  revalidateAll(projectId || undefined);
}

export async function updateTaskAction(formData: FormData) {
  const id = Number(formData.get("id"));
  const projectId = Number(formData.get("project_id"));
  const title = String(formData.get("title") ?? "").trim();
  const weight = parseWeight(formData.get("weight"));
  if (!id || !title) return;
  db.updateTask(id, title, weight);
  revalidateAll(projectId || undefined);
}

export async function setTaskPriorityAction(formData: FormData) {
  const id = Number(formData.get("id"));
  const projectId = Number(formData.get("project_id"));
  const priority = parsePriority(formData.get("priority"));
  if (!id) return;
  db.setTaskPriority(id, priority);
  revalidateAll(projectId || undefined);
}

export async function toggleTodayAction(formData: FormData) {
  const id = Number(formData.get("id"));
  const projectId = Number(formData.get("project_id"));
  const on = formData.get("on") === "1";
  if (!id) return;
  db.flagToday(id, on);
  revalidateAll(projectId || undefined);
}

export async function rollToTodayAction(formData: FormData) {
  const id = Number(formData.get("id"));
  const projectId = Number(formData.get("project_id"));
  if (!id) return;
  db.rollToToday(id);
  revalidateAll(projectId || undefined);
}
