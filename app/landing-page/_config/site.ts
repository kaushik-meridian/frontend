/*
 * Every link, address and route the landing page and its documents use, in one place.
 * All of them come from the current landing (product_intelligence_engine: ProNav, ProFooter,
 * ProContact, LandingPro, promptLink.js, affiliateChannel.js) and the static marketing site
 * (marketing/*.html). Nothing here is invented.
 */

/** Where the product itself runs. The old landing reads REACT_APP_APP_ORIGIN the same way. */
export const APP_ORIGIN = (process.env.NEXT_PUBLIC_APP_ORIGIN ?? "https://app.getmeridian.tech").replace(/\/$/, "");

/** The booking link the current page already uses (ProContact.jsx). */
export const BOOKING_URL = "https://calendly.com/shubho_ganguly/meridian-demo";

export const CONTACT_EMAIL = "hello@getmeridian.tech";

export const SIGN_IN_URL = `${APP_ORIGIN}/login`;

/** The marketing pages' "Start your Venture" link (about.html, faq.html, contact.html). */
export const START_URL = `${APP_ORIGIN}/start`;

/* ---------- Routes ---------- */

/**
 * The landing lives at /landing-page while it is reviewed. When it replaces the apex site,
 * change BASE to "" and move the folders; every link below follows.
 */
const BASE = "/landing-page";

export const ROUTES = {
  home: BASE || "/",
  about: `${BASE}/about`,
  faq: `${BASE}/faq`,
  contact: `${BASE}/contact`,
  blog: `${BASE}/blog`,
  terms: `${BASE}/terms`,
  privacy: `${BASE}/privacy`,
  /* The old site serves this at /refund. Redirect /refund here when the landing takes the apex. */
  refunds: `${BASE}/refunds`,
  shipping: `${BASE}/shipping`,
} as const;

export const postUrl = (slug: string) => `${ROUTES.blog}/${encodeURIComponent(slug)}`;

/* ---------- Navigation ---------- */

export type NavItem = { label: string; href: string };

/**
 * The page's sections. The current page has How it works, Showcases and Media; Hardware is new.
 * `href` is the anchor on the home page; off the home page the header links to ROUTES.home + href.
 */
export const NAV: NavItem[] = [
  { label: "How it works", href: "#how" },
  { label: "Showcases", href: "#showcases" },
  { label: "Hardware", href: "#hardware" },
  // The media posts now sit in the testimonials carousel.
  { label: "Media", href: "#testimonials" },
];

/** The pages that sit beside the landing (the marketing site's About, Blog, FAQ and Contact). */
export const PAGES: NavItem[] = [
  { label: "About", href: ROUTES.about },
  { label: "Blog", href: ROUTES.blog },
  { label: "FAQ", href: ROUTES.faq },
  { label: "Contact", href: ROUTES.contact },
];

/** The marketing site's footer and contact page carry these two (marked there "confirm social URLs"). */
export const SOCIAL: NavItem[] = [
  { label: "LinkedIn", href: "https://www.linkedin.com/company/getmeridian" },
  { label: "X", href: "https://x.com/getmeridian" },
];

export type FooterLink = NavItem & {
  /** Opens another site: a new tab for social links, the same tab for the app. */
  external?: boolean;
  /** A button that opens the cookie choice instead of a link. */
  action?: "cookies";
};
export type FooterGroup = { title: string; links: FooterLink[] };

export const FOOTER: FooterGroup[] = [
  {
    title: "Product",
    links: [...NAV, { label: "Sign in", href: SIGN_IN_URL }],
  },
  {
    title: "Company",
    links: PAGES,
  },
  {
    title: "Legal",
    links: [
      { label: "Terms", href: ROUTES.terms },
      { label: "Privacy", href: ROUTES.privacy },
      { label: "Refunds", href: ROUTES.refunds },
      { label: "Shipping", href: ROUTES.shipping },
      /* The privacy policy's own words for the link that reopens the cookie banner. */
      { label: "Cookie settings", href: "#cookie-settings", action: "cookies" },
    ],
  },
  {
    title: "Talk to us",
    links: [
      { label: "Book a call", href: "#book" },
      { label: CONTACT_EMAIL, href: `mailto:${CONTACT_EMAIL}` },
      ...SOCIAL.map((s) => ({ ...s, external: true })),
    ],
  },
];

