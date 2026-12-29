export const isPreviewDeployment = process.env.VERCEL_ENV === "preview";

export const PREVIEW_SAMPLE_IMAGE =
  "https://images.unsplash.com/photo-1765947382559-93260e5d6c89?auto=format&fit=crop&fm=jpg&ixid=NHwxMjA3fDA%3D&ixlib=rb-4.1.0&q=60&w=1800";

export const PREVIEW_SAMPLE_EVENT = {
  title: "[TEST ONLY] Community Worship & Welcome Gathering",
  slug: "preview-worship-gathering",
  summary:
    "A sample event used to preview the church website's event artwork, homepage feature and event detail layout.",
  description:
    "This is demonstration content only. It is not an actual Salvation Church Uganda event. The sample is here to help review how an event announcement, artwork and visitor information will appear before the church team adds real details.",
  event_type: "event" as const,
  starts_at: "2027-01-16T15:00:00+03:00",
  ends_at: "2027-01-16T18:00:00+03:00",
  venue: "Sample venue · Namulanda, Wakiso (test information)",
  image: PREVIEW_SAMPLE_IMAGE,
};

export const PREVIEW_SAMPLE_ANNOUNCEMENT = {
  title: "[TEST ONLY] Sample Church Notice",
  slug: "preview-sample-notice",
  announcement_type: "notice",
  body:
    "This is demonstration content only, not an official church notice. It is being used to check the announcement listing, artwork presentation and individual announcement page. Please disregard the sample details.",
  starts_at: "2026-12-29T00:00:00+03:00",
  ends_at: "2027-01-31T23:59:00+03:00",
  image: PREVIEW_SAMPLE_IMAGE,
};
