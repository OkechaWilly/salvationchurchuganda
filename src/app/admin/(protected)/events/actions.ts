"use server";

import { revalidatePath } from "next/cache";
import { redirect } from "next/navigation";
import { createClient } from "@/lib/supabase/server";

type EventStatus = "draft" | "published" | "archived";
type EventType = "event" | "campaign";

async function getWriter() {
  const supabase = await createClient();
  const { data: claims, error: claimsError } = await supabase.auth.getClaims();
  const userId = claims?.claims.sub;

  if (claimsError || !userId) redirect("/admin/login");

  const { data: profile, error: profileError } = await supabase
    .from("staff_profiles")
    .select("role, is_active")
    .eq("id", userId)
    .maybeSingle();

  if (profileError || !profile?.is_active) {
    redirect("/admin/login?error=not-authorized");
  }

  if (profile.role !== "admin" && profile.role !== "editor") {
    redirect("/admin?error=read-only");
  }

  return { supabase, userId };
}

function value(formData: FormData, key: string, maxLength: number) {
  const raw = formData.get(key);
  if (typeof raw !== "string") return "";
  return raw.trim().slice(0, maxLength);
}

function makeSlug(input: string) {
  return input
    .normalize("NFKD")
    .replace(/[\u0300-\u036f]/g, "")
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/^-|-$/g, "")
    .slice(0, 90);
}

function parseKampalaDate(input: string) {
  if (!input) return null;
  if (!/^\d{4}-\d{2}-\d{2}T\d{2}:\d{2}$/.test(input)) return undefined;
  const date = new Date(`${input}:00+03:00`);
  return Number.isNaN(date.getTime()) ? undefined : date.toISOString();
}

function parseEvent(formData: FormData) {
  const title = value(formData, "title", 120);
  const suppliedSlug = value(formData, "slug", 90);
  const slug = makeSlug(suppliedSlug || title);
  const eventTypeRaw = value(formData, "event_type", 20);
  const statusRaw = value(formData, "status", 20);
  const startsAt = parseKampalaDate(value(formData, "starts_at", 16));
  const endsAt = parseKampalaDate(value(formData, "ends_at", 16));
  const registrationUrl = value(formData, "registration_url", 500);

  if (!title || !slug || !["event", "campaign"].includes(eventTypeRaw)) return null;
  if (!["draft", "published"].includes(statusRaw)) return null;
  if (startsAt === undefined || endsAt === undefined) return null;
  if (startsAt && endsAt && new Date(endsAt) < new Date(startsAt)) return null;

  if (registrationUrl) {
    try {
      const parsed = new URL(registrationUrl);
      if (parsed.protocol !== "https:" && parsed.protocol !== "http:") return null;
    } catch {
      return null;
    }
  }

  return {
    title,
    slug,
    summary: value(formData, "summary", 280) || null,
    description: value(formData, "description", 12000) || null,
    event_type: eventTypeRaw as EventType,
    starts_at: startsAt,
    ends_at: endsAt,
    venue: value(formData, "venue", 180) || null,
    registration_url: registrationUrl || null,
    contact_name: value(formData, "contact_name", 120) || null,
    contact_phone: value(formData, "contact_phone", 40) || null,
    status: statusRaw as EventStatus,
  };
}

export async function createEvent(formData: FormData) {
  const parsed = parseEvent(formData);
  if (!parsed) redirect("/admin/events/new?error=details");

  const { supabase, userId } = await getWriter();
  const { error } = await supabase.from("events").insert({
    ...parsed,
    published_at: parsed.status === "published" ? new Date().toISOString() : null,
    created_by: userId,
    updated_by: userId,
  });

  if (error) {
    redirect(error.code === "23505" ? "/admin/events/new?error=slug" : "/admin/events/new?error=save");
  }

  revalidatePath("/admin/events");
  revalidatePath("/events");
  const { data: created } = await supabase
    .from("events")
    .select("id")
    .eq("slug", parsed.slug)
    .maybeSingle();
  redirect(created ? `/admin/events/${created.id}/edit?created=1` : "/admin/events");
}

export async function updateEvent(formData: FormData) {
  const id = value(formData, "id", 36);
  if (!/^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i.test(id)) {
    redirect("/admin/events?error=invalid");
  }

  const parsed = parseEvent(formData);
  if (!parsed) redirect(`/admin/events/${id}/edit?error=details`);

  const { supabase, userId } = await getWriter();
  const { data: existing, error: readError } = await supabase
    .from("events")
    .select("published_at")
    .eq("id", id)
    .maybeSingle();

  if (readError || !existing) redirect("/admin/events?error=missing");

  const publishedAt =
    parsed.status === "published"
      ? existing.published_at ?? new Date().toISOString()
      : existing.published_at;

  const { error } = await supabase
    .from("events")
    .update({
      ...parsed,
      published_at: publishedAt,
      updated_by: userId,
    })
    .eq("id", id);

  if (error) {
    redirect(error.code === "23505" ? `/admin/events/${id}/edit?error=slug` : `/admin/events/${id}/edit?error=save`);
  }

  if (parsed.status === "published" || parsed.status === "draft") {
    const { data: media } = await supabase
      .from("events")
      .select("poster_path, banner_path")
      .eq("id", id)
      .maybeSingle();
    const paths = [media?.poster_path, media?.banner_path].filter((path): path is string => Boolean(path));
    if (paths.length) {
      await supabase
        .from("media_assets")
        .update({ status: parsed.status })
        .in("storage_path", paths);
    }
  }

  revalidatePath("/admin/events");
  revalidatePath("/events");
  redirect("/admin/events?updated=1");
}

export async function archiveEvent(formData: FormData) {
  const id = value(formData, "id", 36);
  if (!/^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i.test(id)) {
    redirect("/admin/events?error=invalid");
  }

  const { supabase, userId } = await getWriter();
  const { data: event, error: readError } = await supabase
    .from("events")
    .select("poster_path, banner_path")
    .eq("id", id)
    .maybeSingle();

  if (readError || !event) redirect("/admin/events?error=missing");

  const { error } = await supabase
    .from("events")
    .update({ status: "archived", updated_by: userId })
    .eq("id", id);

  if (error) redirect("/admin/events?error=save");

  const paths = [event.poster_path, event.banner_path].filter((path): path is string => Boolean(path));
  if (paths.length) {
    await supabase.from("media_assets").update({ status: "archived" }).in("storage_path", paths);
  }

  revalidatePath("/admin/events");
  revalidatePath("/events");
  redirect("/admin/events?archived=1");
}