/** The current landing's closing line, kept word for word (ProFooter.jsx). */
export const COPYRIGHT = "© 2026 Meridian · Vibe your business · meridianpro.ai";

/** Who runs the service: the opening words of the refund policy (marketing/refund.html). */
export const OPERATOR = "Meridian is operated by Nestafar Technologies Private Limited.";

/** The example ideas under the prompt (the current page's suggestion chips). */
export const EXAMPLE_IDEAS = ["A booking tool for indie gyms", "D2C skincare brand", "AI tutor for CBSE math"] as const;

/* ---------- Booking ---------- */

/** Calendly's inline embed, with the visitor's email filled in (as ProContact.jsx builds it). */
export function bookingEmbedUrl(email: string, host: string) {
  const q = new URLSearchParams({ embed_type: "Inline", hide_gdpr_banner: "1" });
  if (host) q.set("embed_domain", host);
  if (email) q.set("email", email);
  return `${BOOKING_URL}?${q.toString()}`;
}

/* ---------- Prompt links: ?prompt=<problem>&channel=<tag> ----------
 * Ported from frontend/src/features/landing/promptLink.js. QR codes and posts in different
 * channels carry a problem statement; the old landing opened its chat with it already sent.
 * This page has no chat, so the visitor is sent on to the app's landing with the same
 * parameters, where that chat opens. The query string is untrusted input: it is decoded,
 * stripped to plain text and length-capped (the app cleans it again on arrival).
 */

export const PROMPT_MAX_CHARS = 1500;
const CHANNEL_MAX_CHARS = 40;

// Undo extra rounds of percent-encoding (QR generators and link shorteners often double-encode).
function decodeRepeatedly(text: string) {
  let out = text;
  for (let i = 0; i < 3 && /%[0-9a-f]{2}/i.test(out); i += 1) {
    try {
      const next = decodeURIComponent(out);
      if (next === out) break;
      out = next;
    } catch {
      break;
    }
  }
  return out;
}

export function cleanPrompt(raw: unknown) {
  if (typeof raw !== "string") return "";
  let text = decodeRepeatedly(raw);
  // A literal "+" survives URLSearchParams only when it was sent as %2B, so any "+" still here
  // after a second decode round came from a double-encoded space.
  if (text !== raw) text = text.replace(/\+/g, " ");
  text = text
    .normalize("NFKC")
    .replace(/<[^>]*>/g, " ") // markup to plain text
    .replace(/[​-‍⁠﻿]/g, "") // zero-width characters
    .replace(/[\u0000-\u0009\u000B-\u001F\u007F]/g, " ") // control characters (keep \n)
    .replace(/[ \t]+/g, " ")
    .replace(/ ?\n ?/g, "\n")
    .replace(/\n{3,}/g, "\n\n")
    .trim();
  if (text.length > PROMPT_MAX_CHARS) {
    const cut = text.slice(0, PROMPT_MAX_CHARS);
    const lastSpace = cut.lastIndexOf(" ");
    text = `${(lastSpace > PROMPT_MAX_CHARS * 0.8 ? cut.slice(0, lastSpace) : cut).trimEnd()}…`;
  }
  // Must contain at least one letter or digit to be worth sending.
  return /[\p{L}\p{N}]/u.test(text) ? text : "";
}

export function cleanChannel(raw: unknown) {
  if (typeof raw !== "string") return "";
  return decodeRepeatedly(raw)
    .toLowerCase()
    .replace(/[^a-z0-9_-]+/g, "-")
    .replace(/^-+|-+$/g, "")
    .slice(0, CHANNEL_MAX_CHARS);
}

/** { prompt, channel } from a location.search string; prompt is "" when absent or unusable. */
export function readPromptLink(search: string) {
  const params = new URLSearchParams(search || "");
  return {
    prompt: cleanPrompt(params.get("prompt") || params.get("q") || ""),
    channel: cleanChannel(params.get("channel") || params.get("utm_source") || ""),
  };
}

