"use client";

import { useRef, useState, type KeyboardEvent, type PointerEvent } from "react";
import ds from "../../_ds/ds.module.css";
import { TESTIMONIALS, type Testimonial } from "../_config/testimonials";
import { cx } from "../_lib/dom";
import { gsap, SplitText } from "../_lib/motion";
import { useGsap } from "../_lib/useGsap";
import l from "../landing.module.css";
import s from "./Testimonials.module.css";

/*
 * Testimonials: a slider in the shape of shadcn-space's testimonial-02 (a title with previous and
 * next at its right, the quote across eight columns, the person beside it), built by hand on the
 * kit instead of installed: no shadcn init, no embla, no global CSS. It renders nothing while
 * _config/testimonials.ts is empty, which it is today; the lab shows it with marked samples.
 *
 * One quote at a time, no autoplay. Changing quote: the old one fades out on the exit curve, the
 * new one's lines rise out of their masks and the person's card slides in from the side it came
 * from. Buttons, arrow keys and a swipe move it; the change is announced politely. Reduced
 * motion: the new quote is simply there. All slides share one grid cell, so nothing jumps.
 *
 * Its mist meets paper on both sides without a seam (Warm, transitions.md 4.9 and 4.10). Two
 * StringTune values, one per element: --warm on the section (its top, 0 at the bottom of the
 * screen, 1 by mid-screen) and --cool on the ground layer (its bottom, the same way). The media
 * section above and the closing below mirror them; Testimonials.module.css says when each applies.
 */

const pad = (n: number) => String(n).padStart(2, "0");

const initials = (name: string) =>
  name
    .split(/\s+/)
    .filter((w) => /\p{L}/u.test(w))
    .slice(0, 2)
    .map((w) => w.match(/\p{L}/u)?.[0]?.toUpperCase() ?? "")
    .join("");

function Arrow({ back }: { back?: boolean }) {
  return (
    <svg viewBox="0 0 20 20" fill="none" aria-hidden>
      <path
        d={back ? "M16 10H4m5-5-5 5 5 5" : "M4 10h12m-5-5 5 5-5 5"}
        stroke="currentColor"
        strokeWidth="1.5"
        strokeLinecap="round"
        strokeLinejoin="round"
      />
    </svg>
  );
}

