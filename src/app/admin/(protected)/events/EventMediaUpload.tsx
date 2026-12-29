"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import Image from "next/image";
import { createClient } from "@/lib/supabase/client";
import { registerEventMedia } from "./media-actions";

type Props = {
  eventId: string;
  kind: "poster" | "banner";
  initialPath?: string | null;
  initialUrl?: string | null;
};

const MAX_BYTES = 5 * 1024 * 1024;
const ALLOWED_TYPES = ["image/jpeg", "image/png", "image/webp"] as const;

export function EventMediaUpload({ eventId, kind, initialPath, initialUrl }: Props) {
  const router = useRouter();
  const [file, setFile] = useState<File | null>(null);
  const [busy, setBusy] = useState(false);
  const [message, setMessage] = useState("");
  const [preview, setPreview] = useState<string | null>(initialUrl ?? null);

  async function upload() {
    if (!file || busy) return;

    if (!ALLOWED_TYPES.includes(file.type as (typeof ALLOWED_TYPES)[number])) {
      setMessage("Choose a JPEG, PNG or WebP image.");
      return;
    }
    if (file.size > MAX_BYTES) {
      setMessage("This image is larger than the 5 MB upload limit.");
      return;
    }

    setBusy(true);
    setMessage("Uploading image…");

    const extension = file.type === "image/jpeg" ? "jpg" : file.type === "image/png" ? "png" : "webp";
    const path = `events/${eventId}/${kind}-${crypto.randomUUID()}.${extension}`;
    const supabase = createClient();

    const { error: uploadError } = await supabase.storage
      .from("church-media")
      .upload(path, file, {
        contentType: file.type,
        cacheControl: "3600",
        upsert: false,
      });

    if (uploadError) {
      setBusy(false);
      setMessage("Upload failed. Check your staff access and try again.");
      return;
    }

    const formData = new FormData();
    formData.set("event_id", eventId);
    formData.set("kind", kind);
    formData.set("storage_path", path);
    formData.set("mime_type", file.type);
    formData.set("file_size_bytes", String(file.size));
    formData.set("title", file.name.replace(/\.[^.]+$/, "").slice(0, 120));
    formData.set("alt_text", `${kind === "poster" ? "Event poster" : "Event banner"} for the church event`);

    const result = await registerEventMedia(formData);
    if (!result.success) {
      await supabase.storage.from("church-media").remove([path]);
      setBusy(false);
      setMessage(result.message);
      return;
    }

    setPreview(URL.createObjectURL(file));
    setFile(null);
    setBusy(false);
    setMessage("Image saved.");
    router.refresh();
  }

  return (
    <div className="border-t border-[#E8E7E1] py-6">
      <div className="flex flex-col gap-5 sm:flex-row sm:items-start">
        <div className="relative aspect-[4/3] w-full max-w-[220px] overflow-hidden bg-[#E8E7E1]">
          {preview ? (
            <Image src={preview} alt={`Current event ${kind}`} fill unoptimized sizes="220px" className="object-cover" />
          ) : (
            <div className="flex h-full items-center justify-center px-5 text-center text-xs text-[#8C8B85]">
              No {kind} uploaded
            </div>
          )}
        </div>
        <div className="min-w-0 flex-1">
          <p className="text-sm font-semibold text-[#1A1917]">{kind === "poster" ? "Event poster" : "Wide event banner"}</p>
          <p className="mt-1 text-xs leading-5 text-[#8C8B85]">
            {kind === "poster" ? "Portrait artwork for event listings and the event page." : "Landscape artwork for featured promotions and page headers."}
            {" "}JPEG, PNG or WebP · maximum 5 MB.
          </p>
          <div className="mt-4 flex flex-col gap-3 sm:flex-row sm:items-center">
            <input
              type="file"
              accept="image/jpeg,image/png,image/webp"
              onChange={(event) => {
                setFile(event.target.files?.[0] ?? null);
                setMessage("");
              }}
              className="block w-full max-w-sm text-xs text-[#6B6A65] file:mr-3 file:border-0 file:bg-[#E8E7E1] file:px-3 file:py-2 file:text-xs file:font-semibold file:text-[#2C2B28]"
            />
            <button type="button" onClick={upload} disabled={!file || busy} className="shrink-0 bg-[#1A1917] px-4 py-2.5 text-xs font-semibold text-white transition hover:bg-[#CC1120] disabled:cursor-not-allowed disabled:opacity-40">
              {busy ? "Uploading…" : "Upload image"}
            </button>
          </div>
          {message ? <p role="status" className="mt-3 text-xs text-[#6B6A65]">{message}</p> : null}
          {initialPath ? <p className="mt-2 break-all text-[10px] text-[#B0AFA9]">Stored securely in church media.</p> : null}
        </div>
      </div>
    </div>
  );
}
