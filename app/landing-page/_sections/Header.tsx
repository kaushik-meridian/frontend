"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { useEffect, useLayoutEffect, useRef, useState, type CSSProperties, type MouseEvent } from "react";
import ds from "../../_ds/ds.module.css";
import { NAV, PAGES, ROUTES, SIGN_IN_URL, withChannel } from "../_config/site";
import { cx, goToHash } from "../_lib/dom";
import { pauseScroll, resumeScroll } from "../_lib/smooth";
import { PromptLinks } from "../_site/PromptLinks";
import s from "./Header.module.css";

/*
 * The header: the wordmark, the page's sections, sign in, and the one action, Book a call.
 *
 * At the top it is the kit's top-nav, 92px and transparent over the hero. Once the page moves it
 * condenses to 64px on a plate, with no rule under it (no glass, no blur: DESIGN.md, Elevation).
 * Only transforms, opacity and colour move. Below the laptop width the sections move into a
 * full-screen menu that wipes down, traps focus, closes on Escape and locks the page behind it.
 *
 * Follow (design/landing/reanimate/transitions.md 4.1): the header takes the ground of the section
 * under its bar. GROUNDS below maps the home page's section ids to their grounds, so no section
 * needs to mark itself: the plate turns mist over the showcases and the build sheet's grey over
 * hardware, warms with the bento as it warms into the showcases, and over H2's hero it is split at
 * the hero's line (paper and ink on the left, indigo and white on the right). Over a full indigo
 * field (the indigo variant of inner workings) the plate steps back and the type turns white.
 * It is a state change, not motion, so it also runs under reduced motion (the colour switches at once).
 *
 * Off the home page every section link points back to it (/landing-page#how), and the old
 * landing's ?prompt= / ?fork= links are handled on the home page only (see _site/PromptLinks).
 */

/** What lies under the header's bar. "warm" is paper on its way to mist (the bento, 4.6). */
type Ground = "paper" | "mist" | "warm" | "sheet" | "dawn" | "split" | "dark" | "indigo";

/** The home page's sections, by id, and the ground each one lays under the header (DESIGN.md, Rhythm). */
const GROUNDS: Record<string, Ground> = {
  top: "paper", // the hero says which tone it needs (groundOf)
  what: "paper",
  how: "paper", // haze: paper with light in two corners; the indigo variant is a field (groundOf)
  inside: "warm",
  showcases: "mist",
  hardware: "sheet",
  media: "paper",
  testimonials: "mist",
  book: "paper", // dusk: its light rises from below, so its top is paper
};

function groundOf(el: HTMLElement): Ground {
  if (el.id === "top") {
    // A hero with an indigo side says so itself: H2 sets data-header-tone="split", or "light" on a
    // phone, where the top of its hero is all dawn ("dawn": ink type, no plate over the gradient).
    const tone = el.dataset.headerTone;
    if (tone === "light") return "dawn";
    return tone === "split" || tone === "dark" ? tone : "paper";
  }
  if (el.id === "how" && el.dataset.ground === "indigo") return "indigo";
  return GROUNDS[el.id] ?? "paper";
}

const useIsoLayoutEffect = typeof window === "undefined" ? useEffect : useLayoutEffect;

