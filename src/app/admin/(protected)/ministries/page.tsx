import Link from "next/link";
import { connection } from "next/server";
import { createClient } from "@/lib/supabase/server";
import { saveMinistry } from "./actions";

type Ministry = {
  id: string; name: string; slug: string; summary: string | null;
  description: string | null; image_path: string | null; contact_name: string | null;
  contact_email: string | null; contact_phone: string | null; sort_order: number; status: string;
};

export default async function AdminMinistries({ searchParams }: { searchParams: Promise<{ saved?: string; error?: string; edit?: string }> }) {
  await connection();
  const params = await searchParams;
  const supabase = await createClient();
  const { data: claims } = await supabase.auth.getClaims();
  const uid = claims?.claims.sub ?? "";
  const [{ data: profile }, { data: items, error }, { data: mediaItems }] = await Promise.all([
    supabase.from("staff_profiles").select("role,is_active").eq("id", uid).maybeSingle(),
    supabase.from("ministries").select("*").order("sort_order").order("created_at", { ascending: false }),
    supabase.from("media_assets").select("title,storage_path").eq("status", "published").order("created_at", { ascending: false }).limit(100),
  ]);
  const canEdit = !!profile?.is_active && ["admin", "editor"].includes(profile.role);
  const ministries = (items ?? []) as Ministry[];
  const selected = ministries.find((item) => item.id === params.edit);
  const editing = !!selected && canEdit;
  const inputClass = "mt-2 block w-full border border-[#D1D0CA] bg-white p-3 text-sm text-[#1A1917]";
  const labelClass = "text-xs font-semibold text-[#6B6A65]";

  return (
    <section className="container-content py-10 sm:py-14">
      <Link href="/admin" className="text-xs font-semibold text-[#8C8B85]">Dashboard</Link>
      <p className="eyebrow mt-6">Church programmes</p>
      <h1 className="mt-2 text-4xl sm:text-5xl">Ministries</h1>
      <p className="mt-3 max-w-2xl text-sm leading-7 text-[#6B6A65]">Manage ministry information separately from the public design. Only approved, published entries are eligible for public display.</p>
      {params.saved ? <p role="status" className="mt-6 bg-[#EAF1EB] p-3 text-sm text-[#31543C]">Ministry saved.</p> : null}
      {params.error ? <p role="alert" className="mt-6 bg-[#F5E5E7] p-3 text-sm text-[#7D1720]">{params.error === "permission" ? "Your account cannot manage ministries." : "The ministry could not be saved. Check the fields and make sure the URL slug is unique."}</p> : null}
      {error ? <p role="alert" className="mt-6 text-sm text-[#7D1720]">Ministries could not be loaded.</p> : null}

      <div className="mt-8 space-y-3">
        {ministries.map((item) => (
          <article key={item.id} className="flex flex-wrap items-center justify-between gap-4 border-y border-[#D1D0CA] py-4">
            <div className="min-w-0">
              <h2 className="font-semibold text-[#1A1917]">{item.name}</h2>
              <p className="mt-1 text-xs text-[#8C8B85]">/{item.slug} · {item.status}</p>
              {item.summary ? <p className="mt-2 text-sm text-[#6B6A65]">{item.summary}</p> : null}
            </div>
            <div className="flex items-center gap-4">
              <span className="text-xs text-[#6B6A65]">Order {item.sort_order}</span>
              {canEdit ? <Link href={`/admin/ministries?edit=${item.id}`} className="text-xs font-semibold text-[#CC1120] underline underline-offset-4">Edit</Link> : null}
            </div>
          </article>
        ))}
        {!ministries.length && !error ? <p className="border-y border-[#D1D0CA] py-6 text-sm text-[#6B6A65]">No ministry entries yet.</p> : null}
      </div>

      {canEdit ? (
        <form action={saveMinistry} className="mt-12 space-y-4 border-t border-[#D1D0CA] pt-7">
          <div className="flex flex-wrap items-center justify-between gap-3">
            <h2 className="font-display text-2xl">{editing ? "Edit ministry" : "Add a ministry"}</h2>
            {editing ? <Link href="/admin/ministries" className="text-xs font-semibold text-[#6B6A65] underline underline-offset-4">Cancel editing</Link> : null}
          </div>
          {editing ? <input type="hidden" name="id" value={selected.id} /> : null}
          <div className="grid gap-4 sm:grid-cols-2">
            <label className={labelClass}>Name<input required name="name" maxLength={120} defaultValue={selected?.name ?? ""} className={inputClass} /></label>
            <label className={labelClass}>URL slug<input required name="slug" maxLength={140} pattern="[a-z0-9]+(?:-[a-z0-9]+)*" defaultValue={selected?.slug ?? ""} placeholder="youth-ministry" className={inputClass} /></label>
            <label className={`${labelClass} sm:col-span-2`}>Short summary<input name="summary" maxLength={400} defaultValue={selected?.summary ?? ""} className={inputClass} /></label>
            <label className={`${labelClass} sm:col-span-2`}>Description<textarea name="description" rows={5} defaultValue={selected?.description ?? ""} className={inputClass} /></label>
            <label className={`${labelClass} sm:col-span-2`}>Ministry image<select name="image_path" defaultValue={selected?.image_path ?? ""} className={inputClass}><option value="">No image selected</option>{(mediaItems ?? []).map((asset) => <option key={asset.storage_path} value={asset.storage_path}>{asset.title}</option>)}</select></label>
            <label className={labelClass}>Contact person<input name="contact_name" maxLength={120} defaultValue={selected?.contact_name ?? ""} className={inputClass} /></label>
            <label className={labelClass}>Contact email<input type="email" name="contact_email" maxLength={254} defaultValue={selected?.contact_email ?? ""} className={inputClass} /></label>
            <label className={labelClass}>Contact phone<input name="contact_phone" maxLength={40} defaultValue={selected?.contact_phone ?? ""} className={inputClass} /></label>
            <label className={labelClass}>Display order<input type="number" min="0" max="999" name="sort_order" defaultValue={selected?.sort_order ?? 0} className={inputClass} /></label>
            <label className={labelClass}>Publication status<select name="status" defaultValue={selected?.status ?? "draft"} className={inputClass}><option value="draft">Draft — not public</option><option value="published">Published</option><option value="archived">Archived — hidden</option></select></label>
          </div>
          <button className="bg-[#1A1917] px-6 py-3 text-xs font-semibold text-white transition hover:bg-[#CC1120]">{editing ? "Save ministry changes" : "Save ministry"}</button>
        </form>
      ) : null}
    </section>
  );
}