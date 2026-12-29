"use server";

import { revalidatePath } from "next/cache";
import { createClient } from "@/lib/supabase/server";

type Result = { success: true } | { success: false; message: string };

export async function registerAnnouncementMedia(formData: FormData): Promise<Result> {
  const id = String(formData.get("announcement_id") ?? "");
  const storagePath = String(formData.get("storage_path") ?? "");
  const mimeType = String(formData.get("mime_type") ?? "");
  const fileSize = Number(formData.get("file_size_bytes") ?? 0);
  const title = String(formData.get("title") ?? "").trim().slice(0, 120);
  if (!/^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i.test(id)) return { success: false, message: "Invalid announcement." };
  const expectedPath = new RegExp(
    `^announcements/${id}/[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}\\.(jpg|png|webp)"use server";

import { revalidatePath } from "next/cache";
import { createClient } from "@/lib/supabase/server";

type Result = { success: true } | { success: false; message: string };

export async function registerAnnouncementMedia(formData: FormData): Promise<Result> {
  const id = String(formData.get("announcement_id") ?? "");
  const storagePath = String(formData.get("storage_path") ?? "");
  const mimeType = String(formData.get("mime_type") ?? "");
  const fileSize = Number(formData.get("file_size_bytes") ?? 0);
  const title = String(formData.get("title") ?? "").trim().slice(0, 120);
  if (!/^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i.test(id)) return { success: false, message: "Invalid announcement." };
,
    "i",
  );
  if (!expectedPath.test(storagePath)) return { success: false, message: "Invalid media path." };
  if (!["image/jpeg", "image/png", "image/webp"].includes(mimeType) || !Number.isInteger(fileSize) || fileSize < 1 || fileSize > 5 * 1024 * 1024) return { success: false, message: "Use a JPEG, PNG or WebP image no larger than 5 MB." };
  const supabase = await createClient();
  const { data: claims, error: claimsError } = await supabase.auth.getClaims();
  const userId = claims?.claims.sub;
  if (claimsError || !userId) return { success: false, message: "Your session has expired. Sign in again." };
  const { data: profile } = await supabase.from("staff_profiles").select("role,is_active").eq("id", userId).maybeSingle();
  if (!profile?.is_active || (profile.role !== "admin" && profile.role !== "editor")) return { success: false, message: "You do not have permission to upload announcement images." };
  const { data: announcement } = await supabase.from("announcements").select("id,status,image_path").eq("id", id).maybeSingle();
  if (!announcement) return { success: false, message: "Announcement not found." };
  const fileName = storagePath.split("/").pop();
  const { data: files, error: listError } = await supabase.storage.from("church-media").list(`announcements/${id}`, { search: fileName, limit: 10 });
  if (listError || !files?.some((file) => file.name === fileName)) return { success: false, message: "Uploaded image could not be verified." };
  const { error: mediaError } = await supabase.from("media_assets").insert({ title: title || "Announcement artwork", alt_text: "Artwork for a church announcement", bucket_id: "church-media", storage_path: storagePath, mime_type: mimeType, file_size_bytes: fileSize, status: announcement.status === "published" ? "published" : "draft", uploaded_by: userId });
  if (mediaError) return { success: false, message: "Image uploaded but its media record could not be saved." };
  const { error: updateError } = await supabase.from("announcements").update({ image_path: storagePath, updated_by: userId }).eq("id", id);
  if (updateError) {
    await supabase.from("media_assets").delete().eq("storage_path", storagePath);
    return { success: false, message: "Image could not be attached to the announcement." };
  }
  if (announcement.image_path && announcement.image_path !== storagePath) {
    await supabase.from("media_assets").update({ status: "archived" }).eq("storage_path", announcement.image_path);
    await supabase.storage.from("church-media").remove([announcement.image_path]);
  }
  revalidatePath("/admin/announcements/" + id + "/edit");
  revalidatePath("/announcements");
  return { success: true };
}
