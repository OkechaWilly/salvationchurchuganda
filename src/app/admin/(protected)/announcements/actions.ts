"use server";

import { revalidatePath } from "next/cache";
import { redirect } from "next/navigation";
import { createClient } from "@/lib/supabase/server";

type Status = "draft" | "published";

function field(formData: FormData, key: string, max: number) {
  const value = formData.get(key);
  return typeof value === "string" ? value.trim().slice(0, max) : "";
}

function slugify(value: string) {
  return value.normalize("NFKD").replace(/[\u0300-\u036f]/g, "").toLowerCase()
    .replace(/[^a-z0-9]+/g, "-").replace(/^-|-$/g, "").slice(0, 90);
}

function kampalaDate(value: string) {
  if (!value) return null;
  if (!/^\d{4}-\d{2}-\d{2}T\d{2}:\d{2}$/.test(value)) return undefined;
  const date = new Date(value + ":00+03:00");
  return Number.isNaN(date.getTime()) ? undefined : date.toISOString();
}

async function getWriter() {
  const supabase = await createClient();
  const { data: claims, error } = await supabase.auth.getClaims();
  const userId = claims?.claims.sub;
  if (error || !userId) redirect("/admin/login");
  const { data: profile } = await supabase.from("staff_profiles")
    .select("role, is_active").eq("id", userId).maybeSingle();
  if (!profile?.is_active || (profile.role !== "admin" && profile.role !== "editor")) {
    redirect("/admin?error=read-only");
  }
  return { supabase, userId };
}

function parse(formData: FormData) {
  const title = field(formData, "title", 140);
  const slug = slugify(field(formData, "slug", 90) || title);
  const body = field(formData, "body", 16000);
  const type = field(formData, "announcement_type", 30);
  const status = field(formData, "status", 20);
  const startsAt = kampalaDate(field(formData, "starts_at", 16));
  const endsAt = kampalaDate(field(formData, "ends_at", 16));
  if (!title || !slug || !body || !["general", "service_change", "ministry", "visiting_minister", "community", "notice"].includes(type)) return null;
  if (status !== "draft" && status !== "published") return null;
  if (startsAt === undefined || endsAt === undefined) return null;
  if (startsAt && endsAt && new Date(endsAt) <= new Date(startsAt)) return null;
  return { title, slug, body, announcement_type: type, starts_at: startsAt, ends_at: endsAt, status: status as Status };
}

export async function createAnnouncement(formData: FormData) {
  const values = parse(formData);
  if (!values) redirect("/admin/announcements/new?error=details");
  const { supabase, userId } = await getWriter();
  const { error } = await supabase.from("announcements").insert({
    ...values,
    published_at: values.status === "published" ? new Date().toISOString() : null,
    created_by: userId,
    updated_by: userId,
  });
  if (error) redirect(error.code === "23505" ? "/admin/announcements/new?error=slug" : "/admin/announcements/new?error=save");
  revalidatePath("/admin/announcements");
  revalidatePath("/announcements");
  redirect("/admin/announcements?created=1");
}

export async function updateAnnouncement(formData: FormData) {
  const id = field(formData, "id", 36);
  if (!/^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i.test(id)) redirect("/admin/announcements?error=invalid");
  const values = parse(formData);
  if (!values) redirect(`/admin/announcements/${id}/edit?error=details`);
  const { supabase, userId } = await getWriter();
  const { data: existing } = await supabase.from("announcements").select("published_at,image_path").eq("id", id).maybeSingle();
  if (!existing) redirect("/admin/announcements?error=missing");
  const { error } = await supabase.from("announcements").update({
    ...values,
    published_at: values.status === "published" ? existing.published_at ?? new Date().toISOString() : existing.published_at,
    updated_by: userId,
  }).eq("id", id);
  if (error) redirect(error.code === "23505" ? `/admin/announcements/${id}/edit?error=slug` : `/admin/announcements/${id}/edit?error=save`);
  if (existing.image_path) {
    await supabase.from("media_assets").update({ status: values.status === "draft" ? "draft" : "published" }).eq("storage_path", existing.image_path);
  }
  revalidatePath("/admin/announcements");
  revalidatePath("/announcements");
  revalidatePath(`/announcements/${values.slug}`);
  redirect("/admin/announcements?updated=1");
}

export async function archiveAnnouncement(formData: FormData) {
  const id = field(formData, "id", 36);
  if (!/^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i.test(id)) redirect("/admin/announcements?error=invalid");
  const { supabase, userId } = await getWriter();
  const { data: announcement, error: readError } = await supabase
    .from("announcements")
    .select("image_path")
    .eq("id", id)
    .maybeSingle();
  if (readError || !announcement) redirect("/admin/announcements?error=missing");

  const { error } = await supabase.from("announcements").update({ status: "archived", updated_by: userId }).eq("id", id);
  if (error) redirect("/admin/announcements?error=save");

  if (announcement.image_path) {
    await supabase.from("media_assets").update({ status: "archived" }).eq("storage_path", announcement.image_path);
  }
  revalidatePath("/admin/announcements");
  revalidatePath("/announcements");
  redirect("/admin/announcements?archived=1");
}
