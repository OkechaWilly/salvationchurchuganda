import Link from "next/link";
import { connection } from "next/server";
import { createClient } from "@/lib/supabase/server";
import { isPreviewDeployment, PREVIEW_SAMPLE_EVENT } from "@/lib/preview-samples";

export async function HomepagePromotionStrip() {
  await connection();
  const supabase = await createClient();
  const now = new Date().toISOString();
  const { data: promotion } = await supabase.from("homepage_promotions")
    .select("event_id, announcement_id").eq("is_enabled", true).lte("starts_at", now)
    .or("ends_at.is.null,ends_at.gt." + now).maybeSingle();
  if (!promotion) {
    if (!isPreviewDeployment) return null;
    return <section aria-label="Preview test promotion" className="relative overflow-hidden border-b border-[#E8E7E1] bg-[#F2F1EB]">
      <Link href={"/events/" + PREVIEW_SAMPLE_EVENT.slug} className="group grid min-h-[112px] items-stretch sm:min-h-[128px] sm:grid-cols-[minmax(0,1fr)_minmax(260px,0.42fr)]">
        <div className="container-content flex w-full items-center gap-5 py-5 sm:gap-7 sm:py-6">
          <span className="hidden h-10 w-[3px] shrink-0 bg-[#CC1120] sm:block" aria-hidden="true" />
          <div className="min-w-0 flex-1"><p className="text-[9px] font-bold uppercase tracking-[0.2em] text-[#CC1120]">Preview test · Sample gathering</p>
            <h2 className="mt-1 font-display text-2xl leading-tight text-[#1A1917] sm:text-3xl">{PREVIEW_SAMPLE_EVENT.title}</h2>
            <p className="mt-1 line-clamp-1 text-xs leading-5 text-[#6B6A65]">{PREVIEW_SAMPLE_EVENT.summary}</p></div>
          <span className="shrink-0 border-b border-[#CC1120] pb-1 text-[11px] font-semibold text-[#CC1120]">Preview <span aria-hidden="true">↗</span></span>
        </div>
        <div className="relative hidden min-h-[128px] overflow-hidden bg-[#E8E7E1] sm:block"><img src={PREVIEW_SAMPLE_EVENT.image} alt="" className="absolute inset-0 h-full w-full object-cover transition-transform duration-700 group-hover:scale-[1.03]" /><div className="absolute inset-0 bg-gradient-to-r from-[#F2F1EB] via-[#F2F1EB]/15 to-transparent" /></div>
      </Link>
    </section>;
  }

  if (promotion.event_id) {
    const { data: event } = await supabase.from("events")
      .select("title,slug,summary,event_type,poster_path,banner_path,status,published_at")
      .eq("id", promotion.event_id).eq("status", "published").not("published_at", "is", null).lte("published_at", now).maybeSingle();
    if (!event) return null;
    const imagePath = event.banner_path ?? event.poster_path;
    const image = imagePath ? await supabase.storage.from("church-media").createSignedUrl(imagePath, 3600) : { data: null };
    return <section aria-label="Featured church event" className="relative overflow-hidden border-b border-[#E8E7E1] bg-[#F2F1EB]">
      <Link href={"/events/" + event.slug} className="group grid min-h-[112px] items-stretch sm:min-h-[128px] sm:grid-cols-[minmax(0,1fr)_minmax(260px,0.42fr)]">
        <div className="container-content flex w-full items-center gap-5 py-5 sm:gap-7 sm:py-6">
          <span className="hidden h-10 w-[3px] shrink-0 bg-[#CC1120] sm:block" aria-hidden="true" />
          <div className="min-w-0 flex-1"><p className="text-[9px] font-bold uppercase tracking-[0.2em] text-[#CC1120]">{event.event_type === "campaign" ? "A church-wide initiative" : "Coming up at Salvation"}</p>
            <h2 className="mt-1 font-display text-2xl leading-tight text-[#1A1917] sm:text-3xl">{event.title}</h2>
            <p className="mt-1 line-clamp-1 text-xs leading-5 text-[#6B6A65]">{event.summary || "Discover more and find out how you can be part of it."}</p></div>
          <span className="shrink-0 border-b border-[#CC1120] pb-1 text-[11px] font-semibold text-[#CC1120]">Discover <span aria-hidden="true">↗</span></span>
        </div>
        {image.data?.signedUrl ? <div className="relative hidden min-h-[128px] overflow-hidden bg-[#E8E7E1] sm:block"><img src={image.data.signedUrl} alt="" className="absolute inset-0 h-full w-full object-cover transition-transform duration-700 group-hover:scale-[1.03]" /><div className="absolute inset-0 bg-gradient-to-r from-[#F2F1EB] via-[#F2F1EB]/15 to-transparent" /></div> : null}
      </Link>
    </section>;
  }

  if (promotion.announcement_id) {
    const { data: item } = await supabase.from("announcements")
      .select("title,slug,body,announcement_type,image_path,status,published_at,starts_at,ends_at")
      .eq("id", promotion.announcement_id).eq("status", "published").not("published_at", "is", null).lte("published_at", now).maybeSingle();
    if (!item || (item.starts_at && item.starts_at > now) || (item.ends_at && item.ends_at <= now)) return null;
    const image = item.image_path ? await supabase.storage.from("church-media").createSignedUrl(item.image_path, 3600) : { data: null };
    const category = item.announcement_type === "service_change" ? "Service update" : item.announcement_type === "visiting_minister" ? "Visiting minister" : item.announcement_type === "ministry" ? "Ministry programme" : "Church announcement";
    return <section aria-label="Featured church announcement" className="relative overflow-hidden border-b border-[#E8E7E1] bg-[#F2F1EB]">
      <Link href={"/announcements/" + item.slug} className="group grid min-h-[112px] items-stretch sm:min-h-[128px] sm:grid-cols-[minmax(0,1fr)_minmax(260px,0.42fr)]">
        <div className="container-content flex w-full items-center gap-5 py-5 sm:gap-7 sm:py-6">
          <span className="hidden h-10 w-[3px] shrink-0 bg-[#CC1120] sm:block" aria-hidden="true" />
          <div className="min-w-0 flex-1"><p className="text-[9px] font-bold uppercase tracking-[0.2em] text-[#CC1120]">{category}</p>
            <h2 className="mt-1 font-display text-2xl leading-tight text-[#1A1917] sm:text-3xl">{item.title}</h2>
            <p className="mt-1 line-clamp-1 text-xs leading-5 text-[#6B6A65]">{item.body.slice(0, 150)}</p></div>
          <span className="shrink-0 border-b border-[#CC1120] pb-1 text-[11px] font-semibold text-[#CC1120]">Read <span aria-hidden="true">↗</span></span>
        </div>
        {image.data?.signedUrl ? <div className="relative hidden min-h-[128px] overflow-hidden bg-[#E8E7E1] sm:block"><img src={image.data.signedUrl} alt="" className="absolute inset-0 h-full w-full object-cover transition-transform duration-700 group-hover:scale-[1.03]" /><div className="absolute inset-0 bg-gradient-to-r from-[#F2F1EB] via-[#F2F1EB]/15 to-transparent" /></div> : null}
      </Link>
    </section>;
  }
  return null;
}
