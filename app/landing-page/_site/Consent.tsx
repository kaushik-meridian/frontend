"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { useCallback, useEffect, useRef, useState } from "react";
import ds from "../../_ds/ds.module.css";
import { ROUTES } from "../_config/site";
import { cx } from "../_lib/dom";
import { applyChoice, loadAnalytics, needsChoice, readChoice, trackPageView, writeChoice, type Choice } from "./analytics";
import s from "./site.module.css";

declare global {
  interface Window {
    /** The old site's API (consent.js), kept so any "Cookie settings" link anywhere still works. */
    meridianConsent?: { get: () => Choice | null; accept: () => void; reject: () => void; open: () => void };
  }
}

type Phase = "closed" | "open" | "leaving";

/*
 * The cookie banner and the analytics behind it (rules in ./analytics.ts). Mounted by the footer,
 * so every landing route has it. In the kit's look: a white panel with the lifted shadow at the
 * bottom right, like a toast (DESIGN.md, Feedback); it rises in on the enter curve and sinks out
 * a little faster; under reduced motion it simply appears and goes.
 */
export function Consent() {
  const pathname = usePathname();
  const [phase, setPhase] = useState<Phase>("closed");
  const opener = useRef<HTMLElement | null>(null);
  const panel = useRef<HTMLDivElement>(null);

  const show = useCallback((from?: HTMLElement | null) => {
    opener.current = from ?? null;
    setPhase("open");
    // Someone asked for it: take them to it. Opened on its own, it waits politely.
    if (from) requestAnimationFrame(() => panel.current?.querySelector<HTMLButtonElement>("button")?.focus());
  }, []);

  const close = useCallback(() => {
    const calm = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    setPhase(calm ? "closed" : "leaving");
    opener.current?.focus?.();
    opener.current = null;
  }, []);

  const decide = useCallback(
    (choice: Choice) => {
      writeChoice(choice);
      applyChoice(choice);
      loadAnalytics();
      try {
        window.dispatchEvent(new CustomEvent("meridian:consent", { detail: { choice } }));
      } catch {
        /* ignore */
      }
      close();
    },
    [close],
  );

  useEffect(() => {
    loadAnalytics();
    const auto = requestAnimationFrame(() => needsChoice() && show());

    const api = { get: readChoice, accept: () => decide("granted"), reject: () => decide("denied"), open: () => show() };
    window.meridianConsent = api;

    // "Cookie settings" anywhere on the page (the footer, the privacy policy) opens the banner.
    const onClick = (e: MouseEvent) => {
      const link = (e.target as Element | null)?.closest?.("[data-cookie-settings]");
      if (!link) return;
      e.preventDefault();
      show(link as HTMLElement);
    };
    document.addEventListener("click", onClick);
    return () => {
      cancelAnimationFrame(auto);
      document.removeEventListener("click", onClick);
      if (window.meridianConsent === api) delete window.meridianConsent;
    };
  }, [decide, show]);

  useEffect(() => {
    trackPageView(pathname);
  }, [pathname]);

  if (phase === "closed") return null;
  return (
    <div
      ref={panel}
      className={s.consent}
      role="dialog"
      aria-label="Cookie consent"
      aria-live="polite"
      data-phase={phase}
      onAnimationEnd={() => phase === "leaving" && setPhase("closed")}
      onKeyDown={(e) => e.key === "Escape" && opener.current && close()}
    >
      {/* The old banner's words (consent.js), word for word. */}
      <p className={s.consentText}>
        We use cookies for analytics (Google Analytics, Microsoft Clarity, PostHog) to understand how Meridian is used and improve it.
        Cookies that keep you signed in are always on.{" "}
        <Link href={ROUTES.privacy} className={s.consentLink}>
          Privacy Policy
        </Link>
      </p>
      <div className={s.consentActions}>
        <button type="button" className={cx(ds.btn, ds.secondary, ds.size36)} onClick={() => decide("denied")}>
          Reject non-essential
        </button>
        <button type="button" className={cx(ds.btn, ds.primary, ds.size36)} onClick={() => decide("granted")}>
          Accept all
        </button>
      </div>
    </div>
  );
}
