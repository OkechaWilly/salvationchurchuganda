import Link from "next/link";
import { connection } from "next/server";
import { createClient } from "@/lib/supabase/server";

type Params = Promise<{ created?: string; updated?: string; archived?: string; error?: string }>;

function formatDate(value: string | null) {
  if (!value) return "No start date";
  return new Intl.DateTimeFormat("en-UG", { dateStyle: "medium", timeStyle: "short", timeZone: "Africa/Kampala" }).format(new Date(value));
}

const labels: Record<string, string> = {
  general: "General update", service_change: "Service change", ministry: "Ministry programme",
  visiting_minister: "Visiting minister", community: "Community update", notice: "Important notice",
};

export default async function AdminAnnouncementsPage({ searchParams }: { searchParams: Params }) {
  await connection();
  const params = await searchParams;
  const supabase = await createClient();
  const { data: claims } = await supabase.auth.getClaims();
  const userId = claims?.claims.sub ?? "";
  const [{ data: profile }, { data: announcements, error }] = await Promise.all([
    supabase.from("staff_profiles").select("role").eq("id", userId).maybeSingle(),
    supabase.from("announcements").select("id,title,slug,announcement_type,starts_at,ends_at,status,created_at").order("created_at", { ascending: false }),
  ]);
  const canEdit = profile?.role === "admin" || profile?.role === "editor";
  const notice = params.created ? "Announcement created." : params.updated ? "Announcement updated." : params.archived ? "Announcement moved to the archive." : null;
  const errorText = params.error === "missing" ? "That announcement could not be found." : params.error ? "The announcement could not be saved. Please try again." : null;

  return <section className="container-content py-10 sm:py-14">
    <div className="flex flex-col gap-6 sm:flex-row sm:items-end sm:justify-between">
      <div>
        <Link href="/admin" className="text-xs font-semibold uppercase tracking-[0.14em] text-[#8C8B85] hover:text-[#CC1120]">Dashboard</Link>
        <p className="eyebrow mt-6">Content management</p>
        <h1 className="mt-2 text-4xl sm:text-5xl">Announcements</h1>
        <p className="mt-3 max-w-xl text-sm leading-7 text-[#6B6A65]">Publish church notices, service updates, visiting ministers and ministry programmes.</p>
      </div>
      {canEdit ? <Link href="/admin/announcements/new" className="inline-flex items-center justify-center bg-[#CC1120] px-5 py-3.5 text-sm font-semibold text-white hover:bg-[#A50E1A]">Create announcement</Link> : null}
    </div>
    {notice ? <p role="status" className="mt-8 border-l-2 border-[#477A58] bg-[#EAF1EB] px-4 py-3 text-sm text-[#31543C]">{notice}</p> : null}
    {errorText || error ? <p role="alert" className="mt-8 border-l-2 border-[#CC1120] bg-[#F5E5E7] px-4 py-3 text-sm text-[#7D1720]">{errorText ?? "Announcements could not be loaded."}</p> : null}
    <div className="mt-10 border-y border-[#D1D0CA]">
      {(announcements ?? []).length ? announcements!.map((item) => <article key={item.id} className="grid gap-4 border-b border-[#E8E7E1] py-6 last:border-0 sm:grid-cols-[1fr_auto] sm:items-center">
        <div>
          <div className="flex flex-wrap items-center gap-2">
            <span className={`px-2 py-1 text-[10px] font-bold uppercase tracking-[0.12em] ${item.status === "published" ? "bg-[#EAF1EB] text-[#31543C]" : item.status === "archived" ? "bg-[#E8E7E1] text-[#6B6A65]" : "bg-[#F5E5E7] text-[#7D1720]"}`}>{item.status}</span>
            <span className="text-[10px] font-semibold uppercase tracking-[0.12em] text-[#8C8B85]">{labels[item.announcement_type] ?? "Announcement"}</span>
          </div>
          <h2 className="mt-2 text-2xl text-[#1A1917]">{item.title}</h2>
          <p className="mt-1 text-sm text-[#6B6A65]">Starts {formatDate(item.starts_at)}{item.ends_at ? " · Ends " + formatDate(item.ends_at) : ""}</p>
          <p className="mt-1 text-xs text-[#8C8B85]">/{item.slug}</p>
        </div>
        <div className="flex items-center gap-4">
          {item.status === "published" ? <Link href={`/announcements/${item.slug}`} target="_blank" className="text-xs font-semibold text-[#6B6A65] underline underline-offset-4 hover:text-[#CC1120]">View page</Link> : null}
          {canEdit && item.status !== "archived" ? <Link href={`/admin/announcements/${item.id}/edit`} className="text-xs font-semibold text-[#CC1120] underline underline-offset-4">Edit</Link> : null}
        </div>
      </article>) : <div className="py-16 text-center">
        <p className="font-display text-3xl text-[#1A1917]">No announcements yet</p>
        <p className="mx-auto mt-3 max-w-md text-sm leading-7 text-[#6B6A65]">Drafts and published church updates will appear here.</p>
        {canEdit ? <Link href="/admin/announcements/new" className="mt-6 inline-flex bg-[#1A1917] px-5 py-3 text-sm font-semibold text-white hover:bg-[#CC1120]">Create the first announcement</Link> : null}
      </div>}
    </div>
  </section>;
}
