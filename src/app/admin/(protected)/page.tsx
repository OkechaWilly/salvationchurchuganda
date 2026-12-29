import { connection } from "next/server";
import { createClient } from "@/lib/supabase/server";
import Link from "next/link";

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
        Manage the church website's published information and programmes. Your assigned staff role determines which areas you can edit.
      </p>

      <div className="mt-10 grid gap-px border border-[#D1D0CA] bg-[#D1D0CA] sm:grid-cols-2">
        {profile?.role === "admin" ? (
        <div className="bg-[#FAF9F6] p-6 sm:p-8">
          <p className="text-xs font-semibold uppercase tracking-[0.16em] text-[#CC1120]">Administration</p>
          <p className="mt-3 text-2xl text-[#1A1917]">Staff & permissions</p>
          <p className="mt-2 text-sm text-[#6B6A65]">Review staff access and manage invitations and roles. Administrator access is required.</p>
          <Link href="/admin/staff" className="mt-5 inline-flex border-b border-[#CC1120] pb-1 text-sm font-semibold text-[#CC1120] transition hover:text-[#A50E1A]">Manage staff</Link>
        </div>
        ) : null}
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
            Content management
          </p>
          <p className="mt-3 text-2xl text-[#1A1917]">Events & campaigns</p>
          <p className="mt-2 text-sm text-[#6B6A65]">
            Create and manage church events, special programmes and campaigns.
          </p>
          <Link href="/admin/events" className="mt-5 inline-flex border-b border-[#CC1120] pb-1 text-sm font-semibold text-[#CC1120] transition hover:text-[#A50E1A]">
            Open event manager
          </Link>
        </div>
        <div className="bg-[#FAF9F6] p-6 sm:p-8">
          <p className="text-xs font-semibold uppercase tracking-[0.16em] text-[#CC1120]">Content management</p>
          <p className="mt-3 text-2xl text-[#1A1917]">Announcements</p>
          <p className="mt-2 text-sm text-[#6B6A65]">Publish church notices, service changes, ministry programmes and visiting ministers.</p>
          <Link href="/admin/announcements" className="mt-5 inline-flex border-b border-[#CC1120] pb-1 text-sm font-semibold text-[#CC1120] transition hover:text-[#A50E1A]">Open announcements manager</Link>
        </div>
        <div className="bg-[#FAF9F6] p-6 sm:p-8">
          <p className="text-xs font-semibold uppercase tracking-[0.16em] text-[#CC1120]">Church community</p>
          <p className="mt-3 text-2xl text-[#1A1917]">Ministries</p>
          <p className="mt-2 text-sm text-[#6B6A65]">Maintain the ministry areas, descriptions and contact information shown on the public website.</p>
          <Link href="/admin/ministries" className="mt-5 inline-flex border-b border-[#CC1120] pb-1 text-sm font-semibold text-[#CC1120] transition hover:text-[#A50E1A]">Manage ministries</Link>
        </div>
        <div className="bg-[#FAF9F6] p-6 sm:p-8">
          <p className="text-xs font-semibold uppercase tracking-[0.16em] text-[#CC1120]">Church leadership</p>
          <p className="mt-3 text-2xl text-[#1A1917]">Leadership profiles</p>
          <p className="mt-2 text-sm text-[#6B6A65]">Manage additional leadership biographies and portraits while preserving the lead pastor profile.</p>
          <Link href="/admin/leadership" className="mt-5 inline-flex border-b border-[#CC1120] pb-1 text-sm font-semibold text-[#CC1120] transition hover:text-[#A50E1A]">Manage leadership</Link>
        </div>
        <div className="bg-[#FAF9F6] p-6 sm:p-8">
          <p className="text-xs font-semibold uppercase tracking-[0.16em] text-[#CC1120]">Content resources</p>
          <p className="mt-3 text-2xl text-[#1A1917]">Media library</p>
          <p className="mt-2 text-sm text-[#6B6A65]">Review church artwork, search uploaded images and maintain accessible media descriptions.</p>
          <Link href="/admin/media" className="mt-5 inline-flex border-b border-[#CC1120] pb-1 text-sm font-semibold text-[#CC1120] transition hover:text-[#A50E1A]">Open media library</Link>
        </div>
        <div className="bg-[#FAF9F6] p-6 sm:p-8">
          <p className="text-xs font-semibold uppercase tracking-[0.16em] text-[#CC1120]">Website content</p>
          <p className="mt-3 text-2xl text-[#1A1917]">Church information</p>
          <p className="mt-2 text-sm text-[#6B6A65]">Maintain the church contact details, service schedule, location and social links in one place.</p>
          <Link href="/admin/settings" className="mt-5 inline-flex border-b border-[#CC1120] pb-1 text-sm font-semibold text-[#CC1120] transition hover:text-[#A50E1A]">Manage church information</Link>
        </div>
        <div className="bg-[#FAF9F6] p-6 sm:p-8">
          <p className="text-xs font-semibold uppercase tracking-[0.16em] text-[#CC1120]">Homepage content</p>
          <p className="mt-3 text-2xl text-[#1A1917]">Homepage promotion</p>
          <p className="mt-2 text-sm text-[#6B6A65]">Feature one published event or campaign beneath the homepage hero, with a scheduled display window.</p>
          <Link href="/admin/promotions" className="mt-5 inline-flex border-b border-[#CC1120] pb-1 text-sm font-semibold text-[#CC1120] transition hover:text-[#A50E1A]">Manage homepage promotion</Link>
        </div>
      </div>
    </section>
  );
}
