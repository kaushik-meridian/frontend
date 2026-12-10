"use client";

import { useEffect, useRef, useState, type CSSProperties, type KeyboardEvent, type PointerEvent } from "react";
import { useReducedMotion } from "motion/react";
import ds from "../../_ds/ds.module.css";
import { landingTestimonials, USE_MEDIA_POSTS, type Testimonial } from "../_config/testimonials";
import { fetchMedia, type MediaEntry } from "../_lib/api";
import { cx } from "../_lib/dom";
import l from "../landing.module.css";
import s from "./Testimonials.module.css";

/*
 * Testimonials: a connected carousel, after the 21st.dev "connected carousel"
 * (design/components/Connected-carousal), rebuilt here with the kit's tokens: CSS modules, no
 * Tailwind, no framer, no next/image. On the landing it shows _config/testimonials.ts's mix: real
 * quotes, then (for now) the media feed's real posts, then labelled placeholders; it waits for the
 * feed before showing, so cards never swap under the reader. A post is set as a post (its title,
 * description and a link), never as a quote. It renders nothing with nothing to show.
 *
 * One wide white card holds the quote; its neighbours stand beside it as narrow portrait cards,
 * joined to it by waisted white bridges, so the row reads as one connected strip. Choosing a
 * neighbour, a tab, an arrow key or a swipe slides the strip: the cards grow and shrink into
 * their new places (CSS transitions on the slow token and the enter curve), the wide card's words
 * slide in from the side they came from, and the portraits fade in and out.
 *
 * Each card is keyed by its place in an endless row (page + offset), not by person, so a card
 * that moves keeps its DOM node and simply transitions. Where it sits is the stylesheet's job:
 * the card carries data-off (-4 to 4) and the CSS gives each offset a size and a position, per
 * breakpoint. Desktop shows two neighbours a side, tablet and phone one. Fewer people than that
 * and the peeks hide, so nobody stands beside themselves.
 *
 * Autoplay: the active tab fills over AUTOPLAY; when the fill's animation ends, the next quote
 * comes. Being CSS, it pauses for free: under the pointer, while a key has focus inside, while
 * off screen, after the pause button, and never starts under reduced motion (where nothing
 * travels and the new quote is simply there). While it plays, changes are not announced.
 */

/** How long one quote stays before the next, while autoplay runs. */
const AUTOPLAY = "6s";

/** Offsets rendered around the active card: two a side are seen, the rest wait off stage. */
const OFFSETS = [-4, -3, -2, -1, 0, 1, 2, 3, 4] as const;

const mod = (n: number, m: number) => ((n % m) + m) % m;

const initials = (name: string) =>
  name
    .split(/\s+/)
    .filter((w) => /\p{L}/u.test(w))
    .slice(0, 2)
    .map((w) => w.match(/\p{L}/u)?.[0]?.toUpperCase() ?? "")
    .join("");

/** The person's photo, or until there is one, their initials on one of three light grounds. */
function Portrait({ t, tone, small }: { t: Testimonial; tone: number; small?: boolean }) {
  return (
    <span className={s.portrait} data-tone={tone} data-small={small || undefined}>
      {t.photo ? (
        // eslint-disable-next-line @next/next/no-img-element
        <img src={t.photo} alt="" width={480} height={600} loading="lazy" decoding="async" draggable={false} />
      ) : (
        <span className={s.monogram} aria-hidden>
          {initials(t.name)}
        </span>
      )}
    </span>
  );
}

/** The waisted white join between two cards. */
function Bridge({ small }: { small?: boolean }) {
  return (
    <svg className={s.bridge} data-small={small || undefined} viewBox="0 0 20 37.3338" preserveAspectRatio="none" aria-hidden>
      <path d="M0 0C0 0 1.2422 13.5759 10 13.5759C18.7578 13.5759 20 0 20 0V37.3338C20 37.3338 18.7578 23.7578 10 23.7578C1.2422 23.7578 0 37.3338 0 37.3338V0Z" />
    </svg>
  );
}

