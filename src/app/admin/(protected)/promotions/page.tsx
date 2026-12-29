import Link from "next/link";
import { connection } from "next/server";
import { redirect } from "next/navigation";
import { createClient } from "@/lib/supabase/server";
import { saveHomepagePromotion } from "./actions";

type Params = Promise<{ saved?: string; disabled?: string; error?: string }>;

function localInput(value?: string | null) {
  if (!value) return "";
  return new Date(new Date(value).getTime() + 3 * 60 * 60 * 1000).toISOString().slice(0, 16);
}

export default async function HomepagePromotionPage({ searchParams }: { searchParams: Params }) {
  await connection();
  const params = await searchParams;
  const supabase = await createClient();
  const { data: claims } = await supabase.auth.getClaims();
  const userId = claims?.claims.sub ?? "";
  const { data: profile } = await supabase.from("staff_profiles").select("role, is_active").eq("id", userId).maybeSingle();
  if (!profile?.is_active || (profile.role !== "admin" && profile.role !== "editor")) redirect("/admin");

  const [{ data: events }, { data: announcements }, { data: promotion }] = await Promise.all([
    supabase.from("events").select("id, title, event_type, starts_at, status").eq("status", "published").order("starts_at", { ascending: true }),
    supabase.from("announcements").select("id, title, announcement_type, starts_at, status").eq("status", "published").order("published_at", { ascending: false }),
    supabase.from("homepage_promotions").select("id, event_id, announcement_id, starts_at, ends_at, is_enabled, created_at").order("is_enabled", { ascending: false }).order("created_at", { ascending: false }).limit(1).maybeSingle(),
  ]);

  const selected = promotion?.event_id ?? "";
  const selectedAnnouncement = promotion?.announcement_id ?? "";
  const now = new Date();
  const activeNow = Boolean(promotion?.is_enabled && new Date(promotion.starts_at) <= now && (!promotion.ends_at || new Date(promotion.ends_at) > now));
  const startDefault = localInput(promotion?.starts_at) || localInput(now.toISOString());
  const endDefault = localInput(promotion?.ends_at);

  const errorText = params.error === "unpublished" ? "Choose a published event or campaign. Drafts cannot be promoted." : params.error === "dates" ? "Check the display dates. The end must be later than the start." : params.error ? "The promotion could not be saved. Please try again." : null;

  return (
    <section className="container-content py-10 sm:py-14">
      <Link href="/admin" className="text-xs font-semibold uppercase tracking-[0.14em] text-[#8C8B85] hover:text-[#CC1120]">Dashboard</Link>
      <p className="eyebrow mt-6">Homepage content</p>
      <h1 className="mt-2 text-4xl sm:text-5xl">Homepage promotion</h1>
      <p className="mt-4 max-w-2xl text-sm leading-7 text-[#6B6A65]">Choose one published event or campaign to feature in the slim announcement strip directly beneath the homepage hero. It will appear only during its display window.</p>

      {params.saved ? <p role="status" className="mt-8 border-l-2 border-[#477A58] bg-[#EAF1EB] px-4 py-3 text-sm text-[#31543C]">Homepage promotion saved.</p> : null}
      {params.disabled ? <p role="status" className="mt-8 border-l-2 border-[#477A58] bg-[#EAF1EB] px-4 py-3 text-sm text-[#31543C]">Homepage promotion switched off.</p> : null}
      {errorText ? <p role="alert" className="mt-8 border-l-2 border-[#CC1120] bg-[#F5E5E7] px-4 py-3 text-sm text-[#7D1720]">{errorText}</p> : null}

      <div className="mt-10 grid gap-10 lg:grid-cols-[minmax(0,1fr)_340px]">
        <form action={saveHomepagePromotion} className="border border-[#D1D0CA] bg-white p-6 sm:p-8">
          <label htmlFor="event_id" className="block text-xs font-bold uppercase tracking-[0.12em] text-[#6B6A65]">Featured event or campaign</label>
          <select id="event_id" name="event_id" defaultValue={selected} className="mt-3 w-full border border-[#D1D0CA] bg-[#FAF9F6] px-4 py-3 text-sm text-[#1A1917]">
            <option value="">No homepage promotion</option>
            {(events ?? []).map((event) => <option key={event.id} value={event.id}>{event.event_type === "campaign" ? "Campaign · " : "Event · "}{event.title}</option>)}
          </select>
          <label htmlFor="announcement_id" className="mt-7 block text-xs font-bold uppercase tracking-[0.12em] text-[#6B6A65]">Or feature an announcement</label>
          <select id="announcement_id" name="announcement_id" defaultValue={selectedAnnouncement} className="mt-3 w-full border border-[#D1D0CA] bg-[#FAF9F6] px-4 py-3 text-sm text-[#1A1917]">
            <option value="">No announcement selected</option>
            {(announcements ?? []).map((item) => <option key={item.id} value={item.id}>{item.title}</option>)}
          </select>
          <p className="mt-2 text-xs leading-5 text-[#8C8B85]">Choose one item only. Published content and its uploaded artwork will be used automatically.</p>

          <div className="mt-8 grid gap-5 sm:grid-cols-2">
            <div>
              <label htmlFor="starts_at" className="block text-xs font-bold uppercase tracking-[0.12em] text-[#6B6A65]">Display from · Kampala time</label>
              <input id="starts_at" name="starts_at" type="datetime-local" required defaultValue={startDefault} className="mt-3 w-full border border-[#D1D0CA] bg-[#FAF9F6] px-3 py-3 text-sm" />
            </div>
            <div>
              <label htmlFor="ends_at" className="block text-xs font-bold uppercase tracking-[0.12em] text-[#6B6A65]">Hide after · optional</label>
              <input id="ends_at" name="ends_at" type="datetime-local" defaultValue={endDefault} className="mt-3 w-full border border-[#D1D0CA] bg-[#FAF9F6] px-3 py-3 text-sm" />
            </div>
          </div>

          <div className="mt-8">
            <label htmlFor="is_enabled" className="block text-xs font-bold uppercase tracking-[0.12em] text-[#6B6A65]">Promotion status</label>
            <select id="is_enabled" name="is_enabled" defaultValue={promotion?.is_enabled ? "true" : "false"} className="mt-3 w-full border border-[#D1D0CA] bg-[#FAF9F6] px-4 py-3 text-sm">
              <option value="true">Enable for the selected display window</option>
              <option value="false">Keep disabled</option>
            </select>
          </div>

          <div className="mt-9 flex flex-wrap items-center gap-5">
            <button type="submit" className="bg-[#CC1120] px-6 py-3.5 text-sm font-semibold text-white transition hover:bg-[#A50E1A]">Save promotion</button>
            <Link href="/" target="_blank" className="text-sm font-semibold text-[#6B6A65] underline underline-offset-4 hover:text-[#CC1120]">View homepage</Link>
          </div>
        </form>

        <aside className="border-t border-[#D1D0CA] pt-6 lg:border-l lg:border-t-0 lg:pl-7 lg:pt-0">
          <p className="eyebrow">Current display</p>
          <p className="mt-3 text-2xl text-[#1A1917]">{activeNow ? "Promotion is live" : promotion?.is_enabled ? "Scheduled or outside display window" : "No live promotion"}</p>
          <p className="mt-3 text-sm leading-6 text-[#6B6A65]">{activeNow ? "The selected published content is currently eligible to appear beneath the homepage hero." : "When no enabled promotion is within its display window, the homepage strip stays hidden and leaves no blank space."}</p>
          <div className="mt-7 border-t border-[#E8E7E1] pt-5 text-xs leading-6 text-[#8C8B85]">
            <p>One promotion at a time.</p>
            <p>Start and end times use Uganda time (UTC+3).</p>
            <p>Past events and drafts cannot be promoted.</p>
          </div>
        </aside>
      </div>
    </section>
  );
}
