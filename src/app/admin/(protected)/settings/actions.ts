"use server";

import { revalidatePath } from "next/cache";
import { redirect } from "next/navigation";
import { createClient } from "@/lib/supabase/server";

function value(formData: FormData, key: string, max: number) {
  const raw = formData.get(key);
  return typeof raw === "string" ? raw.trim().slice(0, max) : "";
}

export async function saveSiteSettings(formData: FormData) {
  const supabase = await createClient();
  const { data: claims, error } = await supabase.auth.getClaims();
  const userId = claims?.claims.sub;
  if (error || !userId) redirect("/admin/login");

  const { data: profile } = await supabase.from("staff_profiles").select("role,is_active").eq("id", userId).maybeSingle();
  if (!profile?.is_active || !["admin", "editor"].includes(profile.role)) redirect("/admin?error=permission");

  const email = value(formData, "contact_email", 254).toLowerCase();
  const phone = value(formData, "contact_phone", 40);
  const whatsapp = value(formData, "whatsapp_number", 40);
  const address = value(formData, "address", 500);
  const directions = value(formData, "directions_url", 1000);
  const facebook = value(formData, "facebook", 500);
  const instagram = value(formData, "instagram", 500);
  const youtube = value(formData, "youtube", 500);
  const serviceText = value(formData, "service_times", 4000);

  if (email && !/^[^\\s@]+@[^\\s@]+\\.[^\\s@]+$/.test(email)) redirect("/admin/settings?error=email");
  for (const url of [directions, facebook, instagram, youtube]) {
    if (url) {
      try { if (!["http:", "https:"].includes(new URL(url).protocol)) throw new Error("url"); }
      catch { redirect("/admin/settings?error=url"); }
    }
  }

  const serviceTimes = serviceText.split("\n").map((line) => line.trim()).filter(Boolean).slice(0, 20).map((line) => {
    const [day, ...timeParts] = line.split("|");
    return { day: day.trim().slice(0, 60), time: timeParts.join("|").trim().slice(0, 120) };
  }).filter((item) => item.day && item.time);

  const { error: saveError } = await supabase.from("site_settings").update({
    contact_email: email || null,
    contact_phone: phone || null,
    whatsapp_number: whatsapp || null,
    address: address || null,
    directions_url: directions || null,
    social_links: { facebook, instagram, youtube },
    service_times: serviceTimes,
    updated_by: userId,
  }).eq("id", "main");

  if (saveError) redirect("/admin/settings?error=save");
  for (const path of ["/admin/settings", "/", "/visit", "/contact", "/about/leadership"]) revalidatePath(path);
  redirect("/admin/settings?saved=1");
}
