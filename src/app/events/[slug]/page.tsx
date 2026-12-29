import type { Metadata } from "next";
import Link from "next/link";
import { Suspense } from "react";
import { notFound } from "next/navigation";
import { connection } from "next/server";
import { createClient } from "@/lib/supabase/server";
import { isPreviewDeployment, PREVIEW_SAMPLE_EVENT } from "@/lib/preview-samples";

type Props = { params: Promise<{ slug: string }> };

function formatDate(value: string | null) {
  if (!value) return "Date to be announced";
  return new Intl.DateTimeFormat("en-UG", {
    dateStyle: "full",
    timeStyle: "short",
    timeZone: "Africa/Kampala",
  }).format(new Date(value));
}

async function loadEvent(slug: string) {
  const supabase = await createClient();
  const { data } = await supabase
    .from("events")
    .select("id, title, slug, summary, description, event_type, starts_at, ends_at, venue, poster_path, banner_path, registration_url, contact_name, contact_phone, status, published_at")
    .eq("slug", slug)
    .in("status", ["published", "archived"])
    .not("published_at", "is", null)
    .lte("published_at", new Date().toISOString())
    .maybeSingle();
  const sample = isPreviewDeployment && slug === PREVIEW_SAMPLE_EVENT.slug ? {
    id: "preview-sample-event", title: PREVIEW_SAMPLE_EVENT.title, slug: PREVIEW_SAMPLE_EVENT.slug,
    summary: PREVIEW_SAMPLE_EVENT.summary, description: PREVIEW_SAMPLE_EVENT.description,
    event_type: PREVIEW_SAMPLE_EVENT.event_type, starts_at: PREVIEW_SAMPLE_EVENT.starts_at,
    ends_at: PREVIEW_SAMPLE_EVENT.ends_at, venue: PREVIEW_SAMPLE_EVENT.venue,
    poster_path: null, banner_path: null, registration_url: null, contact_name: null,
    contact_phone: null, status: "published", published_at: new Date().toISOString(),
  } : null;
  return { supabase, event: data ?? sample };
}

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const { slug } = await params;
  const { event } = await loadEvent(slug);
  if (!event) return { title: "Event not found" };
  return {
    title: event.title,
    description: event.summary ?? event.description?.slice(0, 155) ?? "A gathering at Salvation Church Uganda.",
  };
}

