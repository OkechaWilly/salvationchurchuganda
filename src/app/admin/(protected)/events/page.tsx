import Link from "next/link";
import { connection } from "next/server";
import { createClient } from "@/lib/supabase/server";

type SearchParams = Promise<{
  created?: string;
  updated?: string;
  archived?: string;
  error?: string;
}>;

function formatDate(value: string | null) {
  if (!value) return "Date to be confirmed";
  return new Intl.DateTimeFormat("en-UG", {
    dateStyle: "medium",
    timeStyle: "short",
    timeZone: "Africa/Kampala",
  }).format(new Date(value));
}

export default async function AdminEventsPage({ searchParams }: { searchParams: SearchParams }) {
  await connection();
  const params = await searchParams;
  const supabase = await createClient();

  const { data: claims } = await supabase.auth.getClaims();
  const userId = claims?.claims.sub ?? "";
  const [{ data: profile }, { data: events, error }] = await Promise.all([
    supabase.from("staff_profiles").select("role").eq("id", userId).maybeSingle(),
    supabase.from("events").select("id, title, slug, event_type, starts_at, ends_at, venue, status, created_at").order("created_at", { ascending: false }),
  ]);

  const canEdit = profile?.role === "admin" || profile?.role === "editor";
  const notice = params.created ? "Event saved successfully." : params.updated ? "Event changes saved." : params.archived ? "Event moved to the archive." : null;
  const errorMessage = params.error === "missing" ? "That event could not be found." : params.error ? "Something went wrong. Please refresh and try again." : null;

  return (
    <section className="container-content py-10 sm:py-14">
      <div className="flex flex-col gap-6 sm:flex-row sm:items-end sm:justify-between">
        <div>
          <Link href="/admin" className="text-xs font-semibold uppercase tracking-[0.14em] text-[#8C8B85] transition hover:text-[#CC1120]">Dashboard</Link>
          <p className="eyebrow mt-6">Content management</p>
          <h1 className="mt-2 text-4xl sm:text-5xl">Events & campaigns</h1>
          <p className="mt-3 max-w-xl text-sm leading-7 text-[#6B6A65]">Manage upcoming gatherings, special programmes and church-wide initiatives.</p>
        </div>
        {canEdit ? <Link href="/admin/events/new" className="inline-flex items-center justify-center bg-[#CC1120] px-5 py-3.5 text-sm font-semibold text-white transition hover:bg-[#A50E1A]">Create new</Link> : null}
      </div>

      {notice ? <p role="status" className="mt-8 border-l-2 border-[#477A58] bg-[#EAF1EB] px-4 py-3 text-sm text-[#31543C]">{notice}</p> : null}
      {errorMessage ? <p role="alert" className="mt-8 border-l-2 border-[#CC1120] bg-[#F5E5E7] px-4 py-3 text-sm text-[#7D1720]">{errorMessage}</p> : null}
      {error ? <p role="alert" className="mt-8 border-l-2 border-[#CC1120] bg-[#F5E5E7] px-4 py-3 text-sm text-[#7D1720]">Events could not be loaded. Please try again.</p> : null}

      <div className="mt-10 border-y border-[#D1D0CA]">
        {(events ?? []).length ? (events ?? []).map((event) => (
          <article key={event.id} className="grid gap-4 border-b border-[#E8E7E1] py-6 last:border-b-0 sm:grid-cols-[1fr_auto] sm:items-center">
            <div>
              <div className="flex flex-wrap items-center gap-2">
                <span className={`px-2 py-1 text-[10px] font-bold uppercase tracking-[0.12em] ${event.status === "published" ? "bg-[#EAF1EB] text-[#31543C]" : event.status === "archived" ? "bg-[#E8E7E1] text-[#6B6A65]" : "bg-[#F5E5E7] text-[#7D1720]"}`}>{event.status}</span>
                <span className="text-[10px] font-semibold uppercase tracking-[0.12em] text-[#8C8B85]">{event.event_type === "campaign" ? "Campaign" : "Event"}</span>
              </div>
              <h2 className="mt-2 text-2xl text-[#1A1917]">{event.title}</h2>
              <p className="mt-1 text-sm text-[#6B6A65]">{formatDate(event.starts_at)}{event.venue ? ` · ${event.venue}` : ""}</p>
              <p className="mt-1 text-xs text-[#8C8B85]">/{event.slug}</p>
            </div>
            <div className="flex items-center gap-4">
              {event.status === "published" ? <Link href={`/events/${event.slug}`} target="_blank" className="text-xs font-semibold text-[#6B6A65] underline underline-offset-4 hover:text-[#CC1120]">View page</Link> : null}
              {canEdit && event.status !== "archived" ? <Link href={`/admin/events/${event.id}/edit`} className="text-xs font-semibold text-[#CC1120] underline underline-offset-4">Edit</Link> : null}
            </div>
          </article>
        )) : (
          <div className="py-16 text-center">
            <p className="font-display text-3xl text-[#1A1917]">Nothing here yet</p>
            <p className="mx-auto mt-3 max-w-md text-sm leading-7 text-[#6B6A65]">Your events and campaigns will appear here. Create a draft first, then publish when the details are ready.</p>
            {canEdit ? <Link href="/admin/events/new" className="mt-6 inline-flex bg-[#1A1917] px-5 py-3 text-sm font-semibold text-white hover:bg-[#CC1120]">Create your first event</Link> : null}
          </div>
        )}
      </div>
      <p className="mt-6 text-xs text-[#8C8B85]">{claims?.claims.sub ? "Changes are restricted by your staff role." : ""} Archived events remain in the system rather than being permanently deleted.</p>
    </section>
  );
}
