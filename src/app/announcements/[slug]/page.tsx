import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { connection } from "next/server";
import { createClient } from "@/lib/supabase/server";
import { Suspense } from "react";
import { isPreviewDeployment, PREVIEW_SAMPLE_ANNOUNCEMENT } from "@/lib/preview-samples";

type Props = { params: Promise<{ slug: string }> };
const labels: Record<string, string> = {
  general: "Church update", service_change: "Service update", ministry: "Ministry programme",
  visiting_minister: "Visiting minister", community: "Community", notice: "Important notice",
};

async function loadAnnouncement(slug: string) {
  const supabase = await createClient();
  const now = new Date().toISOString();
  const { data } = await supabase.from("announcements")
    .select("title,slug,body,announcement_type,starts_at,ends_at,status,published_at,image_path")
    .eq("slug", slug)
    .in("status", ["published", "archived"])
    .not("published_at", "is", null)
    .lte("published_at", now)
    .maybeSingle();
  if (data?.status === "published" && ((data.starts_at && data.starts_at > now) || (data.ends_at && data.ends_at <= now))) return { supabase, item: null };
  const sample = isPreviewDeployment && slug === PREVIEW_SAMPLE_ANNOUNCEMENT.slug ? {
    title: PREVIEW_SAMPLE_ANNOUNCEMENT.title, slug: PREVIEW_SAMPLE_ANNOUNCEMENT.slug,
    body: PREVIEW_SAMPLE_ANNOUNCEMENT.body, announcement_type: PREVIEW_SAMPLE_ANNOUNCEMENT.announcement_type,
    starts_at: PREVIEW_SAMPLE_ANNOUNCEMENT.starts_at, ends_at: PREVIEW_SAMPLE_ANNOUNCEMENT.ends_at,
    status: "published", published_at: now, image_path: null,
  } : null;
  return { supabase, item: data ?? sample };
}

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const { slug } = await params;
  const { supabase, item } = await loadAnnouncement(slug);
  return item ? { title: item.title, description: item.body.slice(0, 155) } : { title: "Announcement not found" };
}

async function AnnouncementContent({ params }: Props) {
  await connection();
  const { slug } = await params;
  const { supabase, item } = await loadAnnouncement(slug);
  if (!item) notFound();
  const image = item.image_path ? await supabase.storage.from("church-media").createSignedUrl(item.image_path, 3600) : { data: null };\n  const imageUrl = image.data?.signedUrl ?? (item.slug === PREVIEW_SAMPLE_ANNOUNCEMENT.slug && isPreviewDeployment ? PREVIEW_SAMPLE_ANNOUNCEMENT.image : null);
  return <main>
    <section className="bg-[#1A1917] pb-16 pt-36 sm:pb-20 sm:pt-44">
      <div className="container-content">
        <Link href="/announcements" className="text-xs font-semibold uppercase tracking-[0.14em] text-white/55 hover:text-white">← All announcements</Link>
        <p className="eyebrow mt-10 text-[#E05A64]">{item.slug === PREVIEW_SAMPLE_ANNOUNCEMENT.slug && isPreviewDeployment ? "Preview test · Not an official notice" : labels[item.announcement_type] ?? "Church update"}</p>
        <h1 className="mt-4 max-w-4xl font-display text-5xl leading-[0.98] text-[#FAF9F6] sm:text-6xl md:text-7xl">{item.title}</h1>
      </div>
    </section>
    <section className="section-padding bg-[#FAF9F6]">
      <div className="container-content max-w-3xl">
        {imageUrl ? <div className="mb-10 max-w-2xl overflow-hidden bg-[#E8E7E1]"><img src={imageUrl} alt={"Artwork for " + item.title} className="h-auto w-full object-contain" /></div> : null}
        <div className="whitespace-pre-line text-base leading-8 text-[#44433F]">{item.body}</div>
        {item.ends_at ? <p className="mt-10 border-t border-[#D1D0CA] pt-5 text-xs text-[#8C8B85]">This notice is current until {new Intl.DateTimeFormat("en-UG", { dateStyle: "full", timeStyle: "short", timeZone: "Africa/Kampala" }).format(new Date(item.ends_at))}.</p> : null}
        <Link href="/announcements" className="mt-10 inline-flex border-b border-[#CC1120] pb-1 text-sm font-semibold text-[#CC1120]">Back to announcements</Link>
      </div>
    </section>
  </main>;
}

export default function AnnouncementPage(props: Props) {
  return <Suspense fallback={<div className="min-h-[65vh] bg-[#FAF9F6]" aria-hidden="true" />}><AnnouncementContent {...props} /></Suspense>;
}
