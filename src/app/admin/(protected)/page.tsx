import { connection } from "next/server";
import { createClient } from "@/lib/supabase/server";

export default async function AdminDashboardPage() {
  await connection();
  const supabase = await createClient();
  const { data: claims } = await supabase.auth.getClaims();

  const { data: profile } = await supabase
    .from("staff_profiles")
    .select("display_name, role")
    .eq("id", claims?.claims.sub ?? "")
    .maybeSingle();

  return (
    <section className="container-content py-12 sm:py-16">
      <p className="eyebrow">Administration</p>
      <h1 className="mt-3 text-4xl sm:text-5xl">
        Welcome{profile?.display_name ? ", " + profile.display_name : ""}
      </h1>
      <p className="mt-4 max-w-2xl text-sm leading-7 text-[#6B6A65]">
        Your staff access is active. This dashboard will become the working
        space for church events, homepage promotions, announcements and media.
      </p>

      <div className="mt-10 grid gap-px border border-[#D1D0CA] bg-[#D1D0CA] sm:grid-cols-2">
        <div className="bg-[#FAF9F6] p-6 sm:p-8">
          <p className="text-xs font-semibold uppercase tracking-[0.16em] text-[#CC1120]">
            Your access
          </p>
          <p className="mt-3 text-2xl capitalize text-[#1A1917]">
            {profile?.role ?? "Staff"}
          </p>
          <p className="mt-2 text-sm text-[#6B6A65]">
            Permissions are controlled by your assigned staff role.
          </p>
        </div>
        <div className="bg-[#FAF9F6] p-6 sm:p-8">
          <p className="text-xs font-semibold uppercase tracking-[0.16em] text-[#CC1120]">
            Next module
          </p>
          <p className="mt-3 text-2xl text-[#1A1917]">Events & campaigns</p>
          <p className="mt-2 text-sm text-[#6B6A65]">
            Event publishing and homepage promotion controls will be added
            after the authentication foundation is tested.
          </p>
        </div>
      </div>
    </section>
  );
}
