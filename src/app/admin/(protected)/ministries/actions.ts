"use server";

import { revalidatePath } from "next/cache";
import { redirect } from "next/navigation";
import { createClient } from "@/lib/supabase/server";

function value(form: FormData, key: string, max: number) {
  const raw = form.get(key);
  return typeof raw === "string" ? raw.trim().slice(0, max) : "";
}

export async function saveMinistry(form: FormData) {
  const supabase = await createClient();
  const { data: claims } = await supabase.auth.getClaims();
  const userId = claims?.claims.sub;

  if (!userId) redirect("/admin/login");

  const { data: staff } = await supabase
    .from("staff_profiles")
    .select("role, is_active")
    .eq("id", userId)
    .maybeSingle();

  if (!staff?.is_active || !["admin", "editor"].includes(staff.role)) {
    redirect("/admin?error=permission");
  }

  const id = value(form, "id", 36);
  const name = value(form, "name", 120);
  const slug = value(form, "slug", 140).toLowerCase();
  const summary = value(form, "summary", 400);
  const description = value(form, "description", 6000);
  const imagePath = value(form, "image_path", 500);
  const contactName = value(form, "contact_name", 120);
  const email = value(form, "contact_email", 254);
  const phone = value(form, "contact_phone", 40);
  const status = value(form, "status", 20);
  const sortOrder = Number(value(form, "sort_order", 8) || 0);

  if (
    !name ||
    !/^[a-z0-9]+(?:-[a-z0-9]+)*$/.test(slug) ||
    !["draft", "published", "archived"].includes(status) ||
    !Number.isInteger(sortOrder) ||
    sortOrder < 0 ||
    sortOrder > 999 ||
    (email !== "" && !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email))
  ) {
    redirect("/admin/ministries?error=details");
  }

  if (imagePath) {
    const { data: media } = await supabase
      .from("media_assets")
      .select("storage_path")
      .eq("bucket_id", "church-media")
      .eq("storage_path", imagePath)
      .eq("status", "published")
      .maybeSingle();

    if (!media) redirect("/admin/ministries?error=media");
  }

  let publishedAt: string | null = null;
  if (status === "published") {
    if (id) {
      const { data: existing } = await supabase
        .from("ministries")
        .select("status, published_at")
        .eq("id", id)
        .maybeSingle();
      if (!existing) redirect("/admin/ministries?error=notfound");
      publishedAt =
        existing.status === "published" && existing.published_at
          ? existing.published_at
          : new Date().toISOString();
    } else {
      publishedAt = new Date().toISOString();
    }
  }

  const payload = {
    name,
    slug,
    summary: summary || null,
    description: description || null,
    image_path: imagePath || null,
    contact_name: contactName || null,
    contact_email: email || null,
    contact_phone: phone || null,
    status,
    sort_order: sortOrder,
    published_at: publishedAt,
    updated_by: userId,
  };

  const query = id
    ? supabase.from("ministries").update(payload).eq("id", id)
    : supabase.from("ministries").insert({ ...payload, created_by: userId });

  const { error } = await query;
  if (error) redirect("/admin/ministries?error=save");

  for (const path of ["/admin/ministries", "/ministries", "/"]) {
    revalidatePath(path);
  }

  redirect("/admin/ministries?saved=1");
}
