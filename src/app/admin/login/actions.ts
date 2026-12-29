"use server";

import { redirect } from "next/navigation";
import { createClient } from "@/lib/supabase/server";

export async function signIn(formData: FormData) {
  const email = String(formData.get("email") ?? "").trim();
  const password = String(formData.get("password") ?? "");

  if (!email || !password || email.length > 254 || password.length > 1024) {
    redirect("/admin/login?error=credentials");
  }

  const supabase = await createClient();
  const { error: signInError } = await supabase.auth.signInWithPassword({
    email,
    password,
  });

  if (signInError) {
    redirect("/admin/login?error=credentials");
  }

  const {
    data: { claims },
    error: claimsError,
  } = await supabase.auth.getClaims();

  const userId = claims?.sub;

  if (claimsError || !userId) {
    await supabase.auth.signOut({ scope: "local" });
    redirect("/admin/login?error=not-authorized");
  }

  const { data: profile, error: profileError } = await supabase
    .from("staff_profiles")
    .select("id, is_active")
    .eq("id", userId)
    .maybeSingle();

  if (profileError || !profile || !profile.is_active) {
    await supabase.auth.signOut({ scope: "local" });
    redirect("/admin/login?error=not-authorized");
  }

  redirect("/admin");
}
