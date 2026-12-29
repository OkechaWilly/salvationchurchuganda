import { connection } from "next/server";
import Link from "next/link";
import { createClient } from "@/lib/supabase/server";
import { saveSiteSettings } from "./actions";

type ServiceTime = { day?: string; time?: string };

export default async function SiteSettingsPage({ searchParams }: { searchParams: Promise<{ saved?: string; error?: string }> }) {
  await connection();
  const params = await searchParams;
  const supabase = await createClient();
  const { data: claims } = await supabase.auth.getClaims();
  const userId = claims?.claims.sub ?? "";
  const [{ data: profile }, { data: settings, error }] = await Promise.all([
    supabase.from("staff_profiles").select("role,is_active").eq("id", userId).maybeSingle(),
    supabase.from("site_settings").select("*").eq("id", "main").maybeSingle(),
  ]);
  const canEdit = profile?.is_active && ["admin", "editor"].includes(profile.role);
  const socials = (settings?.social_links ?? {}) as Record<string, string>;
  const services = (Array.isArray(settings?.service_times) ? settings.service_times : []) as ServiceTime[];
  const serviceText = services.map((item) => `${item.day ?? ""} | ${item.time ?? ""}`).join("\n");

  return (
    <section className="container-content py-10 sm:py-14">
      <Link href="/admin" className="text-xs font-semibold uppercase tracking-[0.14em] text-[#8C8B85] transition hover:text-[#CC1120]">Dashboard</Link>
      <p className="eyebrow mt-6">Website content</p>
      <h1 className="mt-2 text-4xl sm:text-5xl">Church information</h1>
      <p className="mt-3 max-w-2xl text-sm leading-7 text-[#6B6A65]">Maintain the core contact details, location, service schedule and social links used across the church website.</p>
      {params.saved ? <p role="status" className="mt-7 border-l-2 border-[#477A58] bg-[#EAF1EB] px-4 py-3 text-sm text-[#31543C]">Church information saved.</p> : null}
      {params.error ? <p role="alert" className="mt-7 border-l-2 border-[#CC1120] bg-[#F5E5E7] px-4 py-3 text-sm text-[#7D1720]">{params.error === "email" ? "Enter a valid contact email." : params.error === "url" ? "Social and directions links must be complete HTTP or HTTPS URLs." : "The information could not be saved. Please try again."}</p> : null}
      {error ? <p role="alert" className="mt-7 text-sm text-[#7D1720]">Church information could not be loaded. Check the database connection.</p> : null}
      {!canEdit ? <p className="mt-8 border border-[#D1D0CA] bg-[#FAF9F6] p-5 text-sm text-[#6B6A65]">An active administrator or editor account is required to change website information.</p> : (
        <form action={saveSiteSettings} className="mt-9 space-y-9">
          <fieldset className="grid gap-5 border-t border-[#D1D0CA] pt-6 sm:grid-cols-2">
            <legend className="pr-4 text-xl font-semibold text-[#1A1917]">Contact details</legend>
            <label className="text-xs font-semibold text-[#6B6A65]">Church contact email<input name="contact_email" type="email" maxLength={254} defaultValue={settings?.contact_email ?? ""} placeholder="office@yourchurch.org" className="mt-2 block w-full border border-[#D1D0CA] bg-[#FAF9F6] px-3 py-3 text-sm text-[#1A1917]" /></label>
            <label className="text-xs font-semibold text-[#6B6A65]">Telephone<input name="contact_phone" maxLength={40} defaultValue={settings?.contact_phone ?? ""} placeholder="+256 ..." className="mt-2 block w-full border border-[#D1D0CA] bg-[#FAF9F6] px-3 py-3 text-sm text-[#1A1917]" /></label>
            <label className="text-xs font-semibold text-[#6B6A65] sm:col-span-2">WhatsApp number<input name="whatsapp_number" maxLength={40} defaultValue={settings?.whatsapp_number ?? ""} placeholder="Include country code" className="mt-2 block w-full border border-[#D1D0CA] bg-[#FAF9F6] px-3 py-3 text-sm text-[#1A1917]" /></label>
          </fieldset>
          <fieldset className="grid gap-5 border-t border-[#D1D0CA] pt-6">
            <legend className="pr-4 text-xl font-semibold text-[#1A1917]">Location</legend>
            <label className="text-xs font-semibold text-[#6B6A65]">Church address<textarea name="address" rows={3} maxLength={500} defaultValue={settings?.address ?? ""} placeholder="Enter the approved church address" className="mt-2 block w-full border border-[#D1D0CA] bg-[#FAF9F6] px-3 py-3 text-sm text-[#1A1917]" /></label>
            <label className="text-xs font-semibold text-[#6B6A65]">Directions link<input name="directions_url" type="url" maxLength={1000} defaultValue={settings?.directions_url ?? ""} placeholder="https://maps.google.com/..." className="mt-2 block w-full border border-[#D1D0CA] bg-[#FAF9F6] px-3 py-3 text-sm text-[#1A1917]" /></label>
          </fieldset>
          <fieldset className="grid gap-5 border-t border-[#D1D0CA] pt-6">
            <legend className="pr-4 text-xl font-semibold text-[#1A1917]">Weekly services</legend>
            <label className="text-xs font-semibold text-[#6B6A65]">Service days and times<textarea name="service_times" rows={6} maxLength={4000} defaultValue={serviceText} placeholder={"Sunday | 10:00 AM – 1:00 PM\nWednesday | 6:00 PM – 8:00 PM"} className="mt-2 block w-full border border-[#D1D0CA] bg-[#FAF9F6] px-3 py-3 text-sm leading-6 text-[#1A1917]" /></label>
            <p className="text-xs leading-5 text-[#8C8B85]">Enter one service per line in the format Day | Time. Add any changes only after confirming them with church leadership.</p>
          </fieldset>
          <fieldset className="grid gap-5 border-t border-[#D1D0CA] pt-6 sm:grid-cols-2">
            <legend className="pr-4 text-xl font-semibold text-[#1A1917]">Social media</legend>
            <label className="text-xs font-semibold text-[#6B6A65]">Facebook URL<input name="facebook" type="url" maxLength={500} defaultValue={socials.facebook ?? ""} placeholder="https://facebook.com/..." className="mt-2 block w-full border border-[#D1D0CA] bg-[#FAF9F6] px-3 py-3 text-sm text-[#1A1917]" /></label>
            <label className="text-xs font-semibold text-[#6B6A65]">Instagram URL<input name="instagram" type="url" maxLength={500} defaultValue={socials.instagram ?? ""} placeholder="https://instagram.com/..." className="mt-2 block w-full border border-[#D1D0CA] bg-[#FAF9F6] px-3 py-3 text-sm text-[#1A1917]" /></label>
            <label className="text-xs font-semibold text-[#6B6A65] sm:col-span-2">YouTube URL<input name="youtube" type="url" maxLength={500} defaultValue={socials.youtube ?? ""} placeholder="https://youtube.com/..." className="mt-2 block w-full border border-[#D1D0CA] bg-[#FAF9F6] px-3 py-3 text-sm text-[#1A1917]" /></label>
          </fieldset>
          <div className="flex flex-wrap items-center gap-4 border-t border-[#D1D0CA] pt-6">
            <button type="submit" className="bg-[#1A1917] px-6 py-3 text-xs font-semibold text-white transition hover:bg-[#CC1120]">Save church information</button>
            <Link href="/admin" className="text-xs font-semibold text-[#6B6A65] underline underline-offset-4">Cancel</Link>
          </div>
        </form>
      )}
      <p className="mt-8 border-t border-[#D1D0CA] pt-5 text-xs leading-6 text-[#8C8B85]">These settings are stored centrally. Public website sections will be connected to them after the church confirms the final contact details, service schedule and social links.</p>
    </section>
  );
}