export function Header() {
  const pathname = usePathname();
  const home = pathname === ROUTES.home;
  const [scrolled, setScrolled] = useState(false);
  const [under, setUnder] = useState<Ground>("paper");
  // The menu is open for the page it was opened on, so a navigation closes it by itself.
  const [openOn, setOpenOn] = useState<string | null>(null);
  const open = openOn === pathname;
  const sheet = useRef<HTMLDivElement>(null);
  const toggle = useRef<HTMLButtonElement>(null);
  const bar = useRef<HTMLElement>(null);
  const plate = useRef<HTMLSpanElement>(null);

  // Follow: once a frame while the page moves, find the section under the bar's bottom edge.
  useIsoLayoutEffect(() => {
    const header = bar.current;
    if (!header) return;
    const sections = Object.keys(GROUNDS)
      .map((id) => document.getElementById(id))
      .filter((el): el is HTMLElement => !!el);
    // The split plate follows the hero's own line (--x in HeroNoon.module.css), read once per size.
    const hero = document.getElementById("top");
    const measureSplit = () => {
      const x = hero ? getComputedStyle(hero).getPropertyValue("--x").trim() : "";
      if (x.endsWith("%")) header.style.setProperty("--h-split", x);
    };
    let raf = 0;
    const read = () => {
      raf = 0;
      setScrolled(window.scrollY > 8);
      const line = plate.current?.offsetHeight || header.offsetHeight;
      const at = sections.find((el) => {
        const r = el.getBoundingClientRect();
        return r.top <= line && r.bottom > line;
      });
      const ground = at ? groundOf(at) : "paper";
      setUnder(ground);
      // The bento's ground is mixed toward mist by its --warm (written by StringTune): the plate mixes with it.
      if (at && ground === "warm") header.style.setProperty("--h-warm", at.style.getPropertyValue("--warm") || "0");
    };
    const queue = () => {
      if (!raf) raf = requestAnimationFrame(read);
    };
    const resize = () => {
      measureSplit();
      queue();
    };
    measureSplit();
    read();
    // Sections grow after load (fonts, the showcase feed, pictures): read again then.
    const timers = [200, 900, 2000].map((ms) => window.setTimeout(queue, ms));
    window.addEventListener("scroll", queue, { passive: true });
    window.addEventListener("resize", resize);
    return () => {
      cancelAnimationFrame(raf);
      timers.forEach((t) => window.clearTimeout(t));
      window.removeEventListener("scroll", queue);
      window.removeEventListener("resize", resize);
    };
  }, [pathname]);

  // While the menu is open: lock the page behind it, close on Escape, keep Tab inside.
  useEffect(() => {
    if (!open) return;
    const root = document.documentElement;
    const before = root.style.overflow;
    root.style.overflow = "hidden";
    pauseScroll();
    sheet.current?.querySelector<HTMLElement>("a, button")?.focus();
    const onKey = (e: KeyboardEvent) => {
      if (e.key === "Escape") {
        setOpenOn(null);
        toggle.current?.focus();
        return;
      }
      if (e.key !== "Tab" || !sheet.current) return;
      const items = [toggle.current, ...sheet.current.querySelectorAll<HTMLElement>("a, button")].filter(Boolean) as HTMLElement[];
      const first = items[0];
      const last = items[items.length - 1];
      if (e.shiftKey && document.activeElement === first) {
        e.preventDefault();
        last.focus();
      } else if (!e.shiftKey && document.activeElement === last) {
        e.preventDefault();
        first.focus();
      }
    };
    window.addEventListener("keydown", onKey);
    return () => {
      root.style.overflow = before;
      resumeScroll();
      window.removeEventListener("keydown", onKey);
    };
  }, [open]);

  // The menu belongs to small screens (and to 1024 to 1199px over a split hero, where the inline
  // sections would cross the line): close it once its toggle is no longer shown.
  useEffect(() => {
    const sync = () => {
      if (toggle.current && getComputedStyle(toggle.current).display === "none") setOpenOn(null);
    };
    window.addEventListener("resize", sync);
    return () => window.removeEventListener("resize", sync);
  }, []);

  /** A section of the home page: an anchor there, a link back to it from anywhere else. */
  const section = (hash: string) => (home ? hash : `${ROUTES.home}${hash}`);

  const go = (e: MouseEvent<HTMLAnchorElement>) => {
    setOpenOn(null);
    if (home) goToHash(e);
  };

  // Links into the app carry the affiliate channel, read when they are used.
  const toApp = (e: MouseEvent<HTMLAnchorElement>) => {
    e.currentTarget.href = withChannel(SIGN_IN_URL);
  };

  const condensed = scrolled || open;

  return (
    <>
      {/* data-under: the ground under the bar (the plate's colour). data-tone: the type's colours,
          paper while the menu's paper sheet is open. */}
      <header
        ref={bar}
        className={s.header}
        data-condensed={condensed}
        data-open={open}
        data-under={under}
        data-tone={open ? "paper" : under}
      >
        <span ref={plate} className={s.plate} aria-hidden />
        <div className={s.bar}>
          <Link href={home ? "#top" : ROUTES.home} className={cx(ds.wordmark, s.brand)} onClick={go} aria-label="Meridian, home">
            <span className={cx(ds.mark, s.mark)} aria-hidden />
            Meridian
          </Link>

          <nav className={s.nav} aria-label="Sections">
            {NAV.map((item) => (
              <Link key={item.href} href={section(item.href)} className={s.link} onClick={go}>
                {item.label}
              </Link>
            ))}
          </nav>

          <div className={s.actions}>
            <a href={SIGN_IN_URL} className={cx(s.link, s.signin)} onClick={toApp}>
              Sign in
            </a>
            <Link
              href={section("#book")}
              className={cx(ds.btn, ds.primary, ds.size36, s.cta)}
              onClick={go}
              string="magnetic"
              string-strength="0.18"
              string-radius="72"
            >
              Book a call
            </Link>
            <button
              ref={toggle}
              type="button"
              className={s.toggle}
              aria-expanded={open}
              aria-controls="landing-menu"
              aria-label={open ? "Close menu" : "Open menu"}
              onClick={() => setOpenOn(open ? null : pathname)}
            >
              <span className={s.bars} aria-hidden>
                <span />
                <span />
              </span>
            </button>
          </div>
        </div>

        <div id="landing-menu" ref={sheet} className={s.sheet} role="dialog" aria-modal="true" aria-label="Menu" inert={!open}>
          <nav className={s.sheetNav} aria-label="Sections">
            {NAV.map((item, i) => (
              <Link key={item.href} href={section(item.href)} className={s.sheetLink} style={{ "--i": i } as CSSProperties} onClick={go}>
                {item.label}
              </Link>
            ))}
          </nav>
          <nav className={s.sheetPages} aria-label="Pages" style={{ "--i": NAV.length } as CSSProperties}>
            {PAGES.map((item) => (
              <Link key={item.href} href={item.href} className={s.sheetPage} aria-current={pathname === item.href ? "page" : undefined} onClick={() => setOpenOn(null)}>
                {item.label}
              </Link>
            ))}
          </nav>
          <div className={s.sheetFoot} style={{ "--i": NAV.length + 1 } as CSSProperties}>
            <Link href={section("#book")} className={cx(ds.btn, ds.primary, ds.size56, ds.btnFull)} onClick={go}>
              Book a call
            </Link>
            <a href={SIGN_IN_URL} className={cx(ds.btn, ds.secondary, ds.size56, ds.btnFull)} onClick={toApp}>
              Sign in
            </a>
          </div>
        </div>
      </header>
      {home && <PromptLinks />}
    </>
  );
}
