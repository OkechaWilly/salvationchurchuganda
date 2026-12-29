"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import Image from "next/image";
import { createClient } from "@/lib/supabase/client";
import { registerAnnouncementMedia } from "./media-actions";

const MAX_BYTES = 5 * 1024 * 1024;
const TYPES = ["image/jpeg", "image/png", "image/webp"];

export function AnnouncementMediaUpload({ announcementId, initialPath, initialUrl }: { announcementId: string; initialPath?: string | null; initialUrl?: string | null }) {
  const router = useRouter();
  const [file, setFile] = useState<File | null>(null);
  const [preview, setPreview] = useState<string | null>(initialUrl ?? null);
  const [message, setMessage] = useState("");
  const [busy, setBusy] = useState(false);

  async function upload() {
    if (!file || busy) return;
    if (!TYPES.includes(file.type)) { setMessage("Choose a JPEG, PNG or WebP image."); return; }
    if (file.size > MAX_BYTES) { setMessage("Image must be 5 MB or smaller."); return; }
    setBusy(true); setMessage("Uploading image…");
    const ext = file.type === "image/jpeg" ? "jpg" : file.type === "image/png" ? "png" : "webp";
    const path = `announcements/${announcementId}/${crypto.randomUUID()}.${ext}`;
    const supabase = createClient();
    const { error } = await supabase.storage.from("church-media").upload(path, file, { contentType: file.type, cacheControl: "3600", upsert: false });
    if (error) { setBusy(false); setMessage("Upload failed. Check your staff access and try again."); return; }
    const form = new FormData();
    form.set("announcement_id", announcementId); form.set("storage_path", path); form.set("mime_type", file.type); form.set("file_size_bytes", String(file.size)); form.set("title", file.name.replace(/\.[^.]+$/, "").slice(0, 120));
    const result = await registerAnnouncementMedia(form);
    if (!result.success) { await supabase.storage.from("church-media").remove([path]); setBusy(false); setMessage(result.message); return; }
    setPreview(URL.createObjectURL(file)); setFile(null); setBusy(false); setMessage("Artwork saved."); router.refresh();
  }

  return <div className="border-t border-[#E8E7E1] py-7">
    <p className="eyebrow">Announcement artwork</p>
    <h2 className="mt-2 text-2xl text-[#1A1917]">Flyer or image</h2>
    <p className="mt-2 max-w-xl text-xs leading-5 text-[#8C8B85]">Optional JPEG, PNG or WebP image. Maximum 5 MB. It is stored privately and only shown publicly when the announcement is published and in its display window.</p>
    <div className="mt-5 flex flex-col gap-5 sm:flex-row sm:items-start">
      <div className="relative aspect-[4/3] w-full max-w-[220px] overflow-hidden bg-[#E8E7E1]">{preview ? <Image src={preview} alt="Announcement artwork preview" fill unoptimized sizes="220px" className="object-contain" /> : <div className="flex h-full items-center justify-center px-5 text-center text-xs text-[#8C8B85]">No artwork uploaded</div>}</div>
      <div className="flex-1"><input type="file" accept="image/jpeg,image/png,image/webp" onChange={(e) => { setFile(e.target.files?.[0] ?? null); setMessage(""); }} className="block w-full max-w-sm text-xs text-[#6B6A65] file:mr-3 file:border-0 file:bg-[#E8E7E1] file:px-3 file:py-2 file:text-xs file:font-semibold" />
      <button type="button" onClick={upload} disabled={!file || busy} className="mt-4 bg-[#1A1917] px-4 py-2.5 text-xs font-semibold text-white transition hover:bg-[#CC1120] disabled:opacity-40">{busy ? "Uploading…" : "Upload artwork"}</button>
      {message ? <p role="status" className="mt-3 text-xs text-[#6B6A65]">{message}</p> : null}
      {initialPath ? <p className="mt-2 text-[10px] text-[#8C8B85]">Current artwork is stored securely in church media.</p> : null}</div>
    </div>
  </div>;
}