/** The app's own landing opens Astra's chat with this text already sent (promptLink.js). */
export function startUrl(prompt: string, channel = "") {
  const q = new URLSearchParams({ prompt: prompt.trim().slice(0, PROMPT_MAX_CHARS) });
  if (channel) q.set("channel", channel);
  return withChannel(`${APP_ORIGIN}/?${q.toString()}`);
}

/* ---------- Affiliate channel ----------
 * Ported from frontend/src/lib/affiliateChannel.js. An affiliate link lands as ?channel=<id>
 * (utm_source as a fallback). The first channel seen is kept for 90 days in a `channel` cookie
 * on the parent domain, so the app (app.getmeridian.tech) reads the same value at sign-up, and
 * links into the app carry it too for hosts that share no parent domain with it.
 */

const CHANNEL_COOKIE = "channel";
const CHANNEL_MAX_AGE = 90 * 24 * 3600;

/** ".getmeridian.tech" for getmeridian.tech and its subdomains; "" (host-only) for localhost and IPs. */
export function parentCookieDomain(hostname: string) {
  const host = String(hostname || "").toLowerCase();
  if (!host.includes(".") || /^[\d.]+$/.test(host) || host.includes(":")) return "";
  return `.${host.split(".").slice(-2).join(".")}`;
}

/** The affiliate id from the `channel` cookie, "" when there is none. Client only. */
export function getChannel() {
  if (typeof document === "undefined") return "";
  try {
    const match = document.cookie.match(/(?:^|;\s*)channel=([^;]*)/);
    return cleanChannel(match ? decodeURIComponent(match[1]) : "");
  } catch {
    return "";
  }
}

/** Stores ?channel= first-touch (never overwritten). Returns the channel now in effect. */
export function captureChannel(search: string) {
  try {
    const existing = getChannel();
    if (existing) return { channel: existing, fresh: false };
    const params = new URLSearchParams(search);
    const channel = cleanChannel(params.get("channel") || params.get("utm_source") || "");
    if (!channel) return { channel: "", fresh: false };
    const base = `${CHANNEL_COOKIE}=${encodeURIComponent(channel)}; max-age=${CHANNEL_MAX_AGE}; path=/; samesite=lax`;
    const domain = parentCookieDomain(window.location.hostname);
    if (domain) document.cookie = `${base}; domain=${domain}`;
    if (getChannel() !== channel) document.cookie = base;
    return { channel, fresh: true };
  } catch {
    return { channel: "", fresh: false };
  }
}

/** Adds ?channel=<id> to a link into the app, so attribution survives the hop. */
export function withChannel(url: string) {
  const channel = getChannel();
  if (!channel || !url) return url;
  try {
    const target = new URL(url, window.location.href);
    if (target.origin === window.location.origin || target.searchParams.has("channel")) return url;
    target.searchParams.set("channel", channel);
    return target.toString();
  } catch {
    return url;
  }
}

/* ---------- Analytics and consent ----------
 * The same tags as the old site (marketing/*.html, frontend/public/index.html) behind the same
 * consent (consent.js): Google Consent Mode v2 defaults, one `mer_consent` cookie shared with the
 * app, the banner shown where consent is required. Nothing loads outside production.
 */
export const ANALYTICS = {
  ga4: "G-R5ZN91RKK4",
  clarity: "yrftlwmd5m",
  /** One GA session across the apex, the app host and meridianpro.ai (cross-domain measurement). */
  linkerDomains: ["getmeridian.tech", "app.getmeridian.tech", "meridianpro.ai"],
  /**
   * "regional" is the old site's rule and what the privacy policy describes: where consent is
   * required (EEA, UK, Switzerland; the banner uses a European time zone as the sign) nothing
   * loads until the visitor accepts; elsewhere analytics are on unless they decline.
   * "everywhere" asks every visitor first and loads nothing until they accept.
   */
  consent: "regional" as "regional" | "everywhere",
};
