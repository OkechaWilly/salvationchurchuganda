import Link from "next/link";
import Image from "next/image";
import { CHURCH_LOCATION, CHURCH_CONTACT } from "@/lib/constants";
import { ScrollReveal } from "@/components/ui/ScrollReveal";

export function VisitCtaSection() {
  const whatsappUrl = `https://wa.me/256774707220?text=${encodeURIComponent(
    "Hello Salvation Church Uganda, I am planning to visit and would like more details."
  )}`;

  return (
    <section
      className="section-padding bg-white text-[#1A1917] border-b border-[#E8E7E1]"
      aria-labelledby="gather-heading"
    >
      <div className="container-content">
        <ScrollReveal>
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-10 lg:gap-16 items-center">
            <div className="lg:col-span-6 py-2">
              <p className="eyebrow text-[#CC1120] mb-5">You are welcome here</p>
              <h2
                id="gather-heading"
                className="font-display text-5xl sm:text-6xl lg:text-7xl text-[#1A1917] font-medium leading-[0.98] tracking-tight"
              >
                There&apos;s a place for you.
              </h2>
              <p className="text-base text-[#6B6A65] leading-relaxed max-w-xl mt-6">
                Whether you are exploring faith for the first time or looking for a church family along Entebbe Road, we would love to welcome you.
              </p>

              <div className="mt-9 pt-6 border-t border-[#E8E7E1] grid grid-cols-1 sm:grid-cols-2 gap-6">
                <div>
                  <p className="text-[11px] font-semibold uppercase tracking-[0.13em] text-[#8C8B85]">Find us</p>
                  <p className="text-sm font-medium text-[#1A1917] mt-2">Namulanda Assembly</p>
                  <p className="text-sm text-[#6B6A65] mt-1">{CHURCH_LOCATION.address}, {CHURCH_LOCATION.city}</p>
                </div>
                <div>
                  <p className="text-[11px] font-semibold uppercase tracking-[0.13em] text-[#8C8B85]">Sunday service</p>
                  <p className="text-sm font-medium text-[#1A1917] mt-2">10:00 AM – 1:00 PM</p>
                  <p className="text-sm text-[#6B6A65] mt-1">Children&apos;s Sunday School runs during the service.</p>
                </div>
              </div>

              <div className="mt-7 flex flex-wrap items-center gap-x-6 gap-y-3">
                <Link
                  href="/visit"
                  className="inline-flex items-center justify-center bg-[#1A1917] text-white hover:bg-[#CC1120] font-semibold px-7 py-4 text-xs uppercase tracking-[0.12em] transition-colors"
                >
                  Plan your visit
                </Link>
                <a href={`tel:${CHURCH_CONTACT.phoneTel}`} className="text-sm font-semibold text-[#1A1917] underline underline-offset-4 decoration-[#CC1120]/60 hover:text-[#CC1120]">
                  {CHURCH_CONTACT.phone}
                </a>
                <a href={whatsappUrl} target="_blank" rel="noopener noreferrer" className="text-sm font-semibold text-[#1A1917] underline underline-offset-4 decoration-[#CC1120]/60 hover:text-[#CC1120]">
                  WhatsApp
                </a>
              </div>
            </div>

            <div className="lg:col-span-6">
              <div className="relative aspect-[5/4] min-h-[300px] overflow-hidden bg-[#E8E7E1]">
                <Image
                  src="/images/church/Main%20church%20interior%20with%20congretation4%20-.jpeg"
                  alt="Congregation gathered at Salvation Church Uganda"
                  fill
                  sizes="(max-width: 1024px) 100vw, 50vw"
                  className="object-cover"
                />
              </div>
              <div className="flex justify-between items-start gap-4 pt-4 border-b border-[#D1D0CA] pb-4">
                <p className="text-xs text-[#6B6A65]">Namulanda, Entebbe Road</p>
                <a
                  href={CHURCH_LOCATION.googleMapsUrl}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="text-xs font-semibold text-[#CC1120] underline underline-offset-4 decoration-[#CC1120]/50 hover:decoration-[#CC1120]"
                >
                  Directions
                </a>
              </div>
            </div>
          </div>
        </ScrollReveal>
      </div>
    </section>
  );
}
