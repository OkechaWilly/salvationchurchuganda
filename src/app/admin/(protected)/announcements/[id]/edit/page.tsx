import Link from "next/link";
import { notFound, redirect } from "next/navigation";
import { connection } from "next/server";
import { createClient } from "@/lib/supabase/server";
import { AnnouncementForm } from "../../AnnouncementForm";
import { updateAnnouncement, archiveAnnouncement } from "../../actions";
import { AnnouncementMediaUpload } from "../../AnnouncementMediaUpload";

export default async function EditAnnouncementPage({ params, searchParams }: {
  params: Promise<{ id: string }>;
  searchParams: Promise<{ error?: string }>;
}) {
  await connection();
  const { id } = await params;
  if (!/^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i.test(id)) notFound();
  const supabase = await createClient();
  const { data: claims } = await supabase.auth.getClaims();
  const { data: profile } = await supabase.from("staff_profiles").select("role,is_active").eq("id", claims?.claims.sub ?? "").maybeSingle();
  if (!profile?.is_active || (profile.role !== "admin" && profile.role !== "editor")) redirect("/admin/announcements");
  const [{ data: announcement }, query] = await Promise.all([
    supabase.from("announcements").select("id,title,slug,body,announcement_type,starts_at,ends_at,status,image_path").eq("id", id).maybeSingle(),
    searchParams,
  ]);
  if (!announcement) notFound();
  const image = announcement.image_path ? await supabase.storage.from("church-media").createSignedUrl(announcement.image_path, 3600) : { data: null };
  const error = query.error === "slug" ? "That page address is already in use. Choose another." : query.error === "details" ? "Check the title, details, category and display dates." : query.error ? "The announcement could not be saved." : null;
  return <section className="container-content max-w-4xl py-10 sm:py-14">
    <Link href="/admin/announcements" className="text-xs font-semibold uppercase tracking-[0.14em] text-[#8C8B85] hover:text-[#CC1120]">← All announcements</Link>
    <p className="eyebrow mt-8">Edit content</p>
    <h1 className="mt-2 text-4xl sm:text-5xl">Edit announcement</h1>
    <div className="mt-10 border-t border-[#D1D0CA] pt-8"><AnnouncementForm action={updateAnnouncement} announcement={announcement} submitLabel="Save changes" error={error} /></div>
    <AnnouncementMediaUpload announcementId={announcement.id} initialPath={announcement.image_path} initialUrl={image.data?.signedUrl ?? null} />
    {announcement.status !== "archived" ? <div className="mt-12 border-t border-[#D1D0CA] pt-8">
      <h2 className="text-xl">Archive this announcement</h2>
      <p className="mt-2 text-sm text-[#6B6A65]">It will no longer appear in current public notices, but its record will be retained.</p>
      <form action={archiveAnnouncement} className="mt-4"><input type="hidden" name="id" value={announcement.id} /><button type="submit" className="border border-[#D1D0CA] px-4 py-2.5 text-sm font-semibold text-[#6B6A65] hover:border-[#CC1120] hover:text-[#CC1120]">Move to archive</button></form>
    </div> : null}
  </section>;
}
