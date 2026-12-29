import type { Metadata } from "next";
import Link from "next/link";
import Image from "next/image";
import { WEEKLY_GATHERINGS, MONTHLY_GATHERINGS } from "@/lib/constants";
import { Suspense } from "react";
import { UpcomingEventsSection } from "@/components/sections/UpcomingEventsSection";

export const metadata: Metadata = {
  title: "Events",
  description:
    "Find out about gatherings and events at Salvation Church Uganda in Namulanda.",
};

export default function EventsPage() {
  return (
    <>
      <section className="bg-[#FAF9F6] pt-32 pb-16 md:pt-40 md:pb-24">
        <div className="container-content grid grid-cols-1 lg:grid-cols-12 gap-10 lg:gap-14 items-end">
          <div className="lg:col-span-7">
            <p className="eyebrow text-[#CC1120] mb-5">Life together</p>
            <h1 className="font-display text-5xl sm:text-6xl md:text-7xl text-[#1A1917] leading-[0.96] tracking-tight max-w-3xl">
              There is a place for you here.
            </h1>
            <p className="text-[#6B6A65] text-base sm:text-lg max-w-xl mt-7 leading-relaxed">
              From Sunday worship to prayer and special gatherings, join us as
              we grow together in faith.
            </p>
          </div>
          <div className="lg:col-span-5 relative aspect-[4/5] max-h-[440px] overflow-hidden">
            <Image
              src="/images/church/Choir%20on%20stage2%20-.jpeg"
              alt="The church choir leading worship"
              fill
              priority
              sizes="(max-width: 1024px) 100vw, 40vw"
              className="object-cover"
            />
          </div>
        </div>
      </section>

      <Suspense fallback={<div className="min-h-20 bg-[#FAF9F6]" aria-hidden="true" />}>
        <UpcomingEventsSection />
      </Suspense>

      <section className="section-padding bg-white" aria-labelledby="weekly-heading">
        <div className="container-content grid grid-cols-1 lg:grid-cols-12 gap-10 lg:gap-16">
          <div className="lg:col-span-4">
            <p className="eyebrow text-[#CC1120] mb-3">Every week</p>
            <h2 id="weekly-heading" className="font-display text-4xl sm:text-5xl text-[#1A1917] leading-tight">
              Our regular gatherings.
            </h2>
            <p className="mt-5 text-sm leading-7 text-[#6B6A65] max-w-sm">
              Make room in your week for worship, the Word, prayer and time
              together.
            </p>
          </div>
          <div className="lg:col-span-8 border-y border-[#E8E7E1]">
            {WEEKLY_GATHERINGS.map((g) => (
              <div key={g.day} className="grid grid-cols-[minmax(0,1fr)_auto] gap-5 items-center py-5 border-b last:border-b-0 border-[#E8E7E1]">
                <div>
                  <p className="text-xs uppercase tracking-[0.16em] text-[#8C8B85]">{g.day}</p>
                  <h3 className="font-display text-2xl text-[#1A1917] mt-1">{g.name}</h3>
                </div>
                <p className="text-sm font-medium text-[#6B6A65] tabular-nums text-right">{g.time}</p>
              </div>
            ))}
          </div>
        </div>
      </section>

      <section className="section-padding bg-[#F2F1EB]" aria-labelledby="monthly-heading">
        <div className="container-content">
          <div className="max-w-2xl">
            <p className="eyebrow text-[#CC1120] mb-3">Throughout the month</p>
            <h2 id="monthly-heading" className="font-display text-4xl sm:text-5xl text-[#1A1917]">
              Beyond the weekly rhythm.
            </h2>
          </div>
          <div className="mt-10 grid grid-cols-1 md:grid-cols-2 gap-x-14">
            {MONTHLY_GATHERINGS.map((g) => (
              <div key={g.name} className="py-5 border-t border-[#D8D6CE] flex items-baseline justify-between gap-5">
                <h3 className="font-display text-2xl text-[#1A1917]">{g.name}</h3>
                <p className="text-xs text-[#6B6A65] text-right shrink-0">{g.frequency}</p>
              </div>
            ))}
          </div>
          <p className="mt-6 text-sm text-[#6B6A65]">
            For exact dates and times, please contact the church team.
          </p>
        </div>
      </section>

      <section className="section-padding bg-[#1A1917] text-white">
        <div className="container-content flex flex-col md:flex-row md:items-center md:justify-between gap-7">
          <div>
            <p className="eyebrow text-[#E05A64] mb-3">Namulanda, Entebbe Road</p>
            <h2 className="font-display text-3xl sm:text-4xl max-w-xl">We look forward to gathering with you.</h2>
          </div>
          <div className="flex flex-wrap gap-5">
            <Link href="/visit" className="inline-flex items-center bg-white text-[#1A1917] px-6 py-4 text-sm font-semibold hover:bg-[#F2F1EB] transition-colors">
              Plan your visit
            </Link>
            <Link href="/connect" className="inline-flex items-center text-white text-sm font-semibold underline underline-offset-4 decoration-white/40 hover:decoration-white transition-colors">
              Contact us
            </Link>
          </div>
        </div>
      </section>
    </>
  );
}