export function Testimonials({ items = TESTIMONIALS }: { items?: Testimonial[] }) {
  const root = useRef<HTMLElement>(null);
  const [index, setIndex] = useState(0);
  // Where the last change came from, so the animation knows what leaves and which way.
  const from = useRef<{ index: number; dir: 1 | -1 } | null>(null);
  const swipe = useRef<number | null>(null);

  useGsap(
    root,
    ({ m, reduced, root: el }) => {
      const prev = from.current;
      if (!prev || reduced) return;
      const slides = el.querySelectorAll<HTMLElement>("[data-slide]");
      const out = slides[prev.index];
      const next = slides[index];
      if (!out || !next || out === next) return;
      const dir = prev.dir;

      gsap.fromTo(out, { autoAlpha: 1 }, { autoAlpha: 0, duration: m.dur.base, ease: m.ease.exit });
      const outWho = out.querySelector("[data-who]");
      if (outWho) gsap.fromTo(outWho, { x: 0 }, { x: -dir * m.rise, duration: m.dur.base, ease: m.ease.exit });

      const quote = next.querySelector<HTMLElement>("[data-quote]");
      if (quote) {
        const split = SplitText.create(quote, { type: "lines", mask: "lines", aria: "none" });
        gsap.from(split.lines, { yPercent: 108, duration: m.dur.scene, ease: m.ease.enter, stagger: m.stagger, delay: m.dur.fast });
      }
      gsap.from(next.querySelectorAll("[data-rise]"), {
        autoAlpha: 0,
        y: m.rise / 2,
        duration: m.dur.slow,
        ease: m.ease.enter,
        stagger: m.stagger,
        delay: m.dur.fast,
      });
      const who = next.querySelector("[data-who]");
      if (who) gsap.from(who, { autoAlpha: 0, x: dir * m.rise, duration: m.dur.slow, ease: m.ease.enter, delay: m.dur.base });
    },
    [index],
  );

  if (!items.length) return null;
  const many = items.length > 1;

  const show = (next: number, dir: 1 | -1) => {
    const i = (next + items.length) % items.length;
    if (i === index) return;
    from.current = { index, dir };
    setIndex(i);
  };

  const onKey = (e: KeyboardEvent) => {
    if (e.key === "ArrowLeft") show(index - 1, -1);
    else if (e.key === "ArrowRight") show(index + 1, 1);
    else return;
    e.preventDefault();
  };

  const down = (e: PointerEvent) => {
    if (e.pointerType !== "mouse") swipe.current = e.clientX;
  };
  const up = (e: PointerEvent) => {
    if (swipe.current === null) return;
    const dx = e.clientX - swipe.current;
    swipe.current = null;
    if (Math.abs(dx) > 48) show(index + (dx < 0 ? 1 : -1), dx < 0 ? 1 : -1);
  };

  return (
    <section
      ref={root}
      id="testimonials"
      data-ground="mist"
      data-warm="enter leave"
      className={cx(l.section, s.section)}
      aria-roledescription="carousel"
      aria-labelledby="testimonials-title"
      string="progress"
      string-key="--warm"
      string-enter-el="top"
      string-enter-vp="bottom"
      string-exit-el="top"
      string-exit-vp="top"
      string-offset-exit="-50%"
    >
      <div
        className={s.ground}
        aria-hidden
        string="progress"
        string-key="--cool"
        string-enter-el="bottom"
        string-enter-vp="bottom"
        string-exit-el="bottom"
        string-exit-vp="top"
        string-offset-exit="-50%"
      />
      <div className={cx(l.wrap, s.inner)}>
        <div className={s.head}>
          <div className={s.titles}>
            <p className={l.kicker}>From founders</p>
            {/* DRAFT */}
            <h2 id="testimonials-title" className={cx(l.md, s.title)}>
              In their own words.
            </h2>
          </div>
          {many && (
            <div className={s.controls} onKeyDown={onKey}>
              <span className={s.count} aria-hidden>
                {pad(index + 1)}
                <span className={s.of}> / {pad(items.length)}</span>
              </span>
              <button type="button" className={cx(ds.btn, ds.secondary, ds.iconBtn, s.btn)} onClick={() => show(index - 1, -1)} aria-label="Previous quote">
                <Arrow back />
              </button>
              <button type="button" className={cx(ds.btn, ds.secondary, ds.iconBtn, s.btn)} onClick={() => show(index + 1, 1)} aria-label="Next quote">
                <Arrow />
              </button>
            </div>
          )}
        </div>

        <div className={s.stage} aria-live="polite" onPointerDown={down} onPointerUp={up} onPointerCancel={() => (swipe.current = null)}>
          {items.map((t, i) => {
            const active = i === index;
            return (
              <figure
                key={`${t.name}-${i}`}
                className={s.slide}
                data-slide
                data-active={active}
                role="group"
                aria-roledescription="slide"
                aria-label={`${i + 1} of ${items.length}`}
                aria-hidden={!active}
                inert={!active}
              >
                <div className={s.lead}>
                  {t.sample && (
                    <span className={cx(ds.tag, ds.tagExample, s.sample)} data-rise>
                      Sample, not a real quote
                    </span>
                  )}
                  <span className={s.mark} aria-hidden data-rise>
                    “
                  </span>
                </div>
                <blockquote className={s.quote}>
                  <p data-quote>{t.quote}</p>
                </blockquote>
                <figcaption className={s.who} data-who data-photo={Boolean(t.photo)}>
                  {t.photo ? (
                    // eslint-disable-next-line @next/next/no-img-element
                    <img className={s.photo} src={t.photo} alt="" width={480} height={600} loading="lazy" decoding="async" />
                  ) : (
                    <span className={s.monogram} aria-hidden>
                      {initials(t.name)}
                    </span>
                  )}
                  <span className={s.whoText}>
                    <span className={s.name}>{t.name}</span>
                    <span className={s.role}>{t.role}</span>
                  </span>
                </figcaption>
              </figure>
            );
          })}
        </div>
      </div>
    </section>
  );
}