function PlayPause({ paused }: { paused: boolean }) {
  return (
    <svg viewBox="0 0 20 20" aria-hidden>
      {paused ? <path d="M7 5.5v9l7.5-4.5z" fill="currentColor" /> : <path d="M7 5v10M13 5v10" stroke="currentColor" strokeWidth="2" strokeLinecap="round" />}
    </svg>
  );
}

export function Testimonials({ items: given }: { items?: Testimonial[] }) {
  // The landing's own mix waits for the media feed (when it uses it); the lab passes its items.
  const [media, setMedia] = useState<MediaEntry[] | null>(given || !USE_MEDIA_POSTS ? [] : null);
  const items = given ?? (media ? landingTestimonials(media) : []);
  const total = items.length;
  const [page, setPage] = useState(0);
  const [paused, setPaused] = useState(false);
  const [inView, setInView] = useState(false);
  const reduced = useReducedMotion();
  const carousel = useRef<HTMLDivElement>(null);
  const tabs = useRef<(HTMLButtonElement | null)[]>([]);
  const swipe = useRef<number | null>(null);

  useEffect(() => {
    if (given || !USE_MEDIA_POSTS) return;
    const ctl = new AbortController();
    fetchMedia(ctl.signal)
      .then(setMedia)
      .catch(() => !ctl.signal.aborted && setMedia([]));
    return () => ctl.abort();
  }, [given]);

  // Autoplay only runs on screen.
  useEffect(() => {
    const el = carousel.current;
    if (!el) return;
    const io = new IntersectionObserver(([e]) => setInView(e.isIntersecting), { threshold: 0.35 });
    io.observe(el);
    return () => io.disconnect();
  }, [total]);

  if (!total) return null;
  const many = total > 1;
  // The header follows what leads: posts (no real quote yet) do not promise founders' words.
  const quotes = items[0].kind !== "post";
  const active = mod(page, total);
  // Peeks a side that this many people can fill without anyone appearing twice.
  const reach = Math.min(2, Math.floor((total - 1) / 2));
  const auto = many && !paused && !reduced;

  const go = (by: number) => {
    if (by) setPage((p) => p + by);
  };

  // The shortest way round to a person: a tab never spins the strip the long way.
  const goTo = (i: number) => {
    let d = i - active;
    if (d > total / 2) d -= total;
    else if (d < -total / 2) d += total;
    go(d);
  };

  const onTabKey = (e: KeyboardEvent) => {
    const next =
      e.key === "ArrowRight" ? active + 1 : e.key === "ArrowLeft" ? active - 1 : e.key === "Home" ? 0 : e.key === "End" ? total - 1 : null;
    if (next === null) return;
    e.preventDefault();
    const i = mod(next, total);
    goTo(i);
    tabs.current[i]?.focus();
  };

  const down = (e: PointerEvent) => {
    if (e.pointerType !== "mouse") swipe.current = e.clientX;
  };
  const up = (e: PointerEvent) => {
    if (swipe.current === null) return;
    const dx = e.clientX - swipe.current;
    swipe.current = null;
    if (Math.abs(dx) > 48) go(dx < 0 ? 1 : -1);
  };

  return (
    <section
      id="testimonials"
      data-ground="mist"
      data-warm="enter leave"
      className={cx(l.section, s.section)}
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
      <div className={cx(l.wrap, s.head)}>
        
        {/* DRAFT */}
        <h2 id="testimonials-title" className={cx(l.md, s.title)}>
          {quotes ? "In their own words." : "Where builders met Meridian."}
        </h2>
      </div>

      <div
        ref={carousel}
        className={s.carousel}
        role="region"
        aria-roledescription="carousel"
        aria-label="Founders’ quotes"
        data-run={auto && inView}
        style={{ "--autoplay": AUTOPLAY } as CSSProperties}
      >
        <div
          id="testimonials-stage"
          className={s.stage}
          data-reach={reach}
          aria-live={auto ? "off" : "polite"}
          onPointerDown={down}
          onPointerUp={up}
          onPointerCancel={() => (swipe.current = null)}
        >
          {OFFSETS.map((offset) => {
            const v = page + offset;
            const i = mod(v, total);
            const t = items[i];
            const isActive = offset === 0;
            const side = Math.sign(offset);
            const shown = Math.abs(offset) <= reach;
            return (
              <div
                key={v}
                className={s.card}
                data-off={offset}
                data-side={side}
                data-shown={shown}
                style={{ "--side": side } as CSSProperties}
                onClick={isActive || !shown ? undefined : () => go(offset)}
                role={isActive ? "group" : undefined}
                aria-roledescription={isActive ? "slide" : undefined}
                aria-label={isActive ? `${i + 1} of ${total}: ${t.name}` : undefined}
                aria-hidden={!isActive}
              >
                {shown && Math.abs(offset) <= 2 && side !== 0 && <Bridge key={offset} small={Math.abs(offset) === 2} />}
                <div className={s.clip}>
                  <div className={s.thumb}>
                    <Portrait t={t} tone={i % 3} small />
                  </div>
                  <figure className={s.content} inert={!isActive}>
                    <div className={s.text}>
                      {t.sample && <span className={cx(ds.tag, ds.tagExample, s.sample)}>Sample, not a real quote</span>}
                      {t.headline && <p className={s.headline}>{t.headline}</p>}
                      {t.kind === "post" ? (
                        <div className={s.quote}>
                          {t.quote && <p>{t.quote}</p>}
                          {t.link && (
                            <a className={s.go} href={t.link} target="_blank" rel="noreferrer noopener">
                              Read the post
                              <svg viewBox="0 0 16 16" fill="none" aria-hidden>
                                <path d="M4 12l8-8M6 4h6v6" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round" />
                              </svg>
                              <span className={l.srOnly}> (opens in a new tab)</span>
                            </a>
                          )}
                        </div>
                      ) : (
                        <blockquote className={s.quote}>
                          <p>
                            <span className={s.mark} aria-hidden>
                              “
                            </span>
                            {t.quote}
                          </p>
                        </blockquote>
                      )}
                      <figcaption className={s.who}>
                        <span className={s.name}>{t.name}</span>
                        {t.role && (
                          <>
                            <svg className={s.joint} viewBox="0 -2 14 12" preserveAspectRatio="none" aria-hidden>
                              <path d="M0 -2 V0 C0 0 5.09091 0.49688 5.09091 4 C5.09091 7.50312 0 8 0 8 V10 H14 V8 C14 8 8.90909 7.50312 8.90909 4 C8.90909 0.49688 14 0 14 0 V-2 Z" />
                            </svg>
                            <span className={s.role}>{t.role}</span>
                          </>
                        )}
                      </figcaption>
                    </div>
                    <Portrait t={t} tone={i % 3} />
                  </figure>
                </div>
              </div>
            );
          })}
        </div>

        {many && (
          <div className={s.controls}>
            <div className={s.tabs} role="tablist" aria-label="Choose a quote" onKeyDown={onTabKey}>
              {items.map((t, idx) => {
                const selected = idx === active;
                return (
                  <button
                    key={`${t.name}-${idx}`}
                    ref={(el) => {
                      tabs.current[idx] = el;
                    }}
                    type="button"
                    role="tab"
                    className={s.tab}
                    aria-selected={selected}
                    aria-controls="testimonials-stage"
                    aria-label={`${t.kind === "post" ? "Post" : "Quote"} ${idx + 1}: ${t.kind === "post" ? t.headline : t.name}`}
                    tabIndex={selected ? 0 : -1}
                    onClick={() => goTo(idx)}
                  >
                    {selected && (
                      <span
                        key={page}
                        className={s.fill}
                        onAnimationEnd={(e) => {
                          if (e.target === e.currentTarget) go(1);
                        }}
                      />
                    )}
                  </button>
                );
              })}
            </div>
            {!reduced && (
              <button
                type="button"
                className={s.pause}
                onClick={() => setPaused((p) => !p)}
                aria-label={paused ? "Play the quotes" : "Pause the quotes"}
                aria-pressed={paused}
              >
                <PlayPause paused={paused} />
              </button>
            )}
          </div>
        )}
      </div>
    </section>
  );
}
