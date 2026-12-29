"use server";

import { revalidatePath } from "next/cache";
import { redirect } from "next/navigation";
import { createClient } from "@/lib/supabase/server";

function field(formData: FormData, name: string, max = 100) {
  const raw = formData.get(name);
  return typeof raw === "string" ? raw.trim().slice(0, max) : "";
}

function kampalaDate(value: string) {
  if (!/^\\d{4}-\\d{2}-\\d{2}T\\d{2}:\\d{2}$/.test(value)) return null;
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
  const { supabase, userId } = await getEditor();
  const eventId = field(formData, "event_id", 36);
  const startsRaw = field(formData, "starts_at", 16);
  const endsRaw = field(formData, "ends_at", 16);
  const startsAt = startsRaw ? kampalaDate(startsRaw) : new Date().toISOString();
  const endsAt = endsRaw ? kampalaDate(endsRaw) : null;
  const enabled = field(formData, "is_enabled", 5) === "true";

  if (eventId && !/^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i.test(eventId)) {
    redirect("/admin/promotions?error=event");
  }
  if (!startsAt || (endsRaw && !endsAt) || (endsAt && new Date(endsAt) <= new Date(startsAt))) {
    redirect("/admin/promotions?error=dates");
  }

  if (eventId) {
    const { data: event } = await supabase
      .from("events")
      .select("id, status")
      .eq("id", eventId)
      .maybeSingle();
    if (!event || event.status !== "published") redirect("/admin/promotions?error=unpublished");
  }

  const { data: current, error: readError } = await supabase
    .from("homepage_promotions")
    .select("id")
    .eq("is_enabled", true)
    .maybeSingle();
  if (readError) redirect("/admin/promotions?error=save");

  if (!eventId) {
    if (current) {
      const { error } = await supabase
        .from("homepage_promotions")
        .update({ is_enabled: false, updated_at: new Date().toISOString() })
        .eq("id", current.id);
      if (error) redirect("/admin/promotions?error=save");
    }
  } else if (current) {
    const { error } = await supabase
      .from("homepage_promotions")
      .update({
        event_id: eventId,
        announcement_id: null,
        starts_at: startsAt,
        ends_at: endsAt,
        is_enabled: enabled,
        created_by: userId,
        updated_at: new Date().toISOString(),
      })
      .eq("id", current.id);
    if (error) redirect("/admin/promotions?error=save");
  } else {
    const { error } = await supabase.from("homepage_promotions").insert({
      event_id: eventId,
      announcement_id: null,
      starts_at: startsAt,
      ends_at: endsAt,
      is_enabled: enabled,
      created_by: userId,
    });
    if (error) redirect("/admin/promotions?error=save");
  }

  revalidatePath("/");
  revalidatePath("/admin/promotions");
  redirect(eventId ? "/admin/promotions?saved=1" : "/admin/promotions?disabled=1");
}
