/*
 * Consent and analytics for the landing and its pages. Client only.
 *
 * Ported from the old site's consent.js (frontend/public/consent.js = marketing/assets/js/consent.js)
 * and its tag snippets (marketing/*.html, frontend/public/index.html, src/app/analytics.js):
 *   - one `mer_consent` cookie (granted | denied), 180 days, on .getmeridian.tech, so the apex site
 *     and app.getmeridian.tech share one answer
 *   - Google Consent Mode v2 defaults: denied in the EEA, the UK and Switzerland, granted elsewhere
 *   - the banner shows only where a choice is needed (a European time zone is the sign), never in
 *     an iframe, and whenever someone opens "Cookie settings"
 *   - the choice is applied to Google Analytics (consent update) and Microsoft Clarity (consentv2)
 *
 * Stricter than before on one point: nothing is loaded at all, not even cookieless pings, unless
 * NODE_ENV is "production" and consent is granted (stored, or the default where none is required).
 * Page views carry the path without its query string, as the privacy policy says.
 */
import { ANALYTICS } from "../_config/site";

export type Choice = "granted" | "denied";

const COOKIE = "mer_consent";
const MAX_AGE = 180 * 24 * 60 * 60;
const REGIONS = [
  "AT", "BE", "BG", "HR", "CY", "CZ", "DK", "EE", "FI", "FR", "DE", "GR", "HU", "IE", "IT",
  "LV", "LT", "LU", "MT", "NL", "PL", "PT", "RO", "SK", "SI", "ES", "SE", "IS", "LI", "NO",
  "GB", "CH",
];

type Gtag = (...args: unknown[]) => void;
type Clarity = ((...args: unknown[]) => void) & { q?: unknown[] };
type Win = Window & { dataLayer?: unknown[]; gtag?: Gtag; clarity?: Clarity };

const w = () => window as Win;

export function readChoice(): Choice | null {
  try {
    const m = document.cookie.match(/(?:^|;\s*)mer_consent=(granted|denied)(?:;|$)/);
    return m ? (m[1] as Choice) : null;
  } catch {
    return null;
  }
}

export function writeChoice(choice: Choice) {
  try {
    const host = window.location.hostname || "";
    const domain = /(^|\.)getmeridian\.tech$/.test(host) ? "; domain=.getmeridian.tech" : "";
    const secure = window.location.protocol === "https:" ? "; Secure" : "";
    document.cookie = `${COOKIE}=${choice}; Max-Age=${MAX_AGE}; Path=/; SameSite=Lax${domain}${secure}`;
  } catch {
    /* storage blocked: the banner simply returns next visit */
  }
}

function inEuropeTimeZone() {
  try {
    const tz = Intl.DateTimeFormat().resolvedOptions().timeZone || "";
    return (
      tz.indexOf("Europe/") === 0 ||
      ["Atlantic/Reykjavik", "Atlantic/Canary", "Atlantic/Madeira", "Atlantic/Azores", "Atlantic/Faroe"].includes(tz)
    );
  } catch {
    return false;
  }
}

function embedded() {
  try {
    return window.top !== window.self;
  } catch {
    return true;
  }
}

/** Where a choice must be asked for before anything is tracked. */
export function choiceRequired() {
  return ANALYTICS.consent === "everywhere" || inEuropeTimeZone();
}

/** Whether the banner should open on its own for this visitor. */
export function needsChoice() {
  return !readChoice() && choiceRequired() && !embedded();
}

/** The consent in effect: what they chose, else the default for where they are. */
export function effectiveChoice(): Choice | null {
  return readChoice() ?? (choiceRequired() ? null : "granted");
}

/* ---------- The tags ---------- */

const signals = (state: Choice) => ({
  ad_storage: state,
  ad_user_data: state,
  ad_personalization: state,
  analytics_storage: state,
});

let loaded = false;
let lastPath: string | null = null;

const enabled = () => process.env.NODE_ENV === "production";

function inject(src: string) {
  const s = document.createElement("script");
  s.async = true;
  s.src = src;
  document.head.appendChild(s);
}

/** Loads GA4 and Clarity once, when consent is granted. A no-op outside production. */
export function loadAnalytics() {
  if (!enabled() || loaded || effectiveChoice() !== "granted") return;
  loaded = true;
  // As consent.js: a stored choice is sent as an update; without one, Google's own region
  // defaults stay in force (denied for an EEA, UK or Swiss address, whatever the time zone).
  const stored = readChoice();
  const win = w();

  // Google tag, with the Consent Mode v2 defaults queued before its config (consent.js).
  win.dataLayer = win.dataLayer || [];
  if (typeof win.gtag !== "function") {
    // gtag.js reads the Arguments object itself, so this must stay a plain function.
    win.gtag = function gtag() {
      // eslint-disable-next-line prefer-rest-params
      win.dataLayer!.push(arguments);
    };
  }
  const gtag = win.gtag;
  gtag("consent", "default", { ...signals("denied"), wait_for_update: 500, region: REGIONS });
  gtag("consent", "default", signals("granted"));
  gtag("set", "ads_data_redaction", true);
  if (stored) gtag("consent", "update", signals(stored));
  gtag("js", new Date());
  // Page views are sent on each route change below, without query strings.
  gtag("config", ANALYTICS.ga4, { send_page_view: false, linker: { domains: ANALYTICS.linkerDomains } });
  inject(`https://www.googletagmanager.com/gtag/js?id=${encodeURIComponent(ANALYTICS.ga4)}`);

  // Microsoft Clarity: the standard queue stub, then the tag.
  if (typeof win.clarity !== "function") {
    // As the official snippet: queue the Arguments objects until the tag arrives.
    const stub = function () {
      // eslint-disable-next-line prefer-rest-params
      (stub.q = stub.q || []).push(arguments);
    } as Clarity;
    win.clarity = stub;
  }
  inject(`https://www.clarity.ms/tag/${encodeURIComponent(ANALYTICS.clarity)}`);
  if (stored) win.clarity?.("consentv2", { ad_Storage: stored, analytics_Storage: stored });
  lastPath = null;
}

/** Applies a changed choice to tags that are already running (they cannot be unloaded). */
export function applyChoice(choice: Choice) {
  if (!loaded) return;
  const win = w();
  try {
    win.gtag?.("consent", "update", signals(choice));
  } catch {
    /* analytics must never throw */
  }
  try {
    win.clarity?.("consentv2", { ad_Storage: choice, analytics_Storage: choice });
  } catch {
    /* analytics must never throw */
  }
}

/** One page view per route, the path only (no query string or hash), as the old SPA sent it. */
export function trackPageView(pathname: string) {
  if (!loaded) return;
  const path = (pathname || "/").split("#")[0].split("?")[0] || "/";
  if (path === lastPath) return;
  lastPath = path;
  const win = w();
  try {
    win.gtag?.("event", "page_view", {
      page_path: path,
      page_title: document.title,
      page_location: `${window.location.origin}${path}`,
    });
  } catch {
    /* analytics must never throw */
  }
  try {
    win.clarity?.("set", "page", path);
  } catch {
    /* analytics must never throw */
  }
}
