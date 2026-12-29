import Link from "next/link";
import Image from "next/image";
import { ArrowUpRight } from "lucide-react";
import { ScrollReveal } from "@/components/ui/ScrollReveal";

const FEATURES = [
  {
    title: "Worship",
    description: "Gathering around the presence of God through heartfelt worship and praise.",
    image: "/images/church/Choir%20on%20stage1%20-.jpeg",
    href: "/watch",
    link: "Watch a service",
    imagePosition: "object-center",
  },
  {
    title: "Sunday School",
    description: "A joyful programme for little children while the main church service is taking place.",
    image: "/images/church/Sunday%20school%20kids%20-.jpeg",
    href: "/visit#kids",
    link: "For children & families",
    imagePosition: "object-top",
  },
  {
    title: "The Word & Prayer",
    description: "A community shaped by Scripture, personal prayer, and the transforming presence of Jesus.",
    image: "/images/church/Pastor%20praying%20for%20people%20-.jpeg",
    href: "/connect#prayer",
    link: "Connect with us",
    imagePosition: "object-center",
  },
];

export function WelcomeSection() {
  return (
    <section
      className="section-padding bg-[#FAF9F6] border-b border-[#E8E7E1]"
      aria-labelledby="house-statement-heading"
    >
      <div className="container-content">
        <ScrollReveal>
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 lg:gap-16 items-end pb-14 lg:pb-16 border-b border-[#E8E7E1]">
            <div className="lg:col-span-7">
              <p className="eyebrow tracking-[0.22em] text-[#CC1120] mb-5">Our Heart &amp; House</p>
              <h2
                id="house-statement-heading"
                className="font-display text-4xl sm:text-5xl md:text-6xl lg:text-[4.5rem] text-[#1A1917] font-medium leading-[1.02] tracking-tight"
              >
                A place to encounter the grace, truth, and transforming presence of Jesus.
              </h2>
            </div>
            <div className="lg:col-span-5 lg:pb-2">
              <p className="font-sans text-base text-[#6B6A65] leading-relaxed">
                Salvation Church Uganda is a community rooted in deep worship, practical gospel teaching, and a genuine family culture that welcomes you as you are.
              </p>

              <div className="flex items-center gap-3.5 mt-6 pt-5 border-t border-[#E8E7E1]">
                <div className="relative w-12 h-12 overflow-hidden bg-stone-200 shrink-0">
                  <Image
                    src="/images/church/Pr%20Nijel%2001%20-.jpeg"
                    alt="Pastor Nijel Rawlins"
                    fill
                    className="object-cover object-top"
                  />
                </div>
                <div>
                  <p className="text-xs font-semibold uppercase tracking-wider text-[#1A1917]">
                    Pastor Nijel Rawlins
                  </p>
                  <p className="text-xs text-[#8C8B85]">Lead Pastor, Salvation Church Uganda</p>
                </div>
              </div>

              <Link
                href="/about"
                className="inline-flex items-center gap-2 mt-6 text-sm font-semibold text-[#1A1917] hover:text-[#CC1120] transition-colors"
              >
                Get to know our story <ArrowUpRight size={15} aria-hidden="true" />
              </Link>
            </div>
          </div>
        </ScrollReveal>

        <div className="pt-12 grid grid-cols-1 lg:grid-cols-12 gap-8 lg:gap-12">
          <ScrollReveal className="lg:col-span-7">
            <Link href={FEATURES[0].href} className="group block">
              <div className="relative aspect-[5/4] sm:aspect-[16/10] overflow-hidden bg-[#E8E7E1]">
                <Image
                  src={FEATURES[0].image}
                  alt="Worship gathering at Salvation Church Uganda"
                  fill
                  sizes="(max-width: 1024px) 100vw, 58vw"
                  className={`object-cover transition-transform duration-700 group-hover:scale-[1.025] ${FEATURES[0].imagePosition}`}
                />
              </div>
              <div className="flex flex-col sm:flex-row sm:items-start sm:justify-between gap-3 pt-5 pb-6 border-b border-[#D1D0CA]">
                <div>
                  <p className="eyebrow mb-2">Gather in worship</p>
                  <h3 className="font-display text-3xl sm:text-4xl text-[#1A1917] group-hover:text-[#CC1120] transition-colors">
                    {FEATURES[0].title}
                  </h3>
                </div>
                <span className="inline-flex items-center gap-2 text-xs font-semibold uppercase tracking-[0.12em] text-[#6B6A65] group-hover:text-[#CC1120] transition-colors sm:mt-2">
                  {FEATURES[0].link} <ArrowUpRight size={14} aria-hidden="true" />
                </span>
              </div>
              <p className="max-w-xl pt-4 text-sm leading-7 text-[#6B6A65]">{FEATURES[0].description}</p>
            </Link>
          </ScrollReveal>

          <div className="lg:col-span-5 flex flex-col">
            {FEATURES.slice(1).map((feature, index) => (
              <ScrollReveal key={feature.title} delay={(index + 1) * 100}>
                <Link href={feature.href} className="group grid grid-cols-[112px_1fr] sm:grid-cols-[132px_1fr] gap-5 py-5 border-b border-[#D1D0CA] first:pt-0">
                  <div className="relative aspect-[4/5] overflow-hidden bg-[#E8E7E1]">
                    <Image
                      src={feature.image}
                      alt=""
                      fill
                      sizes="132px"
                      className={`object-cover transition-transform duration-700 group-hover:scale-[1.04] ${feature.imagePosition}`}
                    />
                  </div>
                  <div className="flex flex-col justify-center">
                    <p className="eyebrow mb-2">{index === 0 ? "For children & families" : "Growing in faith"}</p>
                    <h3 className="font-display text-2xl sm:text-3xl text-[#1A1917] leading-tight group-hover:text-[#CC1120] transition-colors">
                      {feature.title}
                    </h3>
                    <p className="mt-2 text-xs sm:text-sm leading-6 text-[#6B6A65]">{feature.description}</p>
                    <span className="inline-flex items-center gap-2 mt-3 text-[10px] font-semibold uppercase tracking-[0.12em] text-[#CC1120]">
                      {feature.link} <ArrowUpRight size={13} aria-hidden="true" />
                    </span>
                  </div>
                </Link>
              </ScrollReveal>
            ))}
          </div>
        </div>
      </div>
    </section>
  );
}
