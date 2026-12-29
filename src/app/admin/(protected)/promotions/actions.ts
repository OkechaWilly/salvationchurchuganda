"use server";

import { revalidatePath } from "next/cache";
import { redirect } from "next/navigation";
import { createClient } from "@/lib/supabase/server";

function field(formData: FormData, name: string, max = 100) {
  const raw = formData.get(name);
  return typeof raw === "string" ? raw.trim().slice(0, max) : "";
}

function kampalaDate(value: string) {
  if (!/^\d{4}-\d{2}-\d{2}T\d{2}:\d{2}$/.test(value)) return null;
  const date = new Date(value + ":00+03:00");
  return Number.isNaN(date.getTime()) ? null : date.toISOString();
}

async function getEditor() {
  const supabase = await createClient();
  const { data: claims, error } = await supabase.auth.getClaims();
  const userId = claims?.claims.sub;
  if (error || !userId) redirect("/admin/login");
  const { data: profile } = await supabase
    .from("staff_profiles")
    .select("role, is_active")
    .eq("id", userId)
    .maybeSingle();
  if (!profile?.is_active || (profile.role !== "admin" && profile.role !== "editor")) {
    redirect("/admin?error=read-only");
  }
  return { supabase, userId };
}

export async function saveHomepagePromotion(formData: FormData) {
  const { supabase } = await getEditor();
  const contentRef = field(formData, "content_ref", 100);
  const [contentType, contentId] = contentRef ? contentRef.split(":") : ["", ""];
  const eventId = contentType === "event" ? contentId : null;
  const announcementId = contentType === "announcement" ? contentId : null;
  if (contentRef && (!["event", "announcement"].includes(contentType) || !/^[0-9a-f-]{36}$/i.test(contentId))) redirect("/admin/promotions?error=content");
  const startsRaw = field(formData, "starts_at", 16);
  const endsRaw = field(formData, "ends_at", 16);
  const startsAt = startsRaw ? kampalaDate(startsRaw) : new Date().toISOString();
  const endsAt = endsRaw ? kampalaDate(endsRaw) : null;
  const enabled = field(formData, "is_enabled", 5) === "true";

  if (!startsAt || (endsRaw && !endsAt) || (endsAt && new Date(endsAt) <= new Date(startsAt))) {
    redirect("/admin/promotions?error=dates");
  }

  const { error } = await supabase.rpc("set_homepage_promotion", {
    p_event_id: eventId,
    p_announcement_id: announcementId,
    p_starts_at: startsAt,
    p_ends_at: endsAt,
    p_is_enabled: enabled,
  });

  if (error) {
    const message = error.message.toLowerCase();
    if (message.includes("published")) redirect("/admin/promotions?error=unpublished");
    if (message.includes("permission")) redirect("/admin/promotions?error=permission");
    redirect("/admin/promotions?error=save");
  }

  revalidatePath("/");
  revalidatePath("/admin/promotions");
  redirect(eventId || announcementId ? "/admin/promotions?saved=1" : "/admin/promotions?disabled=1");
}
