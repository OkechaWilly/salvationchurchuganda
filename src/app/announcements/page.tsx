import type { Metadata } from "next";
import Link from "next/link";
import { Suspense } from "react";
import { connection } from "next/server";
import { createClient } from "@/lib/supabase/server";
import Image from "next/image";
import { isPreviewDeployment, PREVIEW_SAMPLE_ANNOUNCEMENT } from "@/lib/preview-samples";

async function AnnouncementCardArtwork({ path, title }: { path: string; title: string }) {
  const supabase = await createClient();
  const { data } = await supabase.storage.from("church-media").createSignedUrl(path, 3600);
  if (!data?.signedUrl) return null;
  return <div className="relative mb-5 aspect-[16/9] overflow-hidden bg-[#E8E7E1]"><Image src={data.signedUrl} alt={"Artwork for " + title} fill unoptimized sizes="(max-width: 768px) 100vw, 33vw" className="object-cover" /></div>;
}

export const metadata: Metadata = {
  title: "Announcements",
  description: "Church notices, service updates and ministry news from Salvation Church Uganda.",
};

const labels: Record<string, string> = {
  general: "Church update", service_change: "Service update", ministry: "Ministry programme",
  visiting_minister: "Visiting minister", community: "Community", notice: "Important notice",
};

async function AnnouncementsContent() {
  await connection();
  const supabase = await createClient();
  const now = new Date().toISOString();
  const { data: items } = await supabase.from("announcements")
    .select("id,title,slug,body,announcement_type,starts_at,ends_at,status,published_at,image_path")
    .in("status", ["published", "archived"])
    .not("published_at", "is", null)
    .lte("published_at", now)
    .order("published_at", { ascending: false })
    .limit(60);
  const visible = (items ?? []).filter((item) =>
    item.status === "archived" || ((!item.starts_at || item.starts_at <= now) && (!item.ends_at || item.ends_at > now))
  );
  const current = visible.filter((item) => item.status === "published");
  const archive = visible.filter((item) => item.status === "archived");

  return <main>
    <section className="bg-[#1A1917] pb-16 pt-36 sm:pb-20 sm:pt-44">
      <div className="container-content">
        <p className="eyebrow text-[#E05A64]">Stay informed</p>
        <h1 className="mt-4 max-w-3xl font-display text-5xl leading-[0.98] text-[#FAF9F6] sm:text-6xl md:text-7xl">News &<br/><span className="italic text-white/55">announcements.</span></h1>
        <p className="mt-6 max-w-xl text-base leading-8 text-white/65">Important updates, service information and things happening in the life of our church community.</p>
      </div>
    </section>
    <section className="section-padding bg-[#FAF9F6]">
      <div className="container-content">
        <p className="eyebrow mb-3">The latest</p>
        <h2 className="font-display text-4xl text-[#1A1917] sm:text-5xl">Church updates</h2>
        {current.length ? <div className="mt-9 grid gap-x-10 sm:grid-cols-2 lg:grid-cols-3">
          {current.map((item) => <article key={item.id} className="border-t border-[#D1D0CA] py-6">
            {item.image_path ? <AnnouncementCardArtwork path={item.image_path} title={item.title} /> : null}
            <p className="text-[10px] font-bold uppercase tracking-[0.14em] text-[#CC1120]">{labels[item.announcement_type] ?? "Church update"}</p>
            <h3 className="mt-3 font-display text-2xl leading-tight text-[#1A1917]">{item.title}</h3>
            <p className="mt-3 line-clamp-4 whitespace-pre-line text-sm leading-6 text-[#6B6A65]">{item.body}</p>
            <Link href={`/announcements/${item.slug}`} className="mt-5 inline-flex border-b border-[#CC1120] pb-1 text-xs font-semibold text-[#CC1120]">Read announcement</Link>
          </article>)}
        </div> : isPreviewDeployment ? <article className="mt-9 max-w-2xl border-t border-[#D1D0CA] py-6">
          <div className="relative mb-5 aspect-[16/9] overflow-hidden bg-[#E8E7E1]"><img src={PREVIEW_SAMPLE_ANNOUNCEMENT.image} alt="Sample preview artwork" className="h-full w-full object-cover" /></div>
          <p className="text-[10px] font-bold uppercase tracking-[0.14em] text-[#CC1120]">Preview test · Not an official notice</p>
          <h3 className="mt-3 font-display text-2xl leading-tight text-[#1A1917]">{PREVIEW_SAMPLE_ANNOUNCEMENT.title}</h3>
          <p className="mt-3 text-sm leading-6 text-[#6B6A65]">{PREVIEW_SAMPLE_ANNOUNCEMENT.body}</p>
          <Link href={"/announcements/" + PREVIEW_SAMPLE_ANNOUNCEMENT.slug} className="mt-5 inline-flex border-b border-[#CC1120] pb-1 text-xs font-semibold text-[#CC1120]">Read sample notice</Link>
        </article> : <p className="mt-8 border-y border-[#D1D0CA] py-12 text-sm text-[#6B6A65]">There are no current announcements. Please check back for updates.</p>}
        {archive.length ? <div className="mt-16 border-t border-[#D1D0CA] pt-10">
          <p className="eyebrow mb-3">From our records</p><h2 className="font-display text-3xl text-[#1A1917]">Past notices</h2>
          <div className="mt-6 divide-y divide-[#E8E7E1]">{archive.map((item) => <Link key={item.id} href={`/announcements/${item.slug}`} className="flex flex-col gap-2 py-4 sm:flex-row sm:items-center sm:justify-between"><span className="text-sm font-semibold text-[#1A1917]">{item.title}</span><span className="text-xs text-[#8C8B85]">{labels[item.announcement_type] ?? "Church update"}</span></Link>)}</div>
        </div> : null}
      </div>
    </section>
  </main>;
}

export default function AnnouncementsPage() {
  return <Suspense fallback={<div className="min-h-[60vh] bg-[#FAF9F6]" aria-hidden="true" />}><AnnouncementsContent /></Suspense>;
}
