"use client";

import { useEffect, useRef, useState } from "react";
import pd from "../../_ds/product.module.css";
import { captureChannel, readPromptLink, startUrl } from "../_config/site";
import { useLanding } from "../_lib/store";
import s from "./site.module.css";

/*
 * What the old landing did with its query string (LandingPro.jsx), carried over:
 *
 *   ?prompt=<problem>&channel=<tag>  (also ?q=, utm_source)  QR codes and channel posts.
 *       The old page opened its chat with the problem already sent. This page has no chat, so the
 *       visitor is sent straight on to the app's landing with the same cleaned prompt and channel,
 *       where that chat opens. A short handoff screen covers the moment in between.
 *   ?fork=<slug>  from a showcase's standalone page. Once the feed is in, the showcase's tagline
 *       (or name) goes into the hero prompt, exactly as before, and the parameter is dropped.
 *   ?channel=<affiliate>  stored first-touch in the shared `channel` cookie (affiliateChannel.js),
 *       and in production reported once, as the old app does, so the affiliate portal counts it.
 *
 * Mounted by the header on the home page only, inside <LandingStore>.
 */
export function PromptLinks() {
  const { feed, seedPrompt } = useLanding();
  const [leaving, setLeaving] = useState(false);
  const forked = useRef(false);

  useEffect(() => {
    const search = window.location.search;
    const { channel, fresh } = captureChannel(search);
    if (fresh && process.env.NODE_ENV === "production") reportVisit(channel);

    const { prompt, channel: linkChannel } = readPromptLink(search);
    if (!prompt) return;
    // A paint for the handoff screen first, then away; replace() keeps Back from looping here.
    const raf = requestAnimationFrame(() => {
      setLeaving(true);
      window.location.replace(startUrl(prompt, linkChannel || channel));
    });
    return () => cancelAnimationFrame(raf);
  }, []);

  useEffect(() => {
    if (forked.current || feed.status === "loading") return;
    const url = new URL(window.location.href);
    const slug = url.searchParams.get("fork");
    if (!slug) return;
    forked.current = true;
    const item = feed.showcases.find((x) => x.slug === slug);
    if (item) seedPrompt(item.tagline || item.name);
    url.searchParams.delete("fork");
    try {
      window.history.replaceState(window.history.state, "", `${url.pathname}${url.search}${url.hash}`);
    } catch {
      /* the address bar is a nicety */
    }
  }, [feed, seedPrompt]);

  if (!leaving) return null;
  return (
    <div className={s.handoff} role="status" aria-live="polite">
      <div className={pd.thinking}>
        <span className={pd.dots} aria-hidden>
          <i />
          <i />
          <i />
        </span>
        {/* DRAFT: the hero's own words for the moment it sends an idea on. */}
        <span>Opening Meridian with your idea…</span>
      </div>
    </div>
  );
}

/** Tells the affiliate portal about a first visit (affiliateChannel.js, captureAndReportAffiliateVisit). */
function reportVisit(channel: string) {
  const ua = navigator.userAgent || "";
  const device = /iPad|Tablet/i.test(ua) ? "tablet" : /Mobi|Android|iPhone/i.test(ua) ? "mobile" : "desktop";
  try {
    void fetch("/api/affiliate/visit", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ channel, locale: navigator.language || "", device_type: device }),
      keepalive: true,
    }).catch(() => {});
  } catch {
    /* attribution must never break the page */
  }
}
