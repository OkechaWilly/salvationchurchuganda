import type { Metadata } from "next";
import { Suspense } from "react";
import Link from "next/link";
import Image from "next/image";
import { ArrowUpRight, Phone } from "lucide-react";
import { CHURCH_CONTACT } from "@/lib/constants";
import { connection } from "next/server";
import { createClient } from "@/lib/supabase/server";

export const metadata: Metadata = {
  title: "Our Leadership",
  description:
    "Meet the leadership of Salvation Church Uganda in Namulanda.",
};

async function LeadershipContent() {
  await connection();
  const supabase = await createClient();
  const { data: profileRows } = await supabase.from("leadership_profiles").select("id,full_name,slug,role_title,biography,portrait_path,sort_order").eq("status", "published").not("published_at", "is", null).lte("published_at", new Date().toISOString()).order("sort_order", { ascending: true }).order("created_at", { ascending: false });
  const additionalProfiles = await Promise.all((profileRows ?? []).filter((profile) => !profile.full_name.toLowerCase().includes("nijel rawlins")).map(async (profile) => {
    let portraitUrl: string | null = null;
    if (profile.portrait_path) {
      const { data } = await supabase.storage.from("church-media").createSignedUrl(profile.portrait_path, 3600);
      portraitUrl = data?.signedUrl ?? null;
    }
    return { ...profile, portraitUrl };
  }));

  return (
    <>
      {/* ── Hero ─────────────────────────────────────────── */}
      <section className="relative isolate overflow-hidden bg-[#1A1917] text-white pt-36 pb-20 md:pt-44 md:pb-28">
        <div className="absolute inset-0 -z-10">
          <Image
            src="/images/church/COngregation_8%20-.jpeg"
            alt=""
            fill
            priority
            sizes="100vw"
            className="object-cover object-center brightness-[1.12] opacity-45"
          />
        </div>
        <div className="absolute inset-0 -z-10 bg-gradient-to-r from-[#1A1917]/85 via-[#1A1917]/70 to-[#1A1917]/30" />
        <div className="container-content">
          <p className="eyebrow text-[#E05A64] mb-5">Salvation Church Uganda</p>
          <h1 className="font-display text-5xl sm:text-6xl md:text-7xl text-[#FAF9F6] leading-[0.98] tracking-tight max-w-4xl">
            Leadership rooted in faith and service.
          </h1>
          <p className="text-white/65 text-base sm:text-lg leading-relaxed max-w-2xl mt-7">
            The people who lead and serve are part of the life of our church.
            We are sharing confirmed leadership information here as it is
            made available.
          </p>
        </div>
      </section>

      {/* ── Pastor profile — full editorial layout ────────── */}
      <section className="section-padding bg-[#FAF9F6]" aria-labelledby="pastor-heading">
        <div className="container-content">

          {/* Two-column portrait + text */}
          <div className="grid grid-cols-1 md:grid-cols-12 gap-9 md:gap-16 items-start">

            {/* Portrait block */}
            <div className="md:col-span-5 relative">
              <div className="relative aspect-[3/4] overflow-hidden bg-[#E8E7E1]">
                <Image
                  src="/images/church/Pr%20Nijel%2002%20-.JPG"
                  alt="Pastor Nijel Rawlins, Lead Pastor of Salvation Church Uganda"
                  fill
                  sizes="(max-width: 768px) 100vw, 42vw"
                  className="object-cover object-top"
                />
                <div className="absolute inset-0 bg-gradient-to-t from-black/55 via-transparent to-transparent" />
                <div className="absolute bottom-6 left-6 right-6">
                  <p className="text-[10px] uppercase tracking-[0.2em] text-white/60 mb-1">
                    Lead Pastor
                  </p>
                  <p className="font-display text-2xl text-white">
                    Pastor Nijel Rawlins
                  </p>
                  <p className="text-xs text-white/60 mt-1">
                    Salvation Church Uganda
                  </p>
                </div>
              </div>

              {/* Contact card below portrait */}
              <div className="mt-5 p-5 bg-white border border-[#E8E7E1]">
                <p className="text-xs uppercase tracking-widest text-stone-500 font-semibold mb-3">
                  Reach the church
                </p>
                <a
                  href={`tel:${CHURCH_CONTACT.phoneTel}`}
                  className="flex items-center gap-2 text-sm font-semibold text-[#1A1917] hover:text-[#CC1120] transition-colors"
                >
                  <Phone size={14} className="text-[#CC1120]" aria-hidden="true" />
                  {CHURCH_CONTACT.phone}
                </a>
                {CHURCH_CONTACT.alternatePhone && (
                  <a
                    href={`tel:${CHURCH_CONTACT.alternatePhoneTel}`}
                    className="flex items-center gap-2 text-sm text-stone-500 hover:text-[#CC1120] transition-colors mt-1.5"
                  >
                    <Phone size={14} className="opacity-0" aria-hidden="true" />
                    {CHURCH_CONTACT.alternatePhone}
                  </a>
                )}
              </div>
            </div>

            {/* Text */}
            <div className="md:col-span-7 md:pt-2">
              <p className="eyebrow text-[#CC1120] mb-4">Church leadership</p>
              <h2
                id="pastor-heading"
                className="font-display text-4xl sm:text-5xl text-[#1A1917] leading-tight"
              >
                Pastor Nijel Rawlins
              </h2>

              <div className="mt-6 space-y-4 max-w-xl">
                <p className="text-base text-[#6B6A65] leading-relaxed">
                  Pastor Nijel Rawlins leads Salvation Church Uganda. Further
                  details about his ministry, background and leadership team
                  will be added when the church has provided and approved the
                  information.
                </p>
              </div>

              {/* Divider */}
              <div className="border-t border-[#E8E7E1] mt-8 pt-8">
                <p className="text-xs uppercase tracking-widest text-stone-400 font-semibold mb-5">
                  What we believe
                </p>
                <div className="space-y-4">
                  {[
                    "A community of believers, rooted in faith and love.",
                    "Reaching our neighbourhood and nation with the gospel.",
                    "Raising the next generation in the ways of Jesus.",
                  ].map((line) => (
                    <div key={line} className="flex items-start gap-3">
                      <span className="mt-1.5 w-1.5 h-1.5 rounded-full bg-[#CC1120] shrink-0" />
                      <p className="text-sm text-stone-600 leading-relaxed">{line}</p>
                    </div>
                  ))}
                </div>
              </div>

              <Link
                href="/connect"
                className="inline-flex items-center gap-2 text-sm font-semibold text-[#CC1120] mt-8 hover:gap-3 transition-all"
              >
                Contact the church <ArrowUpRight size={15} aria-hidden="true" />
              </Link>
            </div>
          </div>
        </div>
      </section>

      {additionalProfiles.length > 0 ? (
        <section className="section-padding bg-white border-t border-[#E8E7E1]" aria-labelledby="leadership-team-heading">
          <div className="container-content">
            <p className="eyebrow text-[#CC1120]">Serving together</p>
            <h2 id="leadership-team-heading" className="mt-3 font-display text-4xl text-[#1A1917]">Our leadership team</h2>
            <div className="mt-10 grid gap-10 md:grid-cols-2">
              {additionalProfiles.map((profile) => (
                <article key={profile.id} className="grid gap-6 sm:grid-cols-[minmax(0,0.8fr)_minmax(0,1.2fr)] sm:items-start">
                  {profile.portraitUrl ? <div className="relative aspect-[3/4] overflow-hidden bg-[#E8E7E1]"><Image src={profile.portraitUrl} alt={profile.full_name} fill unoptimized sizes="(max-width: 640px) 100vw, 30vw" className="object-cover object-top" /></div> : null}
                  <div>
                    <p className="eyebrow text-[#CC1120]">{profile.role_title}</p>
                    <h3 className="mt-2 font-display text-2xl text-[#1A1917]">{profile.full_name}</h3>
                    {profile.biography ? <p className="mt-4 whitespace-pre-line text-sm leading-7 text-[#6B6A65]">{profile.biography}</p> : null}
                  </div>
                </article>
              ))}
            </div>
          </div>
        </section>
      ) : null}

      {/* ── About church CTA ──────────────────────────────── */}
      <section className="section-padding-sm bg-white border-t border-[#E8E7E1]">
        <div className="container-content flex flex-col sm:flex-row sm:items-center sm:justify-between gap-5">
          <div>
            <p className="eyebrow mb-2">Get to know us</p>
            <h2 className="font-display text-3xl sm:text-4xl text-[#1A1917]">
              Discover the heart of our church.
            </h2>
          </div>
          <Link
            href="/about"
            className="inline-flex items-center gap-2 text-sm font-semibold text-[#CC1120] shrink-0"
          >
            About Salvation Church <ArrowUpRight size={15} aria-hidden="true" />
          </Link>
        </div>
      </section>
    </>
  );
}


export default function LeadershipPage() {
  return <Suspense fallback={<section className="section-padding bg-[#FAF9F6]"><div className="container-content text-sm text-[#6B6A65]">Loading leadership information…</div></section>}><LeadershipContent /></Suspense>;
}
