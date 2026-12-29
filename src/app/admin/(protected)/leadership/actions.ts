"use server";

import { revalidatePath } from "next/cache";
import { redirect } from "next/navigation";
import { createClient } from "@/lib/supabase/server";

function value(form: FormData, key: string, max: number) {
  const raw = form.get(key);
  return typeof raw === "string" ? raw.trim().slice(0, max) : "";
}

export async function saveLeader(form: FormData) {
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
  const fullName = value(form, "full_name", 140);
  const slug = value(form, "slug", 140).toLowerCase();
  const roleTitle = value(form, "role_title", 140);
  const biography = value(form, "biography", 6000);
  const portraitPath = value(form, "portrait_path", 500);
  const status = value(form, "status", 20);
  const sortOrder = Number(value(form, "sort_order", 8) || 0);

  if (
    !fullName ||
    !roleTitle ||
    !/^[a-z0-9]+(?:-[a-z0-9]+)*$/.test(slug) ||
    !["draft", "published", "archived"].includes(status) ||
    !Number.isInteger(sortOrder) ||
    sortOrder < 0 ||
    sortOrder > 999
  ) {
    redirect("/admin/leadership?error=details");
  }

  if (portraitPath) {
    const { data: media } = await supabase
      .from("media_assets")
      .select("storage_path")
      .eq("bucket_id", "church-media")
      .eq("storage_path", portraitPath)
      .eq("status", "published")
      .maybeSingle();

    if (!media) redirect("/admin/leadership?error=media");
  }

  let publishedAt: string | null = null;
  if (status === "published") {
    if (id) {
      const { data: existing } = await supabase
        .from("leadership_profiles")
        .select("status, published_at")
        .eq("id", id)
        .maybeSingle();
      if (!existing) redirect("/admin/leadership?error=notfound");
      publishedAt =
        existing.status === "published" && existing.published_at
          ? existing.published_at
          : new Date().toISOString();
    } else {
      publishedAt = new Date().toISOString();
    }
  }

  const payload = {
    full_name: fullName,
    slug,
    role_title: roleTitle,
    biography: biography || null,
    portrait_path: portraitPath || null,
    status,
    sort_order: sortOrder,
    published_at: publishedAt,
    updated_by: userId,
  };

  const query = id
    ? supabase.from("leadership_profiles").update(payload).eq("id", id)
    : supabase.from("leadership_profiles").insert({ ...payload, created_by: userId });

  const { error } = await query;
  if (error) redirect("/admin/leadership?error=save");

  for (const path of ["/admin/leadership", "/about/leadership"]) {
    revalidatePath(path);
  }

  redirect("/admin/leadership?saved=1");
}
