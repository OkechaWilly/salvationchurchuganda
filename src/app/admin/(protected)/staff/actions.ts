"use server";

import { revalidatePath } from "next/cache";
import { redirect } from "next/navigation";
import { createClient } from "@/lib/supabase/server";

function field(formData: FormData, key: string, max: number) {
  const value = formData.get(key);
  return typeof value === "string" ? value.trim().slice(0, max) : "";
}

async function requireAdmin() {
  const supabase = await createClient();
  const { data: claims, error } = await supabase.auth.getClaims();
  const userId = claims?.claims.sub;
  if (error || !userId) redirect("/admin/login");
  const { data: profile } = await supabase.from("staff_profiles").select("role,is_active").eq("id", userId).maybeSingle();
  if (!profile?.is_active || profile.role !== "admin") redirect("/admin?error=permission");
  const url = process.env.NEXT_PUBLIC_SUPABASE_URL;
  const key = process.env.SUPABASE_SERVICE_ROLE_KEY;
  if (!url || !key) redirect("/admin/staff?error=config");
  return { url, key, userId };
}

export async function inviteStaff(formData: FormData) {
  const displayName = field(formData, "display_name", 100);
  const email = field(formData, "email", 254).toLowerCase();
  const role = field(formData, "role", 20);
  if (!displayName || !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email) || !["admin", "editor", "viewer"].includes(role)) redirect("/admin/staff?error=details");

  const { url, key } = await requireAdmin();
  const invite = await fetch(`${url}/auth/v1/invite`, {
    method: "POST",
    headers: { apikey: key, Authorization: `Bearer ${key}`, "Content-Type": "application/json" },
    body: JSON.stringify({ email, data: { display_name: displayName } }),
    cache: "no-store",
  });
  const inviteBody = await invite.json().catch(() => ({}));
  if (!invite.ok) redirect(`/admin/staff?error=${invite.status === 422 ? "duplicate" : "invite"}`);
  const invitedUserId = inviteBody.id;
  if (typeof invitedUserId !== "string") redirect("/admin/staff?error=invite");

  const profileResponse = await fetch(`${url}/rest/v1/staff_profiles`, {
    method: "POST",
    headers: { apikey: key, Authorization: `Bearer ${key}`, "Content-Type": "application/json", Prefer: "return=minimal" },
    body: JSON.stringify({ id: invitedUserId, display_name: displayName, role, is_active: true }),
    cache: "no-store",
  });
  if (!profileResponse.ok) redirect("/admin/staff?error=profile");
  revalidatePath("/admin/staff");
  redirect("/admin/staff?result=invited");
}

export async function updateStaffAccess(formData: FormData) {
  const id = field(formData, "id", 36);
  const role = field(formData, "role", 20);
  const active = field(formData, "is_active", 5);
  if (!/^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i.test(id) || !["admin", "editor", "viewer"].includes(role) || !["true", "false"].includes(active)) redirect("/admin/staff?error=details");
  const { url, key, userId } = await requireAdmin();
  if (id === userId && (role !== "admin" || active !== "true")) redirect("/admin/staff?error=self");
  const response = await fetch(`${url}/rest/v1/rpc/admin_update_staff_access`, {
    method: "POST",
    headers: { apikey: key, Authorization: `Bearer ${key}`, "Content-Type": "application/json" },
    body: JSON.stringify({ p_actor_id: userId, p_target_id: id, p_role: role, p_is_active: active === "true" }),
    cache: "no-store",
  });
  if (!response.ok) {
    const body = await response.text().catch(() => "");
    if (body.includes("last active administrator")) redirect("/admin/staff?error=last-admin");
    if (body.includes("Administrators cannot remove their own access")) redirect("/admin/staff?error=self");
    redirect("/admin/staff?error=save");
  }
  revalidatePath("/admin/staff");
  redirect("/admin/staff?result=updated");
}
