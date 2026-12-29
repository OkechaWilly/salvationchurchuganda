import type { ReactNode } from "react";

export type AnnouncementValues = {
  id?: string;
  title?: string | null;
  slug?: string | null;
  body?: string | null;
  announcement_type?: string | null;
  starts_at?: string | null;
  ends_at?: string | null;
  status?: string | null;
};

function toKampalaInput(value?: string | null) {
  if (!value) return "";
  const date = new Date(value);
  return Number.isNaN(date.getTime()) ? "" : new Date(date.getTime() + 3 * 60 * 60 * 1000).toISOString().slice(0, 16);
}

function Field({ label, children, hint }: { label: string; children: ReactNode; hint?: string }) {
  return <div><label className="mb-2 block text-sm font-medium text-[#2C2B28]">{label}</label>{children}{hint ? <p className="mt-1.5 text-xs text-[#8C8B85]">{hint}</p> : null}</div>;
}

const input = "w-full border border-[#D1D0CA] bg-white px-4 py-3 text-sm text-[#1A1917] outline-none transition focus:border-[#CC1120]";
const area = input + " min-h-56";

export function AnnouncementForm({ action, announcement, error, submitLabel }: {
  action: (formData: FormData) => Promise<void>;
  announcement?: AnnouncementValues;
  error?: string | null;
  submitLabel: string;
}) {
  return <form action={action} className="space-y-7">
    {announcement?.id ? <input type="hidden" name="id" value={announcement.id} /> : null}
    {error ? <p role="alert" className="border-l-2 border-[#CC1120] bg-[#F5E5E7] px-4 py-3 text-sm leading-6 text-[#7D1720]">{error}</p> : null}
    <div className="grid gap-6 md:grid-cols-2">
      <Field label="Announcement category">
        <select name="announcement_type" defaultValue={announcement?.announcement_type ?? "general"} className={input}>
          <option value="general">General update</option>
          <option value="service_change">Service change</option>
          <option value="ministry">Ministry programme</option>
          <option value="visiting_minister">Visiting minister / guest speaker</option>
          <option value="community">Community update</option>
          <option value="notice">Important notice</option>
        </select>
      </Field>
      <Field label="Publishing status">
        <select name="status" defaultValue={announcement?.status === "published" ? "published" : "draft"} className={input}>
          <option value="draft">Save as draft</option>
          <option value="published">Publish / schedule</option>
        </select>
      </Field>
    </div>
    <Field label="Announcement title">
      <input name="title" required maxLength={140} defaultValue={announcement?.title ?? ""} className={input} placeholder="e.g. Change to Wednesday service" />
    </Field>
    <Field label="Page address (slug)" hint="Leave blank to generate a clean address from the title.">
      <input name="slug" maxLength={90} defaultValue={announcement?.slug ?? ""} className={input} placeholder="wednesday-service-update" />
    </Field>
    <Field label="Announcement details" hint="Use clear paragraphs and include the key information people need to know.">
      <textarea name="body" required maxLength={16000} rows={10} defaultValue={announcement?.body ?? ""} className={area} placeholder="Write the announcement here…" />
    </Field>
    <div className="grid gap-6 md:grid-cols-2">
      <Field label="Show from · Kampala time" hint="Leave blank to show immediately after publishing.">
        <input type="datetime-local" name="starts_at" defaultValue={toKampalaInput(announcement?.starts_at)} className={input} />
      </Field>
      <Field label="Hide after · optional" hint="The announcement disappears from public listings after this time.">
        <input type="datetime-local" name="ends_at" defaultValue={toKampalaInput(announcement?.ends_at)} className={input} />
      </Field>
    </div>
    <div className="flex flex-col-reverse gap-3 border-t border-[#D1D0CA] pt-6 sm:flex-row sm:items-center sm:justify-between">
      <p className="text-xs leading-5 text-[#8C8B85]">All dates and times use East Africa Time (UTC+3).</p>
      <button type="submit" className="bg-[#CC1120] px-6 py-3.5 text-sm font-semibold text-white transition hover:bg-[#A50E1A]">{submitLabel}</button>
    </div>
  </form>;
}
