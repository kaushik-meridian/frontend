"use client";

import { useCallback, useEffect, useMemo, useState, type ReactNode, type RefObject } from "react";
import { LINES } from "../../../_brand/content";
import { Arrow } from "../../../_ds/components";
import ds from "../../../_ds/ds.module.css";
import type { Showcase } from "../../_lib/api";
import { cx } from "../../_lib/dom";
import { gsap, motion } from "../../_lib/motion";
import { useLanding } from "../../_lib/store";
import { useGsap, useReducedMotion } from "../../_lib/useGsap";
import s from "./Pair.module.css";

/*
 * The pair: one sentence and the product it became, set into a line of display type (after the
 * client's pins 22 and 24: real pieces among the words, never small, never empty).
 *
 *   Prompt       the kit's prompt bar, holding the sentence of a real showcase
 *   ScreenChip   that showcase's screen on a small white card, at the height of the line
 *   ProductCard  the hero's product card (screen, name, stage), hanging from the line
 *
 * Both halves always show the same showcase, and they change together every few seconds while
 * they can be seen. Before the feed arrives the prompt shows the hero's placeholder and the
 * product waits; nothing is ever an empty box.
 *
 * useArrival deals a statement in once, in reading order, on the kit's curves: each word rises
 * out of its mask, the prompt is dealt in and its sentence types itself, the send button presses,
 * and the product answers. Nothing is tied to the scroll. Under reduced motion everything is in
 * place at once and nothing changes.
 *
 * Every piece is aria-hidden: the words around it already say what it shows.
 */

/** Showcases the pair moves through. */
const PAIRS = 6;
/** Each pair rests for this many scene-lengths before the next (about three and a half seconds). */
const HOLD = 5;
/** Characters of a sentence that type one by one on arrival: a little more than a field shows. */
const TYPED = 64;

export type Pair = {
  items: Showcase[];
  /** The showcase on show: the one due if its screen has loaded, else the next that has. */
  on: number | undefined;
  ready: (slug: string) => void;
  /** Call once the statement has arrived; the pairs start changing only then. */
  arrived: () => void;
};

/** The showcases the pair shows and which one is on. `seen` is the element that must be on screen for it to change. */
export function usePair(seen: RefObject<Element | null>): Pair {
  const { feed } = useLanding();
  const reduced = useReducedMotion();
  const pool = feed.starred.length ? feed.starred : feed.showcases;
  const items = useMemo(() => pool.filter((x) => x.preview_image_url).slice(0, PAIRS), [pool]);
  const count = items.length;
  const [loaded, setLoaded] = useState<Record<string, true>>({});
  const [at, setAt] = useState(0);
  const [live, setLive] = useState(false);

  useEffect(() => {
    const el = seen.current;
    if (!live || reduced || count < 2 || !el) return;
    let visible = false;
    const watch = new IntersectionObserver(([e]) => (visible = e.isIntersecting));
    watch.observe(el);
    const timer = window.setInterval(
      () => {
        if (visible && !document.hidden) setAt((n) => (n + 1) % count);
      },
      motion().dur.scene * HOLD * 1000,
    );
    return () => {
      watch.disconnect();
      window.clearInterval(timer);
    };
  }, [seen, live, reduced, count]);

  const ready = useCallback((slug: string) => setLoaded((m) => (m[slug] ? m : { ...m, [slug]: true })), []);
  const arrived = useCallback(() => setLive(true), []);
  const on = items.map((_, k) => (at + k) % count).find((k) => loaded[items[k].slug]);
  return { items, on, ready, arrived };
}

/** One word in its mask, so it can rise into place. */
export function W({ children }: { children: ReactNode }) {
  return (
    <span className={s.w}>
      <span className={s.wi} data-w>
        {children}
      </span>
    </span>
  );
}

const sentenceOf = (x: Showcase) => (x.tagline || x.name).replace(/\s+/g, " ").trim();

/** One showcase's sentence. Its first characters are separate so they can type. */
function Said({ text, on }: { text: string; on: boolean }) {
  const chars = [...text];
  const tail = chars.slice(TYPED).join("");
  return (
    <span className={s.said} data-said data-on={on ? "" : undefined}>
      <span className={s.run}>
        {chars.slice(0, TYPED).map((c, i) => (
          <span key={i} data-ch>
            {c}
          </span>
        ))}
        {tail ? <span data-ch>{tail}</span> : null}
        <i className={s.caret} />
      </span>
    </span>
  );
}

export function Prompt({ pair, className }: { pair: Pair; className?: string }) {
  const { items, on } = pair;
  return (
    <span className={cx(s.prompt, className)} data-prompt aria-hidden>
      <span className={s.field}>
        <span className={cx(s.said, s.hint)} data-on={on === undefined ? "" : undefined}>
          <span className={s.run}>{LINES.prompt}</span>
        </span>
        {items.map((x, k) => (
          <Said key={x.slug} text={sentenceOf(x)} on={k === on} />
        ))}
      </span>
      <span className={s.send} data-send>
        <Arrow />
      </span>
    </span>
  );
}