async function PublicEventContent({ params }: Props) {
  await connection();
  const { slug } = await params;
  const { supabase, event } = await loadEvent(slug);
  if (!event) notFound();

  const isSample = event.slug === PREVIEW_SAMPLE_EVENT.slug && isPreviewDeployment;\n  const heroPath = event.banner_path ?? event.poster_path;
  const heroImage = heroPath
    ? await supabase.storage.from("church-media").createSignedUrl(heroPath, 3600)
    : { data: null };
  const posterImage = event.poster_path && event.poster_path !== heroPath
    ? await supabase.storage.from("church-media").createSignedUrl(event.poster_path, 3600)
    : { data: null };
  const heroImageUrl = heroImage.data?.signedUrl ?? (isSample ? PREVIEW_SAMPLE_EVENT.image : null);\n  const phoneDigits = (event.contact_phone ?? "").replace(/[^0-9]/g, "");
  const whatsappUrl = phoneDigits ? "https://wa.me/" + phoneDigits : null;

  return (
    <>
      <section className="relative isolate overflow-hidden bg-[#1A1917] pt-32 pb-16 sm:pt-40 sm:pb-20">
        {heroImageUrl ? (
          <div className="absolute inset-0 -z-10">
            {/* eslint-disable-next-line @next/next/no-img-element */}
            <img src={heroImageUrl} alt="" className="h-full w-full object-cover opacity-35" />
          </div>
        ) : null}
        <div className="absolute inset-0 -z-10 bg-gradient-to-r from-[#1A1917]/95 via-[#1A1917]/80 to-[#1A1917]/50" />
        <div className="container-content">
          <Link href="/events" className="text-xs font-semibold uppercase tracking-[0.14em] text-white/55 transition hover:text-white">← All gatherings</Link>
          <p className="eyebrow mt-10 text-[#E05A64]">{isSample ? "Preview test · Not a real event" : event.event_type === "campaign" ? "Church campaign" : "Special gathering"}</p>
          <h1 className="mt-4 max-w-4xl text-5xl leading-[0.98] text-[#FAF9F6] sm:text-6xl md:text-7xl">{event.title}</h1>
          {event.summary ? <p className="mt-6 max-w-2xl text-base leading-8 text-white/70 sm:text-lg">{event.summary}</p> : null}
        </div>
      </section>

      <section className="section-padding bg-[#FAF9F6]">
        <div className="container-content grid gap-12 lg:grid-cols-[minmax(0,1fr)_340px]">
          <div>
            {posterImage.data?.signedUrl || isSample ? (
              <div className="mb-10 max-w-xl overflow-hidden bg-[#E8E7E1]">
                {/* eslint-disable-next-line @next/next/no-img-element */}
                <img src={posterImage.data?.signedUrl ?? PREVIEW_SAMPLE_EVENT.image} alt={"Poster for " + event.title} className="h-auto w-full object-contain" />
              </div>
            ) : null}
            <p className="eyebrow">About this {event.event_type === "campaign" ? "campaign" : "gathering"}</p>
            <div className="mt-5 whitespace-pre-line text-base leading-8 text-[#44433F]">
              {event.description || event.summary || "More details will be shared soon."}
            </div>
          </div>

          <aside className="h-fit border border-[#D1D0CA] bg-white p-6 sm:p-8">
            <p className="eyebrow">Plan to attend</p>
            <div className="mt-6 space-y-6">
              <div>
                <p className="text-xs font-semibold uppercase tracking-[0.12em] text-[#8C8B85]">Date & time</p>
                <p className="mt-2 text-sm leading-6 text-[#1A1917]">{formatDate(event.starts_at)}</p>
                {event.ends_at ? <p className="mt-1 text-xs text-[#6B6A65]">Until {formatDate(event.ends_at)}</p> : null}
              </div>
              {event.venue ? <div><p className="text-xs font-semibold uppercase tracking-[0.12em] text-[#8C8B85]">Venue</p><p className="mt-2 text-sm leading-6 text-[#1A1917]">{event.venue}</p></div> : null}
              {event.contact_name || event.contact_phone ? (
                <div>
                  <p className="text-xs font-semibold uppercase tracking-[0.12em] text-[#8C8B85]">Contact</p>
                  {event.contact_name ? <p className="mt-2 text-sm text-[#1A1917]">{event.contact_name}</p> : null}
                  {event.contact_phone ? <p className="mt-1 text-sm text-[#6B6A65]">{event.contact_phone}</p> : null}
                </div>
              ) : null}
            </div>
            {event.registration_url ? <a href={event.registration_url} target="_blank" rel="noopener noreferrer" className="mt-8 inline-flex w-full items-center justify-center bg-[#CC1120] px-5 py-4 text-sm font-semibold text-white transition hover:bg-[#A50E1A]">Register / Learn more</a> : null}
            {whatsappUrl ? <a href={whatsappUrl} target="_blank" rel="noopener noreferrer" className="mt-3 inline-flex w-full items-center justify-center border border-[#D1D0CA] px-5 py-3.5 text-sm font-semibold text-[#2C2B28] transition hover:border-[#CC1120] hover:text-[#CC1120]">Ask us on WhatsApp</a> : null}
          </aside>
        </div>
      </section>

      <section className="bg-[#1A1917] py-12">
        <div className="container-content flex flex-col gap-5 sm:flex-row sm:items-center sm:justify-between">
          <div><p className="eyebrow text-[#E05A64]">Salvation Church Uganda</p><p className="mt-2 font-display text-3xl text-white">Come Experience the Difference.</p></div>
          <Link href="/visit" className="inline-flex items-center justify-center bg-white px-6 py-3.5 text-sm font-semibold text-[#1A1917] transition hover:bg-[#E8E7E1]">Plan your visit</Link>
        </div>
      </section>
    </>
  );
}

export default function PublicEventPage(props: Props) {
  return (
    <Suspense fallback={<div className="min-h-[70vh] bg-[#FAF9F6]" aria-hidden="true" />}>
      <PublicEventContent {...props} />
    </Suspense>
  );
}
