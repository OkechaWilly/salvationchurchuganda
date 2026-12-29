import { Suspense, type ReactNode } from "react";
import { redirect } from "next/navigation";
import { connection } from "next/server";
import { createClient } from "@/lib/supabase/server";
import { signOut } from "./actions";

async function StaffGate({ children }: { children: ReactNode }) {
  await connection();
  const supabase = await createClient();
  const { data: claims, error: claimsError } = await supabase.auth.getClaims();
  const userId = claims?.claims.sub;

  if (claimsError || !userId) {
    redirect("/admin/login");
  }

  const { data: profile, error: profileError } = await supabase
    .from("staff_profiles")
    .select("id, is_active")
    .eq("id", userId)
    .maybeSingle();

  if (profileError || !profile || !profile.is_active) {
    redirect("/admin/login?error=not-authorized");
  }

  return (
    <div className="min-h-[72vh] bg-[#F2F1EB]">
      <header className="border-b border-[#D1D0CA] bg-[#FAF9F6]">
        <div className="container-content flex min-h-16 items-center justify-between gap-4">
          <div>
            <p className="text-xs font-semibold uppercase tracking-[0.16em] text-[#CC1120]">
              Salvation Church Uganda
            </p>
            <p className="text-sm text-[#6B6A65]">Staff dashboard</p>
          </div>
          <form action={signOut}>
            <button type="submit" className="border border-[#D1D0CA] px-4 py-2 text-xs font-semibold text-[#2C2B28] transition hover:border-[#CC1120] hover:text-[#CC1120]">
              Sign out
            </button>
          </form>
        </div>
      </header>
      {children}
    </div>
  );
}

export default function ProtectedAdminLayout({ children }: { children: ReactNode }) {
  return (
    <Suspense fallback={<div className="min-h-[72vh] bg-[#F2F1EB] px-6 py-20 text-sm text-[#6B6A65]">Verifying staff access…</div>}>
      <StaffGate>{children}</StaffGate>
    </Suspense>
  );
}