/** Every showcase's screen, stacked; the one that is on shows, and they cross-fade. */
function Shots({ pair }: { pair: Pair }) {
  const { items, on, ready } = pair;
  return (
    <span className={s.shot}>
      {items.map((x, k) => (
        // The picture comes from the API at run time (through Next's optimiser); it is never copied into this app.
        // eslint-disable-next-line @next/next/no-img-element
        <img
          key={x.slug}
          // A picture already in the cache can finish before its load handler is attached.
          ref={(img) => {
            if (img?.complete && img.naturalWidth > 0) ready(x.slug);
          }}
          className={s.img}
          src={x.preview_image_url ?? undefined}
          alt=""
          loading="eager"
          decoding="async"
          draggable={false}
          data-on={k === on ? "" : undefined}
          onLoad={() => ready(x.slug)}
          onError={(e) => (e.currentTarget.hidden = true)}
        />
      ))}
    </span>
  );
}

/** A launched product at the height of the line: its screen on a small white card. */
export function ScreenChip({ pair, className }: { pair: Pair; className?: string }) {
  return (
    <span className={cx(s.chip, className)} data-product="chip" aria-hidden>
      <Shots pair={pair} />
    </span>
  );
}

/** A launched product as the hero's card: screen, name and stage. It hangs from the line it ends. */
export function ProductCard({ pair, className, cardClassName }: { pair: Pair; className?: string; cardClassName?: string }) {
  const { items, on } = pair;
  const stage = on === undefined ? "" : items[on].stage;
  return (
    <span className={cx(s.hang, className)} data-product="card" aria-hidden>
      <span className={cx(s.card, cardClassName)} data-ready={on === undefined ? undefined : ""}>
        <Shots pair={pair} />
        <span className={s.meta}>
          <span className={s.names}>
            {items.map((x, k) => (
              <span key={x.slug} className={s.name} data-on={k === on ? "" : undefined}>
                {x.name}
              </span>
            ))}
          </span>
          {stage ? <span className={cx(ds.tag, ds.tagStatus)}>{stage}</span> : null}
        </span>
      </span>
    </span>
  );
}

/**
 * Deals the statement inside `scope` in once, when it comes up the screen. The statement is the
 * element marked data-statement (or the scope itself); its words (W) and pieces arrive in the
 * order they are written.
 */
export function useArrival(scope: RefObject<Element | null>, arrived: () => void, start = "top 78%") {
  useGsap(scope, ({ m, reduced, root }) => {
    if (reduced) return;
    const statement = root.matches("[data-statement]") ? root : root.querySelector("[data-statement]");
    const parts = [...root.querySelectorAll<HTMLElement>("[data-w], [data-prompt], [data-product]")];
    if (!statement || !parts.length) return;
    const words = parts.filter((p) => p.hasAttribute("data-w"));
    const pieces = parts.filter((p) => !p.hasAttribute("data-w"));
    const chips = pieces.filter((p) => p.dataset.product === "chip");
    const send = root.querySelector<HTMLElement>("[data-send]");
    const arrow = send?.querySelector("svg");

    // Made when the timeline reaches them (the sentence comes from the feed), so they are
    // reverted by hand: the context only knows what it saw being made.
    const typing: gsap.core.Tween[] = [];
    const type = () => {
      const chars = root.querySelectorAll<HTMLElement>("[data-said][data-on] [data-ch]");
      if (!chars.length) return; // the feed is not in yet: the placeholder stands
      typing.push(
        gsap.set(chars, { display: "none" }),
        gsap.to(chars, { display: "inline", duration: 0, stagger: m.dur.scene / chars.length }),
      );
    };

    // Where everything waits. An empty prompt cannot send, and a screen has nothing to show yet.
    gsap.set(words, { yPercent: 125 });
    gsap.set(pieces, { y: m.rise, autoAlpha: 0 });
    send?.setAttribute("data-rest", "");
    chips.forEach((c) => c.setAttribute("data-asleep", ""));

    const tl = gsap.timeline({ scrollTrigger: { trigger: statement, start, once: true }, onComplete: arrived });
    const step = m.stagger * 0.75;
    const deal = { y: 0, autoAlpha: 1, duration: m.dur.slow, ease: m.ease.enter };
    let t = 0;
    let sent = 0;
    for (const p of parts) {
      if (p.hasAttribute("data-w")) {
        tl.to(p, { yPercent: 0, duration: m.dur.scene, ease: m.ease.enter }, t);
      } else if (p.hasAttribute("data-prompt")) {
        const typed = t + m.dur.base;
        sent = typed + m.dur.scene;
        tl.to(p, { ...deal }, t).call(
          () => {
            send?.removeAttribute("data-rest");
            type();
          },
          undefined,
          typed,
        );
        if (send && arrow) {
          // The press: the button sinks and its arrow steps forward, then both return.
          tl.to(send, { scale: 0.96, duration: m.dur.instant, ease: m.ease.standard }, sent)
            .to(arrow, { xPercent: 22, duration: m.dur.instant, ease: m.ease.standard }, sent)
            .to(send, { scale: 1, duration: m.dur.fast, ease: m.ease.standard }, sent + m.dur.instant)
            .to(arrow, { xPercent: 0, duration: m.dur.base, ease: m.ease.standard }, sent + m.dur.instant);
        }
      } else if (p.dataset.product === "card") {
        // The card is the answer: it comes once the sentence is sent.
        tl.to(p, { ...deal }, Math.max(t, sent + m.dur.instant));
      } else {
        // A chip keeps its place in the line, and its screen comes up once the sentence is sent.
        tl.to(p, { ...deal }, t).call(() => p.removeAttribute("data-asleep"), undefined, Math.max(t + m.dur.fast, sent + m.dur.instant));
      }
      t += step;
    }

    return () => {
      typing.forEach((x) => x.revert());
      send?.removeAttribute("data-rest");
      chips.forEach((c) => c.removeAttribute("data-asleep"));
    };
  });
}
