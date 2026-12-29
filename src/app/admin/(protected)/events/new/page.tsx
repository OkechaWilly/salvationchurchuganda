import Link from "next/link";
import { EventForm } from "../EventForm";
import { createEvent } from "../actions";
import { redirect } from "next/navigation";
import { connection } from "next/server";
import { createClient } from "@/lib/supabase/server";

type Props = { searchParams: Promise<{ error?: string }> };

export default async function NewEventPage({ searchParams }: Props) {
  await connection();
  const supabase = await createClient();
  const { data: claims } = await supabase.auth.getClaims();
  const { data: profile } = await supabase
    .from("staff_profiles")
    .select("role, is_active")
    .eq("id", claims?.claims.sub ?? "")
    .maybeSingle();
  if (!profile?.is_active || (profile.role !== "admin" && profile.role !== "editor")) {
    redirect("/admin/events");
  }

  const params = await searchParams;
  const error = params.error === "slug"
    ? "That page address is already in use. Choose a different one."
    : params.error === "details"
      ? "Please check the required details, date range and registration link."
      : params.error
        ? "The event could not be saved. Please try again."
        : null;

  return (
    <section className="container-content max-w-4xl py-10 sm:py-14">
      <Link href="/admin/events" className="text-xs font-semibold uppercase tracking-[0.14em] text-[#8C8B85] transition hover:text-[#CC1120]">← All events</Link>
      <p className="eyebrow mt-8">New content</p>
      <h1 className="mt-2 text-4xl sm:text-5xl">Create an event</h1>
      <p className="mt-3 max-w-2xl text-sm leading-7 text-[#6B6A65]">Start with the essential information. You can save a draft while the poster and final details are being prepared.</p>
      <div className="mt-10 border-t border-[#D1D0CA] pt-8">
        <EventForm action={createEvent} submitLabel="Save event" error={error} />
      </div>
    </section>
  );
}
