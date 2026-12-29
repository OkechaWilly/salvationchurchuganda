import type { Metadata } from "next";
import Image from "next/image";
import { CHURCH_CONTACT, CHURCH_LOCATION, CHURCH_SOCIAL } from "@/lib/constants";
import { PrayerRequestForm } from "@/components/sections/PrayerRequestForm";

export const metadata: Metadata = {
  title: "Connect & Prayer Requests",
  description:
    "Get in touch with Salvation Church Uganda. Submit a prayer request, ask a question, or connect with our pastoral team.",
};

export default function ConnectPage() {
  return (
    <>
      <section className="bg-[#FAF9F6] pt-32 pb-16 md:pt-40 md:pb-24">
        <div className="container-content grid grid-cols-1 lg:grid-cols-12 gap-10 lg:gap-14 items-end">
          <div className="lg:col-span-7">
            <p className="eyebrow text-[#CC1120] mb-5">We are here for you</p>
            <h1 className="font-display text-5xl sm:text-6xl md:text-7xl text-[#1A1917] leading-[0.96] tracking-tight max-w-3xl">Let&apos;s talk.</h1>
            <p className="text-[#6B6A65] text-base sm:text-lg max-w-xl mt-7 leading-relaxed">
              Whether you have a question, need prayer, or would like to speak
              with our pastoral team, we would be glad to hear from you.
            </p>
          </div>
          <div className="lg:col-span-5 relative aspect-[4/5] max-h-[440px] overflow-hidden">
            <Image src="/images/church/Worship3%20-.jpeg" alt="Worship at Salvation Church Uganda" fill priority sizes="(max-width: 1024px) 100vw, 40vw" className="object-cover" />
          </div>
        </div>
      </section>

      {/* Main Connect Section */}
      <section className="section-padding bg-white border-b border-stone-200">
        <div className="container-content">
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-12 lg:gap-16 items-start">

            <div className="lg:col-span-5">
              <div className="relative aspect-[16/10] w-full overflow-hidden">
                <Image src="/images/church/Pastor%20praying%20for%20people%20-.jpeg" alt="A pastor praying with members of the church" fill className="object-cover" />
              </div>
              <div className="mt-9">
                <h2 className="font-display text-3xl text-[#1A1917]">Contact details</h2>
                <div className="mt-6 divide-y divide-[#E8E7E1] border-y border-[#E8E7E1]">
                  <div className="py-5">
                    <p className="text-xs uppercase tracking-[0.16em] text-[#8C8B85]">Phone</p>
                    <a href={`tel:${CHURCH_CONTACT.phoneTel}`} className="mt-2 inline-block text-base font-semibold text-[#1A1917] hover:text-[#CC1120] transition-colors">{CHURCH_CONTACT.phone}</a>
                    {CHURCH_CONTACT.alternatePhone ? <a href={`tel:${CHURCH_CONTACT.alternatePhoneTel}`} className="mt-1 block text-sm text-[#6B6A65] hover:text-[#CC1120] transition-colors">{CHURCH_CONTACT.alternatePhone}</a> : null}
                  </div>
                  <div className="py-5">
                    <p className="text-xs uppercase tracking-[0.16em] text-[#8C8B85]">Where to find us</p>
                    <p className="mt-2 text-base font-semibold text-[#1A1917]">{CHURCH_LOCATION.address}</p>
                    <p className="mt-1 text-sm text-[#6B6A65]">{CHURCH_LOCATION.city}</p>
                  </div>
                  <div className="py-5">
                    <p className="text-xs uppercase tracking-[0.16em] text-[#8C8B85]">Online</p>
                    <a href={CHURCH_SOCIAL.youtube} target="_blank" rel="noopener noreferrer" className="mt-2 inline-block text-base font-semibold text-[#1A1917] underline underline-offset-4 decoration-[#CC1120]/50 hover:text-[#CC1120] transition-colors">YouTube · @salvationchurchug</a>
                  </div>
                </div>
              </div>
            </div>

            {/* Right: Prayer Request Form */}
            <div id="prayer" className="lg:col-span-7 lg:pt-1">
              <PrayerRequestForm />
            </div>

          </div>
        </div>
      </section>
    </>
  );
}
