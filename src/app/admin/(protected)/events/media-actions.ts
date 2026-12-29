"use server";

import { revalidatePath } from "next/cache";
import { createClient } from "@/lib/supabase/server";

type MediaResult = { success: true } | { success: false; message: string };

export async function registerEventMedia(formData: FormData): Promise<MediaResult> {
  const eventId = String(formData.get("event_id") ?? "");
  const kind = String(formData.get("kind") ?? "");
  const storagePath = String(formData.get("storage_path") ?? "");
  const mimeType = String(formData.get("mime_type") ?? "");
  const fileSize = Number(formData.get("file_size_bytes") ?? 0);
  const title = String(formData.get("title") ?? "").trim().slice(0, 120);
  const altText = String(formData.get("alt_text") ?? "").trim().slice(0, 240);

  if (!/^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i.test(eventId)) {
    return { success: false, message: "Invalid event. Refresh and try again." };
  }
  if (kind !== "poster" && kind !== "banner") {
    return { success: false, message: "Invalid image type." };
  }
  const expectedPath = new RegExp(
    `^events/${eventId}/${kind}-[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}\\.(jpg|png|webp)"use server";

import { revalidatePath } from "next/cache";
import { createClient } from "@/lib/supabase/server";

type MediaResult = { success: true } | { success: false; message: string };

export async function registerEventMedia(formData: FormData): Promise<MediaResult> {
  const eventId = String(formData.get("event_id") ?? "");
  const kind = String(formData.get("kind") ?? "");
  const storagePath = String(formData.get("storage_path") ?? "");
  const mimeType = String(formData.get("mime_type") ?? "");
  const fileSize = Number(formData.get("file_size_bytes") ?? 0);
  const title = String(formData.get("title") ?? "").trim().slice(0, 120);
  const altText = String(formData.get("alt_text") ?? "").trim().slice(0, 240);

  if (!/^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i.test(eventId)) {
    return { success: false, message: "Invalid event. Refresh and try again." };
  }
  if (kind !== "poster" && kind !== "banner") {
    return { success: false, message: "Invalid image type." };
  }
,
    "i",
  );
  if (!expectedPath.test(storagePath)) {
    return { success: false, message: "Invalid storage location." };
  }
  if (!["image/jpeg", "image/png", "image/webp"].includes(mimeType) || !Number.isInteger(fileSize) || fileSize < 1 || fileSize > 5 * 1024 * 1024) {
    return { success: false, message: "Use a JPEG, PNG or WebP image no larger than 5 MB." };
  }

  const supabase = await createClient();
  const { data: claims, error: claimsError } = await supabase.auth.getClaims();
  const userId = claims?.claims.sub;
  if (claimsError || !userId) return { success: false, message: "Your session has expired. Sign in again." };

  const { data: profile } = await supabase
    .from("staff_profiles")
    .select("role, is_active")
    .eq("id", userId)
    .maybeSingle();

  if (!profile?.is_active || (profile.role !== "admin" && profile.role !== "editor")) {
    return { success: false, message: "You do not have permission to upload event images." };
  }

  const { data: event } = await supabase
    .from("events")
    .select("id, status, poster_path, banner_path")
    .eq("id", eventId)
    .maybeSingle();

  if (!event) return { success: false, message: "The event could not be found." };

  const { data: storedFiles, error: storedFileError } = await supabase.storage
    .from("church-media")
    .list(`events/${eventId}`, { search: storagePath.split("/").pop(), limit: 10 });

  const requestedFileName = storagePath.split("/").pop();
  const fileExists = !storedFileError && storedFiles?.some((file) => file.name === requestedFileName);
  if (!fileExists) return { success: false, message: "The uploaded file could not be verified in church media." };

  const { error: mediaError } = await supabase.from("media_assets").insert({
    title: title || (kind === "poster" ? "Event poster" : "Event banner"),
    alt_text: altText || null,
    bucket_id: "church-media",
    storage_path: storagePath,
    mime_type: mimeType,
    file_size_bytes: fileSize,
    status: event.status === "published" ? "published" : "draft",
    uploaded_by: userId,
  });

  if (mediaError) return { success: false, message: "The image uploaded but its media record could not be saved. Please try again." };

  const column = kind === "poster" ? "poster_path" : "banner_path";
  const previousPath = kind === "poster" ? event.poster_path : event.banner_path;
  const { error: eventError } = await supabase
    .from("events")
    .update({ [column]: storagePath, updated_by: userId })
    .eq("id", eventId);

  if (eventError) {
    await supabase.from("media_assets").delete().eq("storage_path", storagePath);
    return { success: false, message: "The image was stored but could not be attached to the event. Please try again." };
  }

  if (previousPath && previousPath !== storagePath) {
    await supabase.from("media_assets").update({ status: "archived" }).eq("storage_path", previousPath);
    await supabase.storage.from("church-media").remove([previousPath]);
  }

  revalidatePath(`/admin/events/${eventId}/edit`);
  revalidatePath("/admin/events");
  revalidatePath("/events");
  return { success: true };
}
