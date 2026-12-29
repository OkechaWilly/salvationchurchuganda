import Link from "next/link";
import { redirect } from "next/navigation";
import { connection } from "next/server";
import { createClient } from "@/lib/supabase/server";
import { AnnouncementForm } from "../AnnouncementForm";
import { createAnnouncement } from "../actions";

export default async function NewAnnouncementPage({ searchParams }: { searchParams: Promise<{ error?: string }> }) {
  await connection();
  const supabase = await createClient();
  const { data: claims } = await supabase.auth.getClaims();
  const { data: profile } = await supabase.from("staff_profiles").select("role,is_active").eq("id", claims?.claims.sub ?? "").maybeSingle();
  if (!profile?.is_active || (profile.role !== "admin" && profile.role !== "editor")) redirect("/admin/announcements");
  const params = await searchParams;
  const error = params.error === "slug" ? "That page address is already in use. Choose another." : params.error === "details" ? "Check the title, details, category and display dates." : params.error ? "The announcement could not be saved." : null;
  return <section className="container-content max-w-4xl py-10 sm:py-14">
    <Link href="/admin/announcements" className="text-xs font-semibold uppercase tracking-[0.14em] text-[#8C8B85] hover:text-[#CC1120]">← All announcements</Link>
    <p className="eyebrow mt-8">New content</p>
    <h1 className="mt-2 text-4xl sm:text-5xl">Create an announcement</h1>
    <p className="mt-3 max-w-2xl text-sm leading-7 text-[#6B6A65]">Write a clear update for the church community. Save a draft while details are being confirmed, or publish it now and schedule when it becomes visible.</p>
    <div className="mt-10 border-t border-[#D1D0CA] pt-8"><AnnouncementForm action={createAnnouncement} submitLabel="Save announcement" error={error} /></div>
  </section>;
}
