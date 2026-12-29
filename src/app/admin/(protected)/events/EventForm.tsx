import type { ReactNode } from "react";

export type EventFormValues = {
  id?: string;
  title?: string | null;
  slug?: string | null;
  event_type?: string | null;
  summary?: string | null;
  description?: string | null;
  starts_at?: string | null;
  ends_at?: string | null;
  venue?: string | null;
  registration_url?: string | null;
  contact_name?: string | null;
  contact_phone?: string | null;
  status?: string | null;
};

function toKampalaInput(value?: string | null) {
  if (!value) return "";
  const date = new Date(value);
  if (Number.isNaN(date.getTime())) return "";
  return new Date(date.getTime() + 3 * 60 * 60 * 1000).toISOString().slice(0, 16);
}

type Props = {
  action: (formData: FormData) => Promise<void>;
  event?: EventFormValues;
  submitLabel: string;
  error?: string | null;
};

function Field({ label, children, hint }: { label: string; children: ReactNode; hint?: string }) {
  return (
    <div>
      <label className="mb-2 block text-sm font-medium text-[#2C2B28]">{label}</label>
      {children}
      {hint ? <p className="mt-1.5 text-xs text-[#8C8B85]">{hint}</p> : null}
    </div>
  );
}

const inputClass = "w-full border border-[#D1D0CA] bg-white px-4 py-3 text-sm text-[#1A1917] outline-none transition focus:border-[#CC1120]";
const textareaClass = "w-full min-h-32 border border-[#D1D0CA] bg-white px-4 py-3 text-sm text-[#1A1917] outline-none transition focus:border-[#CC1120]";

export function EventForm({ action, event, submitLabel, error }: Props) {
  return (
    <form action={action} className="space-y-8">
      {event?.id ? <input type="hidden" name="id" value={event.id} /> : null}

      {error ? (
        <p role="alert" className="border-l-2 border-[#CC1120] bg-[#F5E5E7] px-4 py-3 text-sm leading-6 text-[#7D1720]">
          {error}
        </p>
      ) : null}

      <div className="grid gap-6 md:grid-cols-2">
        <Field label="Content type">
          <select name="event_type" defaultValue={event?.event_type ?? "event"} className={inputClass}>
            <option value="event">Church event</option>
            <option value="campaign">Campaign / initiative</option>
          </select>
        </Field>
        <Field label="Publishing status">
          <select name="status" defaultValue={event?.status === "published" ? "published" : "draft"} className={inputClass}>
            <option value="draft">Save as draft</option>
            <option value="published">Publish now</option>
          </select>
        </Field>
      </div>

      <Field label="Title">
        <input name="title" required maxLength={120} defaultValue={event?.title ?? ""} className={inputClass} placeholder="e.g. Season of Encounter" />
      </Field>

      <Field label="Page address (slug)" hint="Use lowercase letters and hyphens. Leave blank to generate it from the title.">
        <input name="slug" maxLength={90} defaultValue={event?.slug ?? ""} className={inputClass} placeholder="season-of-encounter" />
      </Field>

      <Field label="Short introduction" hint="A concise summary for event listings and previews.">
        <textarea name="summary" rows={3} maxLength={280} defaultValue={event?.summary ?? ""} className={textareaClass} placeholder="A few words that explain why this gathering matters." />
      </Field>

      <Field label="Full description">
        <textarea name="description" rows={8} maxLength={12000} defaultValue={event?.description ?? ""} className={textareaClass} placeholder="Share the details visitors need to know." />
      </Field>

      <div className="grid gap-6 md:grid-cols-2">
        <Field label="Starts (Kampala time)">
          <input type="datetime-local" name="starts_at" defaultValue={toKampalaInput(event?.starts_at)} className={inputClass} />
        </Field>
        <Field label="Ends (Kampala time)">
          <input type="datetime-local" name="ends_at" defaultValue={toKampalaInput(event?.ends_at)} className={inputClass} />
        </Field>
      </div>

      <Field label="Venue">
        <input name="venue" maxLength={180} defaultValue={event?.venue ?? ""} className={inputClass} placeholder="Namulanda, near Kajjansi" />
      </Field>

      <div className="grid gap-6 md:grid-cols-2">
        <Field label="Registration link" hint="Optional. Use a complete http or https address.">
          <input type="url" name="registration_url" maxLength={500} defaultValue={event?.registration_url ?? ""} className={inputClass} placeholder="https://" />
        </Field>
        <Field label="Contact person">
          <input name="contact_name" maxLength={120} defaultValue={event?.contact_name ?? ""} className={inputClass} placeholder="Name" />
        </Field>
      </div>

      <Field label="Contact phone / WhatsApp">
        <input name="contact_phone" type="tel" maxLength={40} defaultValue={event?.contact_phone ?? ""} className={inputClass} placeholder="+256…" />
      </Field>

      <div className="flex flex-col-reverse gap-3 border-t border-[#D1D0CA] pt-6 sm:flex-row sm:items-center sm:justify-between">
        <p className="text-xs leading-5 text-[#8C8B85]">Times are saved in East Africa Time (UTC+3).</p>
        <button type="submit" className="bg-[#CC1120] px-6 py-3.5 text-sm font-semibold text-white transition hover:bg-[#A50E1A]">
          {submitLabel}
        </button>
      </div>
    </form>
  );
}
