import Link from "next/link";
import { notFound, redirect } from "next/navigation";
import { connection } from "next/server";
import { createClient } from "@/lib/supabase/server";
import { EventForm } from "../../EventForm";
import { updateEvent, archiveEvent } from "../../actions";
import { EventMediaUpload } from "../../EventMediaUpload";

type Props = {
  params: Promise<{ id: string }>;
  searchParams: Promise<{ error?: string }>;
};

export default async function EditEventPage({ params, searchParams }: Props) {
  await connection();
  const { id } = await params;
  if (!/^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i.test(id)) notFound();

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

  const [{ data: event }, query] = await Promise.all([
    supabase.from("events").select("*").eq("id", id).maybeSingle(),
    searchParams,
  ]);
  if (!event) notFound();

  const [poster, banner] = await Promise.all([
    event.poster_path
      ? supabase.storage.from("church-media").createSignedUrl(event.poster_path, 3600)
      : Promise.resolve({ data: null, error: null }),
    event.banner_path
      ? supabase.storage.from("church-media").createSignedUrl(event.banner_path, 3600)
      : Promise.resolve({ data: null, error: null }),
  ]);

  const error = query.error === "slug"
    ? "That page address is already in use. Choose a different one."
    : query.error === "details"
      ? "Please check the required details, date range and registration link."
      : query.error
        ? "The event could not be saved. Please try again."
        : null;

  return (
    <section className="container-content max-w-4xl py-10 sm:py-14">
      <Link href="/admin/events" className="text-xs font-semibold uppercase tracking-[0.14em] text-[#8C8B85] transition hover:text-[#CC1120]">← All events</Link>
      <p className="eyebrow mt-8">Edit content</p>
      <h1 className="mt-2 text-4xl sm:text-5xl">Edit event</h1>
      <p className="mt-3 text-sm leading-7 text-[#6B6A65]">Update the details below. Changes to a published event will be reflected on its public page once the public event display is connected.</p>
      <div className="mt-10 border-t border-[#D1D0CA] pt-8">
        <EventForm action={updateEvent} event={event} submitLabel="Save changes" error={error} />
      </div>

      <div className="mt-12 border-t border-[#D1D0CA] pt-8">
        <p className="eyebrow">Event artwork</p>
        <h2 className="mt-2 text-3xl">Posters & banners</h2>
        <p className="mt-2 max-w-2xl text-sm leading-7 text-[#6B6A65]">
          Add the official event artwork. Images remain in the private church media library and are made available to visitors only when the content is published.
        </p>
        <div className="mt-6">
          <EventMediaUpload eventId={event.id} kind="poster" initialPath={event.poster_path} initialUrl={poster.data?.signedUrl ?? null} />
          <EventMediaUpload eventId={event.id} kind="banner" initialPath={event.banner_path} initialUrl={banner.data?.signedUrl ?? null} />
        </div>
      </div>

      {event.status !== "archived" ? (
        <div className="mt-12 border-t border-[#D1D0CA] pt-8">
          <h2 className="text-xl">Archive this event</h2>
          <p className="mt-2 text-sm text-[#6B6A65]">Archiving removes it from active event listings without permanently deleting its record.</p>
          <form action={archiveEvent} className="mt-4">
            <input type="hidden" name="id" value={event.id} />
            <button type="submit" className="border border-[#D1D0CA] px-4 py-2.5 text-sm font-semibold text-[#6B6A65] transition hover:border-[#CC1120] hover:text-[#CC1120]">Move to archive</button>
          </form>
        </div>
      ) : null}
    </section>
  );
}
