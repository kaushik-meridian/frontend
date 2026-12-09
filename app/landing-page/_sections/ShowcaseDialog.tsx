"use client";

import { useEffect, useRef, useState } from "react";
import ds from "../../_ds/ds.module.css";
import { showcasePageUrl, type Showcase } from "../_lib/api";
import { cx } from "../_lib/dom";
import { Flip, gsap, motion, prefersReducedMotion } from "../_lib/motion";
import { useLanding } from "../_lib/store";
import l from "../landing.module.css";
import { tidyLine } from "./Showcase";
import s from "./ShowcaseDialog.module.css";

/*
 * A showcase, opened: its picture and everything the feed says about it. Same content and
 * actions as the current page's dialog (ProShowcases.jsx). The API returns one picture per
 * showcase, so that is what is shown; the live app and the showcase's own page are one click
 * away.
 *
 * The tile grows into the detail view (GSAP Flip): the picture is fitted onto the clicked tile
 * and travels to its place, while the panel's clip opens from the tile's rectangle to the whole
 * card, so the tile itself seems to become the card. Closing runs it back into the tile.
 * Tiles and list thumbnails show a centred 4:5 crop; here the whole picture is shown (square), and
 * the crop inside it is what lands on the tile, so nothing stretches and the tile's view widens
 * into the full picture as the card opens.
 *
 * A native <dialog> keeps focus inside, closes on Escape and makes the page behind it inert.
 * Opened from a link (?showcase=<slug>) there is no tile, so the card simply rises in.
 * Under reduced motion it appears and disappears at once.
 */

function Stat({ label, value, lead }: { label: string; value: string | number; lead?: boolean }) {
  return (
    <div className={s.stat}>
      <dt className={s.statLabel}>{label}</dt>
      <dd className={cx(s.statValue, lead && s.statLead)}>{value}</dd>
    </div>
  );
}

function Arrow() {
  return (
    <svg width="20" height="20" viewBox="0 0 20 20" fill="none" aria-hidden>
      <path d="M4 10h11.5M11 5.5l4.5 4.5-4.5 4.5" stroke="currentColor" strokeWidth="1.6" strokeLinecap="round" strokeLinejoin="round" />
    </svg>
  );
}

function Out() {
  return (
    <svg width="18" height="18" viewBox="0 0 20 20" fill="none" aria-hidden>
      <path d="M6 14L14 6M7.5 6H14v6.5" stroke="currentColor" strokeWidth="1.6" strokeLinecap="round" strokeLinejoin="round" />
    </svg>
  );
}

/** True when the browser already holds the picture (the strip loaded it), so it can show at once, without a fade. */
function cached(src?: string | null) {
  if (!src || typeof Image === "undefined") return false;
  const probe = new Image();
  probe.src = src;
  return probe.complete && probe.naturalWidth > 0;
}

/** The clicked tile's rectangle as a clip on the panel (insets may be negative: the tile can sit outside the card). */
function clipFrom(src: DOMRect, box: DOMRect, radius: number) {
  const t = src.top - box.top;
  const r = box.right - src.right;
  const b = box.bottom - src.bottom;
  const lft = src.left - box.left;
  return `inset(${t}px ${r}px ${b}px ${lft}px round ${radius}px)`;
}

