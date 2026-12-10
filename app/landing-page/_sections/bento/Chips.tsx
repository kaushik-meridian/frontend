"use client";

import { useEffect, useRef, useState } from "react";
import { Arrow } from "../../../_ds/components";
import { cx } from "../../_lib/dom";
import { motion } from "../../_lib/motion";
import { useLanding } from "../../_lib/store";
import { useReducedMotion } from "../../_lib/useGsap";
import s from "./Chips.module.css";

/*
 * Small pieces of the product set into a line of display type, at the height of the
 * capitals (after the client's pins 22, 23 and 24). Each one is a real piece of the
 * product's interface, drawn small, never a decorative icon. They are hidden from
 * screen readers: the words around them already say what they show.
 */

/** The prompt: a white pill with a caret and the indigo send circle. */
export function PromptChip() {
  return (
    <span className={cx(s.chip, s.prompt)} data-chip aria-hidden>
      <i className={s.caret} />
      <span className={s.send}>
        <Arrow />
      </span>
    </span>
  );
}

/**
 * A launched product: the real showcase screens from the public feed, one at a time,
 * crossfading while the line is on screen. The screens load eagerly, and the chip shows
 * whichever screen is ready, so it is never empty once one has loaded. Before the feed
 * arrives it is a quiet slab, so the line never reflows.
 */
export function ProductChip() {
  const { feed } = useLanding();
  const reduced = useReducedMotion();
  const pool = feed.starred.length ? feed.starred : feed.showcases;
  const items = pool.filter((x) => x.preview_image_url).slice(0, 6);
  const [at, setAt] = useState(0);
  const [loaded, setLoaded] = useState<Record<string, true>>({});
  const ref = useRef<HTMLSpanElement>(null);
  const count = items.length;

  useEffect(() => {
    const el = ref.current;
    if (reduced || count < 2 || !el) return;
    let visible = false;
    const seen = new IntersectionObserver(([e]) => (visible = e.isIntersecting));
    seen.observe(el);
    // Each screen holds for a few scene-lengths, then crossfades: a rest between moves.
    const step = motion().dur.scene * 4.5 * 1000;
    const timer = window.setInterval(() => {
      if (visible && !document.hidden) setAt((n) => (n + 1) % count);
    }, step);
    return () => {
      seen.disconnect();
      window.clearInterval(timer);
    };
  }, [reduced, count]);

  const ready = (slug: string) => setLoaded((m) => (m[slug] ? m : { ...m, [slug]: true }));
  // The screen due now if it has loaded, else the next one that has.
  const due = at % Math.max(1, count);
  const on = items.map((_, k) => (due + k) % count).find((k) => loaded[items[k].slug]);

  return (
    <span ref={ref} className={cx(s.chip, s.product)} data-chip aria-hidden>
      {items.map((x, k) => (
        // eslint-disable-next-line @next/next/no-img-element
        <img
          key={x.slug}
          // A screen already in the cache can finish before its load handler is attached.
          ref={(img) => {
            if (img?.complete && img.naturalWidth > 0) ready(x.slug);
          }}
          className={s.shot}
          src={x.preview_image_url ?? undefined}
          alt=""
          loading="eager"
          decoding="async"
          data-on={k === on ? "" : undefined}
          onLoad={() => ready(x.slug)}
          onError={(e) => (e.currentTarget.style.display = "none")}
        />
      ))}
    </span>
  );
}

/** The three verdicts, in their marks, on a white chip: a product piece, small. */
export function VerdictChip() {
  return (
    <span className={cx(s.chip, s.verdicts)} data-chip aria-hidden>
      <span className={s.vMarks}>
        <mark className={s.vBuild}>build</mark>
        <span className={s.vDefer}>defer</span>
        <span className={s.vKill}>kill</span>
      </span>
    </span>
  );
}

const WEEKS = [24, 30, 37, 45, 54, 64, 76, 100];

/** The date's week bars, rising to the one indigo week (the kit's date readout, small). */
export function DateChip() {
  return (
    <span className={cx(s.chip, s.date)} data-chip aria-hidden>
      {WEEKS.map((h, i) => (
        <i key={h} className={i === WEEKS.length - 1 ? s.weekNow : undefined} style={{ height: `${h}%` }} />
      ))}
    </span>
  );
}
