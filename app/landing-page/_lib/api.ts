/*
 * The public feeds the landing reads. Same endpoints the current landing uses
 * (features/landing/showcaseService.js and mediaService.js; backend/routes/showcase.py).
 * Calls go to /api/* on this origin; next.config.ts forwards them to the backend.
 *
 * Shapes recorded from the live feed on 9 December 2026
 * (design/landing/research/data/showcases.live.json and media.live.json).
 */

export type ShowcaseMetrics = {
  signals_total?: number;
  signals_validated?: number;
  features_total?: number;
  features_built?: number;
  real_users?: number;
  synthetic_agents?: number;
  market_tam_inr?: number | null;
  market_sam_inr?: number | null;
  market_som_inr?: number | null;
  market_size_label?: string;
  has_live_app?: boolean;
};

export type Showcase = {
  slug: string;
  name: string;
  tagline: string;
  problem_statement?: string;
  market_definition?: string;
  /** "MVP shipped", "Pilot live". */
  stage: string;
  /** The old landing's badge tone ("denim", "ok"). Not used for colour here. */
  tone?: string;
  users_label?: string;
  features?: string[];
  ideas?: string[];
  metrics?: ShowcaseMetrics;
  /** One picture per showcase. The API returns no further images. */
  preview_image_url?: string | null;
  preview_image_filename?: string | null;
  /** The API's own URL for the picture, before fetchShowcases points preview_image_url at the optimiser. */
  preview_image_original?: string | null;
  live_url?: string | null;
  preview_url?: string | null;
  /** The showcase's standalone page, served by the API: /api/public/showcases/<slug>/page */
  page_url?: string | null;
  starred?: boolean;
  starred_at?: string | null;
  published_at?: string;
  updated_at?: string;
  deployed_at?: string;
  initiative_id?: string;
  deployment_id?: string;
};

export type ShowcaseFeed = { showcases: Showcase[]; starred: Showcase[] };

export type MediaEntry = {
  id: string;
  kind?: string;
  source?: string;
  title: string;
  description?: string;
  /** ISO date, or empty. */
  date?: string;
  link?: string;
  /** A small picture as a data URL. */
  icon_url?: string;
  snippet_html?: string;
  order?: number;
  published_at?: string;
};

/** A media entry's ISO date as "29 August 2026", or "" when it has none. */
export const mediaDay = (iso?: string) => {
  if (!iso) return "";
  const d = new Date(`${iso}T00:00:00Z`);
  return Number.isNaN(d.getTime()) ? "" : d.toLocaleDateString("en-GB", { day: "numeric", month: "long", year: "numeric", timeZone: "UTC" });
};

/** A media entry's source as people write it: "Linkedin" → "LinkedIn". */
export const mediaSource = (x?: string) => {
  const t = (x ?? "").trim();
  if (/^linkedin$/i.test(t)) return "LinkedIn";
  return t ? t[0].toUpperCase() + t.slice(1) : "";
};

async function getJson<T>(path: string, signal?: AbortSignal): Promise<T> {
  const res = await fetch(path, { credentials: "omit", signal, headers: { Accept: "application/json" } });
  if (!res.ok) throw new Error(`${path} ${res.status}`);
  return (await res.json()) as T;
}

/** Hosts whose media Next's optimiser may fetch; keep in step with images.remotePatterns in next.config.ts. */
const OPTIMISED_HOSTS = new Set(["api.getmeridian.tech"]);

/**
 * The showcase pictures are 1 MB PNGs (1024 square) and the API has no smaller size. Next's optimiser
 * serves the same picture as WebP at a fraction of the weight. 1080 is the smallest of Next's default
 * widths at or above 1024, so the full resolution is kept, even at 2x. Other hosts (a local backend,
 * for example) are left as they are, because the optimiser will not fetch from them.
 */
export function optimisedImage(url: string | null | undefined, width = 1080): string | null {
  if (!url) return null;
  try {
    const u = new URL(url);
    if (!OPTIMISED_HOSTS.has(u.hostname)) return url;
    return `/_next/image?url=${encodeURIComponent(u.href)}&w=${width}&q=75`;
  } catch {
    return url;
  }
}

const withOptimisedImage = (s: Showcase): Showcase => ({
  ...s,
  preview_image_original: s.preview_image_url ?? null,
  preview_image_url: optimisedImage(s.preview_image_url),
});

export async function fetchShowcases(signal?: AbortSignal): Promise<ShowcaseFeed> {
  const data = await getJson<Partial<ShowcaseFeed>>("/api/public/showcases", signal);
  return {
    showcases: (data.showcases ?? []).map(withOptimisedImage),
    starred: (data.starred ?? []).map(withOptimisedImage),
  };
}

export async function fetchMedia(signal?: AbortSignal): Promise<MediaEntry[]> {
  const data = await getJson<{ media?: MediaEntry[] }>("/api/public/media", signal);
  return data.media ?? [];
}

export const showcasePageUrl = (s: Pick<Showcase, "slug" | "page_url">) =>
  s.page_url || `/api/public/showcases/${encodeURIComponent(s.slug)}/page`;

/** Tells the team someone asked for a call, as the current page does before opening Calendly. */
export async function requestDemo(email: string) {
  const res = await fetch("/api/waitlist/demo-request", {
    method: "POST",
    credentials: "include",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({ email, source: "meridian-landing", page: window.location.href }),
  });
  if (!res.ok) throw new Error(`demo-request ${res.status}`);
  return res.json();
}