export function ShowcaseDialog() {
  const { open, openFrom, openShowcase, seedPrompt } = useLanding();
  const dialog = useRef<HTMLDialogElement>(null);
  const panel = useRef<HTMLDivElement>(null);
  const shade = useRef<HTMLDivElement>(null);
  const scrim = useRef<HTMLDivElement>(null);
  const picture = useRef<HTMLDivElement>(null);
  const crop = useRef<HTMLSpanElement>(null);
  // Keep showing the last item while the dialog closes.
  const [item, setItem] = useState<Showcase | null>(null);
  const [loaded, setLoaded] = useState(false);
  const from = useRef<HTMLElement | null>(null);
  const closing = useRef(false);

  if (open && open !== item) {
    setItem(open);
    // The tile's picture is already in memory: the card opens with it, never with a blank that fades in.
    setLoaded(cached(open.preview_image_url));
  }

  useEffect(() => {
    const d = dialog.current;
    if (!d) return;
    if (open && !d.open) {
      from.current = openFrom;
      closing.current = false;
      d.showModal();
      const p = panel.current;
      const pic = picture.current;
      const box = crop.current;
      const sh = shade.current;
      const sc = scrim.current;
      if (!p || !pic || !box || !sh || !sc) return;
      p.scrollTop = 0;
      if (prefersReducedMotion()) return;
      const m = motion();
      const rows = p.querySelectorAll("[data-row]");
      const src = from.current?.isConnected ? from.current.getBoundingClientRect() : null;
      const tl = gsap.timeline({ defaults: { ease: m.ease.enter } });
      tl.fromTo(sc, { autoAlpha: 0 }, { autoAlpha: 1, duration: m.dur.slow, ease: m.ease.standard }, 0);
      if (src && src.width > 0 && from.current) {
        const radius = parseFloat(getComputedStyle(p).getPropertyValue("--tile-radius")) || 0;
        const end = parseFloat(getComputedStyle(p).borderTopLeftRadius) || 0;
        // The picture's 4:5 crop (what the tile shows) starts exactly on the tile, then the whole
        // picture travels to its place while the clip opens around it.
        Flip.fit(pic, from.current, { scale: true, fitChild: box });
        tl.to(pic, { x: 0, y: 0, scaleX: 1, scaleY: 1, duration: m.dur.scene }, 0);
        tl.fromTo(
          p,
          { clipPath: clipFrom(src, p.getBoundingClientRect(), radius) },
          { clipPath: `inset(0px 0px 0px 0px round ${end}px)`, duration: m.dur.scene, clearProps: "clipPath" },
          0,
        );
        tl.fromTo(sh, { autoAlpha: 0 }, { autoAlpha: 1, duration: m.dur.slow, ease: m.ease.standard }, m.dur.scene * 0.55);
        tl.fromTo(rows, { autoAlpha: 0, y: m.rise / 2 }, { autoAlpha: 1, y: 0, duration: m.dur.slow, stagger: m.stagger }, m.dur.scene * 0.3);
      } else {
        tl.fromTo([p, sh], { autoAlpha: 0, y: m.rise }, { autoAlpha: 1, y: 0, duration: m.dur.slow }, 0);
        tl.fromTo(rows, { autoAlpha: 0, y: m.rise / 2 }, { autoAlpha: 1, y: 0, duration: m.dur.slow, stagger: m.stagger }, m.dur.fast);
      }
    } else if (!open && d.open) {
      d.close();
    }
  }, [open, openFrom]);

  const close = () => {
    const d = dialog.current;
    const p = panel.current;
    const pic = picture.current;
    const box = crop.current;
    const sh = shade.current;
    const sc = scrim.current;
    if (closing.current) return;
    if (!d || !p || !pic || !box || !sh || !sc || prefersReducedMotion()) {
      openShowcase(null);
      return;
    }
    closing.current = true;
    const m = motion();
    const src = from.current?.isConnected ? from.current : null;
    const rect = src?.getBoundingClientRect();
    const rows = p.querySelectorAll("[data-row]");
    // Leaving is a little faster than arriving (DESIGN.md, Motion).
    const tl = gsap.timeline({
      defaults: { ease: m.ease.exit },
      onComplete: () => {
        gsap.set([p, pic, sh, sc, rows], { clearProps: "all" });
        openShowcase(null);
      },
    });
    tl.to(sc, { autoAlpha: 0, duration: m.dur.slow, ease: m.ease.standard }, 0);
    tl.to(rows, { autoAlpha: 0, duration: m.dur.fast, ease: m.ease.standard }, 0);
    tl.to(sh, { autoAlpha: 0, duration: m.dur.fast, ease: m.ease.standard }, 0);
    // Back into the tile, unless the card was scrolled (on a phone) or the tile is gone.
    if (src && rect && rect.width > 0 && p.scrollTop < 4) {
      const radius = parseFloat(getComputedStyle(p).getPropertyValue("--tile-radius")) || 0;
      const end = parseFloat(getComputedStyle(p).borderTopLeftRadius) || 0;
      const card = p.getBoundingClientRect();
      tl.add(Flip.fit(pic, src, { scale: true, fitChild: box, duration: m.dur.slow, ease: m.ease.enter }) as gsap.core.Tween, 0);
      tl.fromTo(
        p,
        { clipPath: `inset(0px 0px 0px 0px round ${end}px)` },
        { clipPath: clipFrom(rect, card, radius), duration: m.dur.slow, ease: m.ease.enter },
        0,
      );
    } else {
      tl.to(p, { autoAlpha: 0, y: m.rise / 2, duration: m.dur.base }, 0);
    }
  };

  const metrics = item?.metrics ?? {};
  const live = item?.preview_url || item?.live_url;

  return (
    <dialog
      ref={dialog}
      className={s.dialog}
      aria-labelledby="showcase-title"
      onCancel={(e) => {
        e.preventDefault();
        close();
      }}
      onClose={() => {
        from.current?.closest("button")?.focus?.({ preventScroll: true });
      }}
    >
      <div ref={scrim} className={s.scrim} onClick={close} />
      {item && (
        <div className={s.frame}>
          <div ref={shade} className={s.shade} />
          <div ref={panel} className={s.panel}>
            <button type="button" className={s.close} onClick={close} aria-label="Close">
              <svg width="18" height="18" viewBox="0 0 18 18" fill="none" aria-hidden>
                <path d="M4 4l10 10M14 4L4 14" stroke="currentColor" strokeWidth="1.6" strokeLinecap="round" />
              </svg>
            </button>

            <div className={s.media}>
              <div ref={picture} className={s.picture} data-flip-id={`showcase-${item.slug}`}>
                {/* The part of the picture a tile shows (a centred 4:5 crop), so it can start exactly on the tile. */}
                <span ref={crop} className={s.crop} aria-hidden />
                {item.preview_image_url ? (
                  // The picture comes from the API at run time; it is never copied into this app.
                  // eslint-disable-next-line @next/next/no-img-element
                  <img
                    key={item.slug}
                    src={item.preview_image_url}
                    alt={`${item.name}: a screen from the product`}
                    className={s.img}
                    data-loaded={loaded}
                    ref={(img) => {
                      if (img?.complete && img.naturalWidth > 0) setLoaded(true);
                    }}
                    onLoad={() => setLoaded(true)}
                  />
                ) : (
                  <span className={cx(l.sm, s.noPicture)}>{item.name}</span>
                )}
              </div>
            </div>

            <div className={s.body}>
              <div className={s.titleRow} data-row>
                <span className={cx(ds.tag, ds.tagStatus)}>{item.stage}</span>
                {item.users_label && <span className={s.users}>{item.users_label}</span>}
              </div>

              <h2 id="showcase-title" className={cx(l.md, s.title)} data-row>
                {item.name}
              </h2>

              <p className={s.tagline} data-row>
                {tidyLine(item.tagline)}
              </p>

              <dl className={s.stats} data-row>
                <Stat label="Ideas validated" value={`${metrics.signals_validated ?? 0} / ${metrics.signals_total ?? 0}`} lead />
                <Stat label="Features built" value={`${metrics.features_built ?? 0} / ${metrics.features_total ?? 0}`} />
                <Stat label="Real users" value={metrics.real_users ?? 0} />
                <Stat label="Market size" value={metrics.market_size_label || "—"} />
              </dl>

              {item.problem_statement && (
                <div className={s.problem} data-row>
                  {/* DRAFT: the label is new; the statement is the feed's own. */}
                  <h3 className={s.colTitle}>The problem</h3>
                  <p>{item.problem_statement}</p>
                </div>
              )}

              <div className={s.cols} data-row>
                <div>
                  <h3 className={s.colTitle}>Ideas validated</h3>
                  <ul className={s.list}>
                    {item.ideas?.length ? item.ideas.map((x, i) => <li key={i}>{x}</li>) : <li className={s.none}>Validation in progress.</li>}
                  </ul>
                </div>
                <div>
                  <h3 className={s.colTitle}>Features developed</h3>
                  <ul className={s.list}>
                    {item.features?.length ? item.features.map((x, i) => <li key={i}>{x}</li>) : <li className={s.none}>Nothing built yet.</li>}
                  </ul>
                </div>
              </div>
            </div>

            {/* Under the picture on a desktop, after the details on a phone; last in reading order either way. */}
            <div className={s.actions} data-row>
              <button
                type="button"
                className={cx(ds.btn, ds.primary)}
                onClick={() => {
                  seedPrompt(item.tagline || item.name);
                  openShowcase(null);
                  window.scrollTo({ top: 0, behavior: prefersReducedMotion() ? "auto" : "smooth" });
                }}
              >
                Fork &amp; start this project
                <Arrow />
              </button>
              {live && (
                <a className={cx(ds.btn, ds.secondary)} href={live} target="_blank" rel="noreferrer noopener">
                  Open the live app
                  <Out />
                  <span className={l.srOnly}> (opens in a new tab)</span>
                </a>
              )}
              <a className={cx(ds.btn, ds.quiet)} href={showcasePageUrl(item)} target="_blank" rel="noreferrer noopener">
                Showcase page
                <Out />
                <span className={l.srOnly}> (opens in a new tab)</span>
              </a>
            </div>
          </div>
        </div>
      )}
    </dialog>
  );
}
