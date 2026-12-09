"use client";

import { useEffect, useRef, useState } from "react";
import { fetchMedia, type MediaEntry } from "../_lib/api";
import { cx } from "../_lib/dom";
import { gsap } from "../_lib/motion";
import { useGsap } from "../_lib/useGsap";
import l from "../landing.module.css";
import s from "./Media.module.css";

/*
 * In the media: the posts and launches the team publishes from the admin (GET /api/public/media),
 * carried over from the current landing with its words. As there, the section stays
 * hidden when nothing is published or the feed cannot be reached.
 *
 * Its paper covers the hardware sheet, which falls a little behind as it leaves (Settle,
 * transitions.md 4.8). When testimonials follow (mist), the paper warms toward mist as the section
 * leaves (Warm, 4.9): --warm, from StringTune, 0 when its bottom meets the bottom of the screen, 1 by
 * mid-screen. Media.module.css only uses it when a mist section is next, so today it stays paper.
 */

const day = (iso?: string) => {
  if (!iso) return "";
  const d = new Date(`${iso}T00:00:00Z`);
  return Number.isNaN(d.getTime()) ? "" : d.toLocaleDateString("en-GB", { day: "numeric", month: "long", year: "numeric", timeZone: "UTC" });
};

const sourceName = (x?: string) => {
  const t = (x ?? "").trim();
  if (/^linkedin$/i.test(t)) return "LinkedIn";
  return t ? t[0].toUpperCase() + t.slice(1) : "";
};

export function Media() {
  const root = useRef<HTMLElement>(null);
  const [items, setItems] = useState<MediaEntry[] | null>(null);

  useEffect(() => {
    const ctl = new AbortController();
    fetchMedia(ctl.signal)
      .then(setItems)
      .catch(() => !ctl.signal.aborted && setItems([]));
    return () => ctl.abort();
  }, []);

  useGsap(
    root,
    ({ m, reduced, root: el }) => {
      if (reduced) return;
      const cards = el.querySelectorAll("[data-card]");
      if (!cards.length) return;
      gsap.from(cards, {
        y: m.rise,
        autoAlpha: 0,
        duration: m.dur.slow,
        ease: m.ease.enter,
        stagger: m.stagger * 1.5,
        scrollTrigger: { trigger: el, start: "top 75%", once: true },
      });
    },
    [items?.length],
  );

  if (items && items.length === 0) return null;

  return (
    <section
      ref={root}
      id="media"
      data-ground="paper"
      data-warm="leave"
      className={cx(l.section, s.section)}
      aria-labelledby="media-title"
      aria-busy={items === null}
      string="progress"
      string-key="--warm"
      string-enter-el="bottom"
      string-enter-vp="bottom"
      string-exit-el="bottom"
      string-exit-vp="top"
      string-offset-exit="-50%"
    >
      <div className={l.wrap}>
        <header className={l.head}>
          <p className={l.kicker}>In the media</p>
          <h2 id="media-title" className={l.lg}>
            Builders are talking.
          </h2>
          <p className={l.lead}>Launches, partners, and the posts our builds keep showing up in.</p>
        </header>

        <ul className={s.grid}>
          {(items ?? [null, null, null]).map((m, i) =>
            m ? (
              <li key={m.id} className={s.cell} data-card>
                <a className={s.card} href={m.link || undefined} target="_blank" rel="noreferrer noopener">
                  <span className={s.meta}>
                    {m.icon_url && (
                      // eslint-disable-next-line @next/next/no-img-element
                      <img className={s.icon} src={m.icon_url} alt="" width={40} height={40} />
                    )}
                    <span className={s.source}>{sourceName(m.source)}</span>
                    {day(m.date) && <time dateTime={m.date}>{day(m.date)}</time>}
                  </span>
                  <span className={cx(l.sm, s.title)}>{m.title}</span>
                  {m.description && <span className={s.text}>{m.description}</span>}
                  <span className={s.go}>
                    Read the post
                    <svg width="16" height="16" viewBox="0 0 16 16" fill="none" aria-hidden>
                      <path d="M4 12l8-8M6 4h6v6" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round" />
                    </svg>
                    <span className={l.srOnly}> (opens in a new tab)</span>
                  </span>
                </a>
              </li>
            ) : (
              <li key={i} className={cx(s.cell, s.skeleton)} aria-hidden />
            ),
          )}
        </ul>
      </div>
    </section>
  );
}
