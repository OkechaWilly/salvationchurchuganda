import Link from "next/link";
import { connection } from "next/server";
import { createClient } from "@/lib/supabase/server";
import { saveLeader } from "./actions";

type Leader = {
  id: string; full_name: string; slug: string; role_title: string;
  biography: string | null; portrait_path: string | null; sort_order: number; status: string;
};

export default async function AdminLeadership({ searchParams }: { searchParams: Promise<{ saved?: string; error?: string; edit?: string }> }) {
  await connection();
  const params = await searchParams;
  const supabase = await createClient();
  const { data: claims } = await supabase.auth.getClaims();
  const uid = claims?.claims.sub ?? "";
  const [{ data: profile }, { data: items, error }, { data: mediaItems }] = await Promise.all([
    supabase.from("staff_profiles").select("role,is_active").eq("id", uid).maybeSingle(),
    supabase.from("leadership_profiles").select("*").order("sort_order").order("created_at", { ascending: false }),
    supabase.from("media_assets").select("title,storage_path").eq("status", "published").order("created_at", { ascending: false }).limit(100),
  ]);
  const canEdit = !!profile?.is_active && ["admin", "editor"].includes(profile.role);
  const leaders = (items ?? []) as Leader[];
  const selected = leaders.find((item) => item.id === params.edit);
  const editing = !!selected && canEdit;
  const inputClass = "mt-2 block w-full border border-[#D1D0CA] bg-white p-3 text-sm text-[#1A1917]";
  const labelClass = "text-xs font-semibold text-[#6B6A65]";

  return (
    <section className="container-content py-10 sm:py-14">
      <Link href="/admin" className="text-xs font-semibold text-[#8C8B85]">Dashboard</Link>
      <p className="eyebrow mt-6">Church leadership</p>
      <h1 className="mt-2 text-4xl sm:text-5xl">Leadership profiles</h1>
      <p className="mt-3 max-w-2xl text-sm leading-7 text-[#6B6A65]">Maintain approved names, roles, biographies and portrait references. Draft profiles remain private to staff.</p>
      {params.saved ? <p role="status" className="mt-6 bg-[#EAF1EB] p-3 text-sm text-[#31543C]">Leadership profile saved.</p> : null}
      {params.error ? <p role="alert" className="mt-6 bg-[#F5E5E7] p-3 text-sm text-[#7D1720]">{params.error === "permission" ? "Your account cannot manage leadership profiles." : "The profile could not be saved. Check the fields and make sure the URL slug is unique."}</p> : null}
      {error ? <p role="alert" className="mt-6 text-sm text-[#7D1720]">Leadership profiles could not be loaded.</p> : null}

      <div className="mt-8 space-y-3">
        {leaders.map((item) => (
          <article key={item.id} className="flex flex-wrap items-center justify-between gap-4 border-y border-[#D1D0CA] py-4">
            <div className="min-w-0"><h2 className="font-semibold text-[#1A1917]">{item.full_name}</h2><p className="mt-1 text-xs text-[#8C8B85]">{item.role_title} · {item.status}</p></div>
            <div className="flex items-center gap-4"><span className="text-xs text-[#6B6A65]">Order {item.sort_order}</span>{canEdit ? <Link href={`/admin/leadership?edit=${item.id}`} className="text-xs font-semibold text-[#CC1120] underline underline-offset-4">Edit</Link> : null}</div>
          </article>
        ))}
        {!leaders.length && !error ? <p className="border-y border-[#D1D0CA] py-6 text-sm text-[#6B6A65]">No additional leadership profiles yet. The existing lead pastor profile remains on the public page.</p> : null}
      </div>

      {canEdit ? (
        <form action={saveLeader} className="mt-12 space-y-4 border-t border-[#D1D0CA] pt-7">
          <div className="flex flex-wrap items-center justify-between gap-3"><h2 className="font-display text-2xl">{editing ? "Edit leadership profile" : "Add a leadership profile"}</h2>{editing ? <Link href="/admin/leadership" className="text-xs font-semibold text-[#6B6A65] underline underline-offset-4">Cancel editing</Link> : null}</div>
          {editing ? <input type="hidden" name="id" value={selected.id} /> : null}
          <div className="grid gap-4 sm:grid-cols-2">
            <label className={labelClass}>Full name<input required name="full_name" maxLength={140} defaultValue={selected?.full_name ?? ""} className={inputClass} /></label>
            <label className={labelClass}>URL slug<input required name="slug" maxLength={140} pattern="[a-z0-9]+(?:-[a-z0-9]+)*" defaultValue={selected?.slug ?? ""} placeholder="pastor-name" className={inputClass} /></label>
            <label className={`${labelClass} sm:col-span-2`}>Role / title<input required name="role_title" maxLength={140} defaultValue={selected?.role_title ?? ""} className={inputClass} /></label>
            <label className={`${labelClass} sm:col-span-2`}>Biography<textarea name="biography" rows={6} defaultValue={selected?.biography ?? ""} className={inputClass} /></label>
            <label className={`${labelClass} sm:col-span-2`}>Leadership portrait<select name="portrait_path" defaultValue={selected?.portrait_path ?? ""} className={inputClass}><option value="">No portrait selected</option>{(mediaItems ?? []).map((asset) => <option key={asset.storage_path} value={asset.storage_path}>{asset.title}</option>)}</select></label>
            <label className={labelClass}>Display order<input type="number" min="0" max="999" name="sort_order" defaultValue={selected?.sort_order ?? 0} className={inputClass} /></label>
            <label className={labelClass}>Publication status<select name="status" defaultValue={selected?.status ?? "draft"} className={inputClass}><option value="draft">Draft — not public</option><option value="published">Published</option><option value="archived">Archived — hidden</option></select></label>
          </div>
          <button className="bg-[#1A1917] px-6 py-3 text-xs font-semibold text-white transition hover:bg-[#CC1120]">{editing ? "Save profile changes" : "Save profile"}</button>
        </form>
      ) : null}
    </section>
  );
}