import type { Metadata } from "next";
import { Suspense } from "react";
import Link from "next/link";
import Image from "next/image";
import { ArrowUpRight } from "lucide-react";
import { connection } from "next/server";
import { createClient } from "@/lib/supabase/server";

export const metadata: Metadata = {
  title: "Ministries",
  description:
    "Discover ways to connect at Salvation Church Uganda, including Sunday School for little children.",
};

async function MinistriesContent() {
  await connection();
  const supabase = await createClient();
  const { data: ministryRows } = await supabase.from("ministries").select("id,name,slug,summary,description,image_path,sort_order").eq("status", "published").not("published_at", "is", null).lte("published_at", new Date().toISOString()).order("sort_order", { ascending: true }).order("created_at", { ascending: false });
  const additionalMinistries = await Promise.all((ministryRows ?? []).filter((item) => item.slug !== "sunday-school").map(async (item) => {
    let imageUrl: string | null = null;
    if (item.image_path) {
      const { data } = await supabase.storage.from("church-media").createSignedUrl(item.image_path, 3600);
      imageUrl = data?.signedUrl ?? null;
    }
    return { ...item, imageUrl };
  }));

  return (
    <>
      <section className="relative isolate min-h-[48svh] md:min-h-[54svh] flex items-end overflow-hidden bg-[#1A1917] text-white">
        <div className="absolute inset-0 -z-20">
          <Image src="/images/church/Sundayschool%20banner%20-.jpeg" alt="" fill priority sizes="100vw" className="object-cover object-center brightness-[1.1]" />
        </div>
        <div className="absolute inset-0 -z-10 bg-gradient-to-r from-[#1A1917]/90 via-[#1A1917]/65 to-[#1A1917]/25" />
        <div className="absolute inset-0 -z-10 bg-gradient-to-t from-[#1A1917]/40 via-transparent to-transparent" />
        <div className="container-content w-full py-24 md:py-32">
          <div className="max-w-3xl">
            <p className="eyebrow text-[#F08088] mb-5">Life Together</p>
            <h1 className="font-display text-5xl sm:text-6xl md:text-7xl text-[#FAF9F6] leading-[0.96] max-w-3xl">
              Find your place<br />in the life of the church.
            </h1>
            <p className="text-white/80 text-base sm:text-lg max-w-xl mt-6 leading-relaxed">
              Church is more than a Sunday gathering. Discover the ways to connect with the Salvation Church Uganda community.
            </p>
          </div>
        </div>
      </section>

      <section className="section-padding bg-[#FAF9F6]" aria-labelledby="ministries-heading">
        <div className="container-content">
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-10 lg:gap-16 items-center">
            <div className="lg:col-span-7 relative aspect-[16/10] overflow-hidden bg-stone-200">
              <Image
                src="/images/church/Sunday%20sch6%20-.jpeg"
                alt="Children taking part in the Sunday School programme"
                fill
                className="object-cover brightness-[1.05]"
              />
              <div className="absolute inset-0 bg-gradient-to-t from-black/65 to-transparent" />
              <p className="absolute bottom-5 left-5 text-xs text-white uppercase tracking-[0.2em]">Children &amp; Families</p>
            </div>
            <div className="lg:col-span-5 space-y-5">
              <p className="eyebrow text-[#CC1120]">For the little ones</p>
              <h2 id="ministries-heading" className="font-display text-4xl sm:text-5xl text-[#1A1917] leading-[1.05]">
                Sunday School
              </h2>
              <p className="text-stone-600 leading-relaxed">
                While the main church service is taking place, little children have a separate Sunday School programme.
              </p>
              <p className="text-stone-600 leading-relaxed text-sm">
                If you are planning to visit with children, contact the church team for current programme details and arrangements.
              </p>
              <Link
                href="/visit#kids"
                className="inline-flex items-center gap-2 text-[#CC1120] font-semibold text-sm hover:gap-3 transition-all"
              >
                Plan a visit <ArrowUpRight size={16} aria-hidden="true" />
              </Link>
            </div>
          </div>

          {additionalMinistries.length > 0 ? (
            <div className="mt-20 border-t border-[#E3E0D8] pt-12">
              <p className="eyebrow text-[#CC1120]">Life together</p>
              <h2 className="mt-3 font-display text-3xl sm:text-4xl text-[#1A1917]">More ways to belong.</h2>
              <div className="mt-8 grid gap-8 md:grid-cols-2">
                {additionalMinistries.map((ministry) => (
                  <article key={ministry.id} className="grid gap-5 sm:grid-cols-[minmax(0,0.9fr)_minmax(0,1.1fr)] sm:items-center">
                    {ministry.imageUrl ? <div className="relative aspect-[4/3] overflow-hidden bg-[#E8E7E1]"><Image src={ministry.imageUrl} alt={ministry.name} fill unoptimized sizes="(max-width: 640px) 100vw, 40vw" className="object-cover" /></div> : null}
                    <div>
                      <h3 className="font-display text-2xl text-[#1A1917]">{ministry.name}</h3>
                      {ministry.summary ? <p className="mt-3 text-sm leading-7 text-[#6B6A65]">{ministry.summary}</p> : null}
                      {ministry.description ? <p className="mt-2 text-sm leading-7 text-[#6B6A65]">{ministry.description}</p> : null}
                      <Link href="/connect" className="mt-4 inline-flex items-center gap-2 text-sm font-semibold text-[#CC1120]">Get in touch <ArrowUpRight size={15} aria-hidden="true" /></Link>
                    </div>
                  </article>
                ))}
              </div>
            </div>
          ) : null}

          <div className="border-t border-[#E3E0D8] mt-16 pt-8 flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
            <div>
              <p className="font-display text-2xl text-[#1A1917]">More ways to connect</p>
              <p className="text-sm text-stone-500 mt-1">Details about other ministry groups will be added as they are confirmed by the church.</p>
            </div>
            <Link href="/connect" className="inline-flex items-center gap-2 text-sm font-semibold text-[#CC1120]">
              Contact the church <ArrowUpRight size={15} aria-hidden="true" />
            </Link>
          </div>
        </div>
      </section>
    </>
  );
}


export default function MinistriesPage() {
  return <Suspense fallback={<section className="section-padding bg-[#FAF9F6]"><div className="container-content text-sm text-[#6B6A65]">Loading ministry information…</div></section>}><MinistriesContent /></Suspense>;
}
