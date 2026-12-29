"use client";

import Link from "next/link";
import { useEffect, useState } from "react";
import { Play } from "lucide-react";
import { ScrollReveal } from "@/components/ui/ScrollReveal";

type Sermon = {
  id: string;
  title: string;
  publishedAt: string;
  thumbnail: string;
  channelTitle: string;
};

type SermonResponse = { videos?: Sermon[] };

function formatDate(value: string) {
  return new Intl.DateTimeFormat("en", {
    day: "numeric",
    month: "long",
    year: "numeric",
  }).format(new Date(value));
}

export function LatestSermonSection() {
  const [sermon, setSermon] = useState<Sermon | null>(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    let cancelled = false;

    async function loadLatest() {
      try {
        const response = await fetch("/api/youtube-sermons");
        if (!response.ok) throw new Error("Unable to load the latest message.");
        const data = (await response.json()) as SermonResponse;
        if (!cancelled) setSermon(data.videos?.[0] ?? null);
      } catch {
        if (!cancelled) setSermon(null);
      } finally {
        if (!cancelled) setLoading(false);
      }
    }

    loadLatest();
    return () => { cancelled = true; };
  }, []);

  return (
    <section
      className="section-padding bg-[#262522] text-white border-b border-[#383734]"
      aria-labelledby="featured-message-heading"
    >
      <div className="container-content">
        <ScrollReveal>
          <div className="mb-10">
            <p className="text-[11px] font-semibold uppercase tracking-[0.18em] text-[#E05A64] mb-4">
              From our gatherings
            </p>
            <h2
              id="featured-message-heading"
              className="font-display text-4xl sm:text-5xl md:text-6xl text-[#FAF9F6] font-medium tracking-tight"
            >
              Watch the latest message.
            </h2>
          </div>
        </ScrollReveal>

        <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 lg:gap-14 items-center">
          <div className="lg:col-span-7">
            <ScrollReveal delay={100}>
              <Link
                href="/watch"
                aria-label={sermon ? `Watch ${sermon.title}` : "Explore church messages"}
                className="relative aspect-video w-full overflow-hidden bg-black block group"
              >
                {sermon ? (
                  <img
                    src={sermon.thumbnail}
                    alt=""
                    loading="lazy"
                    className="absolute inset-0 h-full w-full object-cover transition-transform duration-700 group-hover:scale-[1.025]"
                  />
                ) : (
                  <>
                    <img
                      src="/images/church/Choir%20on%20stage1%20-.jpeg"
                      alt=""
                      className="absolute inset-0 h-full w-full object-cover opacity-55"
                    />
                    <div className="absolute inset-0 flex items-center justify-center text-white/90 text-sm font-medium">
                      {loading ? "Loading message…" : "Visit the message archive"}
                    </div>
                  </>
                )}
                <div className="absolute inset-0 bg-black/25 group-hover:bg-black/15 transition-colors" />
                <div className="absolute inset-0 flex items-center justify-center">
                  <span className="w-16 h-16 sm:w-[4.5rem] sm:h-[4.5rem] bg-[#CC1120] text-white flex items-center justify-center transition-colors group-hover:bg-[#A50E1A]">
                    <Play size={21} fill="currentColor" className="ml-1" />
                  </span>
                </div>
              </Link>
            </ScrollReveal>
          </div>

          <div className="lg:col-span-5">
            <ScrollReveal delay={150}>
              <div>
                {sermon ? (
                  <p className="text-xs font-medium text-white/55 mb-4">
                    {sermon.channelTitle} <span className="px-1.5">·</span> {formatDate(sermon.publishedAt)}
                  </p>
                ) : null}

                <h3 className="font-display text-3xl sm:text-4xl lg:text-5xl text-[#FAF9F6] font-medium leading-[1.05]">
                  {sermon?.title ?? (loading ? "The latest message is on its way." : "Messages from Salvation Church Uganda.")}
                </h3>

                <p className="text-sm sm:text-base text-white/65 leading-relaxed mt-5 max-w-md">
                  Teaching from our Sunday gatherings in Namulanda.
                </p>

                <div className="flex flex-wrap items-center gap-6 mt-8">
                  <Link
                    href="/watch"
                    className="inline-flex items-center gap-2 bg-[#CC1120] hover:bg-[#A50E1A] text-white font-semibold text-xs uppercase tracking-[0.12em] px-6 py-4 transition-colors"
                  >
                    <Play size={12} fill="currentColor" />
                    Watch message
                  </Link>
                  <Link
                    href="/watch"
                    className="text-sm font-medium text-white/75 hover:text-white underline underline-offset-4 decoration-white/35 hover:decoration-white transition-colors"
                  >
                    All messages
                  </Link>
                </div>
              </div>
            </ScrollReveal>
          </div>
        </div>
      </div>
    </section>
  );
}
