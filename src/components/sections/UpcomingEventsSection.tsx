import Link from "next/link";
import { connection } from "next/server";
import { createClient } from "@/lib/supabase/server";
import { isPreviewDeployment, PREVIEW_SAMPLE_EVENT } from "@/lib/preview-samples";

export async function UpcomingEventsSection() {
  await connection();
  const supabase = await createClient();
  const { data } = await supabase
    .from("events")
    .select("id, title, slug, summary, event_type, starts_at, venue, poster_path, banner_path, status")
    .in("status", ["published", "archived"])
    .order("starts_at", { ascending: true, nullsFirst: false })
    .limit(30);

  const now = Date.now();
  const realUpcoming = (data ?? []).filter((event) =>
    event.status === "published" && (!event.starts_at || new Date(event.starts_at).getTime() >= now)
  );
  const past = (data ?? []).filter((event) =>
    event.status === "archived" || (event.starts_at && new Date(event.starts_at).getTime() < now)
  ).sort((a, b) => (b.starts_at ?? "").localeCompare(a.starts_at ?? ""));
  const sampleEvent = isPreviewDeployment && realUpcoming.length === 0 && past.length === 0 ? {
    id: "preview-sample-event",
    title: PREVIEW_SAMPLE_EVENT.title,
    slug: PREVIEW_SAMPLE_EVENT.slug,
    summary: PREVIEW_SAMPLE_EVENT.summary,
    event_type: PREVIEW_SAMPLE_EVENT.event_type,
    starts_at: PREVIEW_SAMPLE_EVENT.starts_at,
    venue: PREVIEW_SAMPLE_EVENT.venue,
    poster_path: null,
    banner_path: null,
    status: "published",
  } : null;
  const upcoming = sampleEvent ? [sampleEvent] : realUpcoming;

  if (!upcoming.length && !past.length) return null;

  const featured = upcoming[0];
  const path = featured?.banner_path ?? featured?.poster_path;
  const image = path ? await supabase.storage.from("church-media").createSignedUrl(path, 3600) : { data: null };
  const imageUrl = image.data?.signedUrl ?? (featured?.slug === PREVIEW_SAMPLE_EVENT.slug && isPreviewDeployment ? PREVIEW_SAMPLE_EVENT.image : null);

  return (
    <>
      {featured ? (
        <section className="section-padding bg-[#FAF9F6]">
          <div className="container-content">
            <p className="eyebrow mb-3">{featured?.slug === PREVIEW_SAMPLE_EVENT.slug && isPreviewDeployment ? "Preview test content" : "Coming up at Salvation"}</p>
            <h2 className="font-display text-4xl text-[#1A1917] sm:text-5xl">Special events</h2>
            <p className="mt-4 mb-10 max-w-xl text-base leading-relaxed text-stone-500">Gather with us for the moments and programmes happening beyond our regular weekly rhythm.</p>
            <Link href={"/events/" + featured.slug} className="group grid overflow-hidden border border-[#E8E7E1] bg-white md:grid-cols-[1.1fr_0.9fr]">
              <div className="relative min-h-[260px] overflow-hidden bg-[#E8E7E1] md:min-h-[390px]">
                {imageUrl ? (
                  <img src={imageUrl} alt={"Artwork for " + featured.title} className="absolute inset-0 h-full w-full object-cover" />
                ) : <div className="absolute inset-0 flex items-center justify-center bg-[#1A1917] px-8 text-center font-display text-4xl text-white">{featured.title}</div>}
              </div>
              <div className="flex flex-col justify-center p-7 sm:p-10 lg:p-14">
                <p className="eyebrow">{featured.event_type === "campaign" ? "Featured campaign" : "Featured gathering"}</p>
                <h3 className="mt-4 font-display text-4xl leading-tight text-[#1A1917] sm:text-5xl">{featured.title}</h3>
                {featured.summary ? <p className="mt-5 text-sm leading-7 text-[#6B6A65]">{featured.summary}</p> : null}
                <p className="mt-6 text-xs font-semibold uppercase tracking-[0.1em] text-[#8C8B85]">{featured.starts_at ? new Intl.DateTimeFormat("en-UG", { dateStyle: "full", timeZone: "Africa/Kampala" }).format(new Date(featured.starts_at)) : "Date to be announced"}{featured.venue ? " · " + featured.venue : ""}</p>
                <span className="mt-8 inline-flex w-fit border-b border-[#CC1120] pb-1 text-sm font-semibold text-[#CC1120]">Explore this event</span>
              </div>
            </Link>
            {upcoming.length > 1 ? (
              <div className="mt-6 grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
                {upcoming.slice(1, 5).map((event) => (
                  <Link key={event.id} href={"/events/" + event.slug} className="group border-t border-[#D1D0CA] py-5">
                    <p className="text-[10px] font-bold uppercase tracking-[0.14em] text-[#8C8B85]">{event.event_type === "campaign" ? "Campaign" : "Upcoming event"}</p>
                    <h3 className="mt-2 font-display text-2xl text-[#1A1917]">{event.title}</h3>
                    {event.starts_at ? <p className="mt-3 text-xs text-[#6B6A65]">{new Intl.DateTimeFormat("en-UG", { dateStyle: "medium", timeZone: "Africa/Kampala" }).format(new Date(event.starts_at))}</p> : null}
                    {event.summary ? <p className="mt-3 line-clamp-3 text-sm leading-6 text-[#6B6A65]">{event.summary}</p> : null}
                  </Link>
                ))}
              </div>
            ) : null}
          </div>
        </section>
      ) : null}
      {past.length ? (
        <section className="section-padding bg-[#FAF9F6]">
          <div className="container-content">
            <p className="eyebrow mb-3">Remembering together</p>
            <h2 className="font-display text-4xl text-[#1A1917] sm:text-5xl">Past gatherings</h2>
            <div className="mt-8 grid gap-x-8 sm:grid-cols-2 lg:grid-cols-3">
              {past.slice(0, 6).map((event) => (
                <Link key={event.id} href={"/events/" + event.slug} className="border-t border-[#D1D0CA] py-5">
                  <p className="text-[10px] font-bold uppercase tracking-[0.14em] text-[#8C8B85]">{event.starts_at ? new Intl.DateTimeFormat("en-UG", { dateStyle: "medium", timeZone: "Africa/Kampala" }).format(new Date(event.starts_at)) : "Past gathering"}</p>
                  <h3 className="mt-2 font-display text-2xl text-[#1A1917]">{event.title}</h3>
                  {event.summary ? <p className="mt-2 text-sm leading-6 text-[#6B6A65]">{event.summary}</p> : null}
                </Link>
              ))}
            </div>
          </div>
        </section>
      ) : null}
    </>
  );
}
