import { connection } from "next/server";
import { createClient } from "@/lib/supabase/server";
import { inviteStaff, updateStaffAccess } from "./actions";

export default async function StaffManagementPage({ searchParams }: { searchParams: Promise<{ result?: string; error?: string }> }) {
  await connection();
  const params = await searchParams;
  const supabase = await createClient();
  const { data: claims } = await supabase.auth.getClaims();
  const userId = claims?.claims.sub ?? "";
  const { data: profile } = await supabase.from("staff_profiles").select("role,is_active,display_name").eq("id", userId).maybeSingle();
  const isAdmin = profile?.role === "admin" && profile.is_active;

  let staff: Array<{ id: string; display_name: string; role: string; is_active: boolean; created_at: string }> = [];
  let loadError = false;
  const serviceKey = process.env.SUPABASE_SERVICE_ROLE_KEY;
  const supabaseUrl = process.env.NEXT_PUBLIC_SUPABASE_URL;
  if (isAdmin && serviceKey && supabaseUrl) {
    const response = await fetch(`${supabaseUrl}/rest/v1/staff_profiles?select=id,display_name,role,is_active,created_at&order=created_at.asc`, {
      headers: { apikey: serviceKey, Authorization: `Bearer ${serviceKey}` },
      cache: "no-store",
    });
    if (response.ok) staff = await response.json();
    else loadError = true;
  }

  return (
    <section className="container-content py-10 sm:py-14">
      <p className="eyebrow">Administration</p>
      <h1 className="mt-2 text-4xl sm:text-5xl">Staff & access</h1>
      <p className="mt-3 max-w-2xl text-sm leading-7 text-[#6B6A65]">Manage who can work in the church website dashboard and what each person is allowed to do.</p>
      {params.result === "invited" ? <p role="status" className="mt-7 border-l-2 border-[#477A58] bg-[#EAF1EB] px-4 py-3 text-sm text-[#31543C]">Invitation sent. The staff profile has been created.</p> : null}
      {params.result === "updated" ? <p role="status" className="mt-7 border-l-2 border-[#477A58] bg-[#EAF1EB] px-4 py-3 text-sm text-[#31543C]">Staff access updated.</p> : null}
      {params.error ? <p role="alert" className="mt-7 border-l-2 border-[#CC1120] bg-[#F5E5E7] px-4 py-3 text-sm text-[#7D1720]">{params.error === "config" ? "Staff invitations are not enabled yet. Add the server-only Supabase service role key in Vercel before inviting staff." : params.error === "duplicate" ? "A staff profile already exists for that account." : params.error === "last-admin" ? "This change was blocked because at least one active administrator must remain." : params.error === "self" ? "You cannot remove or change your own administrator access." : "The request could not be completed. Check the details and try again."}</p> : null}

      {!isAdmin ? (
        <div className="mt-9 border border-[#D1D0CA] bg-[#FAF9F6] p-6"><h2 className="text-xl">Administrator access required</h2><p className="mt-2 text-sm leading-7 text-[#6B6A65]">Only an active administrator can view the staff directory, invite colleagues or change staff permissions.</p></div>
      ) : (
        <>
          {!serviceKey ? <p className="mt-8 border border-[#D1D0CA] bg-[#FAF9F6] p-4 text-sm leading-6 text-[#6B6A65]">The staff directory and invitation tools will become active after the server-only service role key is configured. It must never be exposed to the browser.</p> : null}
          {loadError ? <p role="alert" className="mt-6 text-sm text-[#7D1720]">The staff directory could not be loaded.</p> : null}
          <div className="mt-9 border border-[#D1D0CA] bg-[#FAF9F6] p-6 sm:p-8">
            <p className="text-xs font-semibold uppercase tracking-[0.14em] text-[#CC1120]">Invite a colleague</p>
            <form action={inviteStaff} className="mt-5 grid gap-4 sm:grid-cols-2">
              <label className="text-xs font-semibold text-[#6B6A65]">Full name<input name="display_name" required maxLength={100} className="mt-2 block w-full border border-[#D1D0CA] bg-white px-3 py-3 text-sm text-[#1A1917]" /></label>
              <label className="text-xs font-semibold text-[#6B6A65]">Church email<input name="email" type="email" required maxLength={254} className="mt-2 block w-full border border-[#D1D0CA] bg-white px-3 py-3 text-sm text-[#1A1917]" /></label>
              <label className="text-xs font-semibold text-[#6B6A65]">Access role<select name="role" defaultValue="editor" className="mt-2 block w-full border border-[#D1D0CA] bg-white px-3 py-3 text-sm text-[#1A1917]"><option value="editor">Editor — manage content and media</option><option value="viewer">Viewer — view dashboard content</option><option value="admin">Administrator — manage staff and all content</option></select></label>
              <div className="flex items-end"><button type="submit" disabled={!serviceKey} className="bg-[#1A1917] px-5 py-3 text-xs font-semibold text-white transition hover:bg-[#CC1120] disabled:cursor-not-allowed disabled:opacity-40">Send staff invitation</button></div>
            </form>
          </div>
          <div className="mt-10">
            <h2 className="text-2xl">Current staff</h2>
            {staff.length ? <div className="mt-5 divide-y divide-[#D1D0CA] border-y border-[#D1D0CA]">{staff.map((member) => <div key={member.id} className="grid gap-4 py-5 sm:grid-cols-[1fr_auto] sm:items-center"><div><p className="font-semibold text-[#1A1917]">{member.display_name}</p><p className="mt-1 text-xs capitalize text-[#6B6A65]">{member.role} · {member.is_active ? "Active" : "Inactive"}</p></div><form action={updateStaffAccess} className="flex flex-wrap items-center gap-2"><input type="hidden" name="id" value={member.id}/><select name="role" defaultValue={member.role} aria-label={`Role for ${member.display_name}`} className="border border-[#D1D0CA] bg-white px-3 py-2 text-xs"><option value="admin">Administrator</option><option value="editor">Editor</option><option value="viewer">Viewer</option></select><select name="is_active" defaultValue={String(member.is_active)} aria-label={`Status for ${member.display_name}`} className="border border-[#D1D0CA] bg-white px-3 py-2 text-xs"><option value="true">Active</option><option value="false">Inactive</option></select><button type="submit" className="bg-[#1A1917] px-3 py-2 text-xs font-semibold text-white transition hover:bg-[#CC1120]">Save</button></form></div>)}</div> : <p className="mt-4 text-sm text-[#6B6A65]">{serviceKey ? "No staff profiles are available yet." : "The directory will appear here once secure server access is configured."}</p>}
          </div>
        </>
      )}
      <div className="mt-10 border-t border-[#D1D0CA] pt-6"><h2 className="text-lg">Role guide</h2><dl className="mt-4 grid gap-4 sm:grid-cols-3"><div><dt className="font-semibold text-sm">Administrator</dt><dd className="mt-1 text-xs leading-5 text-[#6B6A65]">Manage staff, roles, events, announcements, media and homepage promotions.</dd></div><div><dt className="font-semibold text-sm">Editor</dt><dd className="mt-1 text-xs leading-5 text-[#6B6A65]">Create and manage church content and media, but cannot manage staff.</dd></div><div><dt className="font-semibold text-sm">Viewer</dt><dd className="mt-1 text-xs leading-5 text-[#6B6A65]">View the dashboard without making changes.</dd></div></dl></div>
    </section>
  );
}
