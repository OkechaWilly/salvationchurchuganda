"use server";

import { revalidatePath } from "next/cache";
import { redirect } from "next/navigation";
import { createClient } from "@/lib/supabase/server";

function textField(formData: FormData, key: string, max: number) {
  const value = formData.get(key);
  return typeof value === "string" ? value.trim().slice(0, max) : "";
}

export async function updateMediaDetails(formData: FormData) {
  const id = textField(formData, "id", 36);
  const title = textField(formData, "title", 120);
  const altText = textField(formData, "alt_text", 240);

  if (!/^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i.test(id) || !title) {
    redirect("/admin/media?error=details");
  }

  const supabase = await createClient();
  const { data: claims, error: claimsError } = await supabase.auth.getClaims();
  const userId = claims?.claims.sub;
  if (claimsError || !userId) redirect("/admin/login");

  const { data: profile } = await supabase
    .from("staff_profiles")
    .select("role,is_active")
    .eq("id", userId)
    .maybeSingle();

  if (!profile?.is_active || (profile.role !== "admin" && profile.role !== "editor")) {
    redirect("/admin/media?error=permission");
  }

  const { error } = await supabase
    .from("media_assets")
    .update({ title, alt_text: altText || null })
    .eq("id", id);

  if (error) redirect("/admin/media?error=save");
  revalidatePath("/admin/media");
  redirect("/admin/media?updated=1");
}
