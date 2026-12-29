import Link from "next/link";
import { WEEKLY_GATHERINGS, MONTHLY_GATHERINGS, CHURCH_LOCATION } from "@/lib/constants";
import { ScrollReveal } from "@/components/ui/ScrollReveal";

export function EventsPreviewSection() {
  return (
    <section
      className="section-padding bg-[#FAF9F6] border-t border-[#E8E7E1]"
      aria-labelledby="gatherings-heading"
    >
      <div className="container-content">
        <ScrollReveal>
          <div className="flex flex-col sm:flex-row sm:items-end sm:justify-between gap-5 mb-12">
            <div>
              <p className="eyebrow mb-3 text-[#CC1120]">Join us during the week</p>
              <h2
                id="gatherings-heading"
                className="font-display text-4xl sm:text-5xl md:text-6xl text-[#1A1917] font-medium tracking-tight"
              >
                Weekly gatherings
              </h2>
            </div>
            <Link
              href="/events"
              className="text-sm font-semibold text-[#1A1917] underline underline-offset-4 decoration-[#CC1120]/60 hover:text-[#CC1120] transition-colors"
            >
              All events
            </Link>
          </div>
        </ScrollReveal>

        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-x-8">
          {WEEKLY_GATHERINGS.map((item, idx) => (
            <ScrollReveal key={item.day} delay={idx * 60}>
              <article className={`h-full border-t-2 py-5 ${idx === 0 ? "border-[#CC1120]" : "border-[#D1D0CA]"}`}>
                <p className="text-[11px] font-semibold uppercase tracking-[0.14em] text-[#8C8B85]">
                  {item.day}
                </p>
                <h3 className="font-display text-2xl sm:text-[1.7rem] text-[#1A1917] mt-3">
                  {item.name}
                </h3>
                <p className="text-sm font-medium text-[#6B6A65] tabular-nums mt-2">
                  {item.time}
                </p>
              </article>
            </ScrollReveal>
          ))}
        </div>

        <ScrollReveal delay={120}>
          <div className="mt-10 pt-7 border-t border-[#E8E7E1] grid grid-cols-1 md:grid-cols-12 gap-5 md:gap-10">
            <div className="md:col-span-3">
              <p className="eyebrow text-[#CC1120]">Each month</p>
            </div>
            <div className="md:col-span-6">
              <ul className="space-y-2">
                {MONTHLY_GATHERINGS.map((item) => (
                  <li key={item.name} className="flex flex-wrap gap-x-3 text-sm">
                    <span className="text-[#8C8B85]">{item.frequency}</span>
                    <span className="font-medium text-[#1A1917]">{item.name}</span>
                  </li>
                ))}
              </ul>
              <p className="text-xs text-[#8C8B85] mt-4">
                {CHURCH_LOCATION.address}, {CHURCH_LOCATION.city}
              </p>
            </div>
            <div className="md:col-span-3 md:text-right">
              <Link
                href="/visit"
                className="inline-block text-sm font-semibold text-[#CC1120] underline underline-offset-4 decoration-[#CC1120]/50 hover:decoration-[#CC1120]"
              >
                Plan your visit
              </Link>
            </div>
          </div>
        </ScrollReveal>
      </div>
    </section>
  );
}
