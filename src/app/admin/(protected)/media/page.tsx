import Image from "next/image";
import Link from "next/link";
import { connection } from "next/server";
import { createClient } from "@/lib/supabase/server";
import { updateMediaDetails } from "./actions";

type SearchParams = Promise<{ q?: string; status?: string; updated?: string; error?: string }>;

function formatSize(bytes: number | null) {
  if (!bytes || bytes < 1) return "Size unavailable";
  return bytes < 1024 * 1024 ? `${Math.ceil(bytes / 1024)} KB` : `${(bytes / (1024 * 1024)).toFixed(1)} MB`;
}

function formatDate(value: string) {
  return new Intl.DateTimeFormat("en-UG", {
    dateStyle: "medium",
    timeZone: "Africa/Kampala",
  }).format(new Date(value));
}

const statusStyles: Record<string, string> = {
  published: "bg-[#EAF1EB] text-[#31543C]",
  draft: "bg-[#F5E5E7] text-[#7D1720]",
  archived: "bg-[#E8E7E1] text-[#6B6A65]",
};

export default async function AdminMediaPage({ searchParams }: { searchParams: SearchParams }) {
  await connection();
  const params = await searchParams;
  const query = (params.q ?? "").trim().slice(0, 100);
  const status = ["published", "draft", "archived"].includes(params.status ?? "") ? params.status! : "all";
  const supabase = await createClient();

  const { data: claims } = await supabase.auth.getClaims();
  const userId = claims?.claims.sub ?? "";
  const [{ data: profile }, mediaResult] = await Promise.all([
    supabase.from("staff_profiles").select("role").eq("id", userId).maybeSingle(),
    (() => {
      let request = supabase
        .from("media_assets")
        .select("id,title,alt_text,bucket_id,storage_path,mime_type,file_size_bytes,status,created_at")
        .order("created_at", { ascending: false })
        .limit(200);
      if (query) request = request.ilike("title", `%${query.replace(/[%_]/g, "")}%`);
      if (status !== "all") request = request.eq("status", status);
      return request;
    })(),
  ]);

  const canEdit = profile?.role === "admin" || profile?.role === "editor";
  const assets = mediaResult.data ?? [];
  const signedAssets = await Promise.all(assets.map(async (asset) => {
    const { data } = await supabase.storage.from(asset.bucket_id).createSignedUrl(asset.storage_path, 3600);
    return { ...asset, previewUrl: data?.signedUrl ?? null };
  }));

  return (
    <section className="container-content py-10 sm:py-14">
      <div className="flex flex-col gap-6 sm:flex-row sm:items-end sm:justify-between">
        <div>
          <Link href="/admin" className="text-xs font-semibold uppercase tracking-[0.14em] text-[#8C8B85] transition hover:text-[#CC1120]">Dashboard</Link>
          <p className="eyebrow mt-6">Content resources</p>
          <h1 className="mt-2 text-4xl sm:text-5xl">Media library</h1>
          <p className="mt-3 max-w-xl text-sm leading-7 text-[#6B6A65]">A shared place to review church artwork uploaded for events and announcements.</p>
        </div>
        <p className="text-sm text-[#6B6A65]">{assets.length} {assets.length === 1 ? "asset" : "assets"} shown</p>
      </div>

      {params.updated ? <p role="status" className="mt-8 border-l-2 border-[#477A58] bg-[#EAF1EB] px-4 py-3 text-sm text-[#31543C]">Media details updated.</p> : null}
      {params.error ? <p role="alert" className="mt-8 border-l-2 border-[#CC1120] bg-[#F5E5E7] px-4 py-3 text-sm text-[#7D1720]">{params.error === "permission" ? "Your role cannot edit media details." : "Media details could not be saved. Check the title and try again."}</p> : null}
      {mediaResult.error ? <p role="alert" className="mt-8 border-l-2 border-[#CC1120] bg-[#F5E5E7] px-4 py-3 text-sm text-[#7D1720]">The media library could not be loaded. Refresh and try again.</p> : null}

      <form method="get" className="mt-9 grid gap-3 border-y border-[#D1D0CA] py-5 sm:grid-cols-[1fr_190px_auto]">
        <label className="text-xs font-semibold text-[#6B6A65]">
          Search by title
          <input name="q" defaultValue={query} placeholder="Search church artwork" className="mt-2 block w-full border border-[#D1D0CA] bg-[#FAF9F6] px-3 py-3 text-sm text-[#1A1917] outline-none focus:border-[#CC1120]" />
        </label>
        <label className="text-xs font-semibold text-[#6B6A65]">
          Publication status
          <select name="status" defaultValue={status} className="mt-2 block w-full border border-[#D1D0CA] bg-[#FAF9F6] px-3 py-3 text-sm text-[#1A1917] outline-none focus:border-[#CC1120]">
            <option value="all">All statuses</option>
            <option value="published">Published</option>
            <option value="draft">Draft</option>
            <option value="archived">Archived</option>
          </select>
        </label>
        <div className="flex items-end gap-3">
          <button type="submit" className="bg-[#1A1917] px-5 py-3 text-xs font-semibold text-white transition hover:bg-[#CC1120]">Filter</button>
          <Link href="/admin/media" className="pb-3 text-xs font-semibold text-[#6B6A65] underline underline-offset-4">Clear</Link>
        </div>
      </form>

      {signedAssets.length ? (
        <div className="mt-8 grid gap-6 sm:grid-cols-2 xl:grid-cols-3">
          {signedAssets.map((asset) => (
            <article key={asset.id} className="min-w-0 border border-[#D1D0CA] bg-[#FAF9F6]">
              <div className="relative aspect-[4/3] bg-[#E8E7E1]">
                {asset.previewUrl ? (
                  <Image src={asset.previewUrl} alt={asset.alt_text || asset.title} fill unoptimized sizes="(max-width: 640px) 100vw, (max-width: 1280px) 50vw, 33vw" className="object-contain p-2" />
                ) : <div className="flex h-full items-center justify-center px-5 text-center text-xs text-[#8C8B85]">Preview unavailable</div>}
              </div>
              <div className="p-5">
                <div className="flex items-center justify-between gap-3">
                  <span className={`px-2 py-1 text-[10px] font-bold uppercase tracking-[0.12em] ${statusStyles[asset.status] ?? statusStyles.draft}`}>{asset.status}</span>
                  <span className="text-[10px] text-[#8C8B85]">{formatSize(asset.file_size_bytes)}</span>
                </div>
                <p className="mt-3 break-words text-lg font-semibold text-[#1A1917]">{asset.title}</p>
                <p className="mt-1 break-all text-[10px] leading-5 text-[#8C8B85]">{asset.storage_path}</p>
                <p className="mt-2 text-xs text-[#8C8B85]">{asset.mime_type || "Image"} · Added {formatDate(asset.created_at)}</p>
                {canEdit ? (
                  <details className="mt-5 border-t border-[#E8E7E1] pt-4">
                    <summary className="cursor-pointer text-xs font-semibold text-[#CC1120]">Edit media details</summary>
                    <form action={updateMediaDetails} className="mt-4 space-y-3">
                      <input type="hidden" name="id" value={asset.id} />
                      <label className="block text-xs font-semibold text-[#6B6A65]">Title
                        <input name="title" required maxLength={120} defaultValue={asset.title} className="mt-2 block w-full border border-[#D1D0CA] bg-white px-3 py-2.5 text-sm text-[#1A1917]" />
                      </label>
                      <label className="block text-xs font-semibold text-[#6B6A65]">Alternative text
                        <input name="alt_text" maxLength={240} defaultValue={asset.alt_text ?? ""} placeholder="Describe the image for accessibility" className="mt-2 block w-full border border-[#D1D0CA] bg-white px-3 py-2.5 text-sm text-[#1A1917]" />
                      </label>
                      <button type="submit" className="bg-[#1A1917] px-4 py-2.5 text-xs font-semibold text-white transition hover:bg-[#CC1120]">Save details</button>
                    </form>
                  </details>
                ) : null}
              </div>
            </article>
          ))}
        </div>
      ) : (
        <div className="mt-10 border-y border-[#D1D0CA] py-16 text-center">
          <p className="font-display text-3xl text-[#1A1917]">No media found</p>
          <p className="mx-auto mt-3 max-w-md text-sm leading-7 text-[#6B6A65]">Artwork uploaded through an event or announcement will appear here. Try another filter, or add artwork from one of those content managers.</p>
          <div className="mt-6 flex justify-center gap-5 text-xs font-semibold">
            <Link href="/admin/events" className="text-[#CC1120] underline underline-offset-4">Events</Link>
            <Link href="/admin/announcements" className="text-[#CC1120] underline underline-offset-4">Announcements</Link>
          </div>
        </div>
      )}
      <p className="mt-7 text-xs leading-6 text-[#8C8B85]">Artwork remains in the private church-media bucket. Preview links are temporary. This library does not permanently delete files or change their publication status.</p>
    </section>
  );
}
