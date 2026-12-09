"use client";

import { useRef, type ReactNode } from "react";
import ds from "../../../_ds/ds.module.css";
import { gsap, settleScrollTriggers, splitText, type ScrollTrigger } from "../../_lib/motion";
import { useGsap } from "../../_lib/useGsap";

/*
 * The bento's choreography, kept apart from its markup so the section itself stays a
 * server component (it draws the kit's icons, which are server-only). Every piece is
 * found by a data attribute. Under reduced motion nothing moves and the markup already
 * shows the end state.
 *
 *   [data-head]    the headline: lines rise out of masks
 *   [data-tile]    each tile rises 28px and fades in as it arrives; its piece settles a beat later
 *   [data-date]    the date card's week bars rise, the indigo week last
 *   [data-dots]    the people asked: the ones who asked first turn indigo, a few at a time
 *   [data-meters]  context confidence fills; Start unlocks once all three pass the line
 *   [data-chain]   stages 5 to 7 light in turn, the links fill, the live URL comes up
 */
export function BentoMotion({ className, children }: { className?: string; children: ReactNode }) {
  const root = useRef<HTMLDivElement>(null);

  useGsap(root, ({ m, reduced, root: el }) => {
    if (reduced) return;
    const undo: Array<() => void> = [];

    const head = el.querySelector<HTMLElement>("[data-head]");
    if (head) {
      const split = splitText(head, { type: "lines", mask: "lines", aria: "none" });
      gsap.from(split.lines, {
        yPercent: 108,
        duration: m.dur.scene,
        ease: m.ease.enter,
        stagger: m.stagger * 1.5,
        scrollTrigger: { trigger: head, start: "top 85%", once: true },
      });
    }
    const lead = el.querySelector("[data-lead]");
    if (lead)
      gsap.from(lead, {
        y: m.rise,
        autoAlpha: 0,
        duration: m.dur.slow,
        ease: m.ease.enter,
        delay: m.dur.fast,
        scrollTrigger: { trigger: lead, start: "top 88%", once: true },
      });

    const tiles: ScrollTrigger[] = [];
    el.querySelectorAll<HTMLElement>("[data-tile]").forEach((tile) => {
      const tl = gsap.timeline({ scrollTrigger: { trigger: tile, start: "top 88%", once: true } });
      tl.from(tile, { y: m.rise * 2, autoAlpha: 0, duration: m.dur.scene, ease: m.ease.enter });
      const piece = tile.querySelector("[data-piece]");
      if (piece) tl.from(piece, { y: m.rise, duration: m.dur.scene, ease: m.ease.enter }, m.dur.fast);
      if (tl.scrollTrigger) tiles.push(tl.scrollTrigger);
    });
    // The tiles' timelines wait a tick for their first refresh; the week bars' tween below
    // refreshes at once and would refresh all six inside its own. On a reload scrolled past
    // the bento that threw "curTrigger is undefined" in Firefox. Settle them one by one first.
    settleScrollTriggers(tiles);

    // The date: the grey weeks, then the indigo one (DESIGN.md, date-readout).
    const date = el.querySelector<HTMLElement>("[data-date]");
    const bars = date ? Array.from(date.querySelectorAll<HTMLElement>(`.${ds.weeks} i`)) : [];
    if (date && bars.length)
      gsap.from(bars, {
        scaleY: 0,
        transformOrigin: "50% 100%",
        duration: m.dur.slow,
        ease: m.ease.enter,
        stagger: m.stagger * 0.5,
        scrollTrigger: { trigger: date, start: "top 75%", once: true },
      });

    // The people asked: a few at a time, in no set order, the ones who asked first turn indigo.
    const dots = el.querySelector<HTMLElement>("[data-dots]");
    if (dots) {
      const on = Array.from(dots.querySelectorAll<HTMLElement>("[data-on]"));
      const off = getComputedStyle(dots).getPropertyValue("--dot-off").trim();
      const order = on.map((d, i) => ({ d, k: (i * 37) % on.length })).sort((a, b) => a.k - b.k).map((x) => x.d);
      const count = el.querySelector<HTMLElement>("[data-yes]");
      const final = count?.textContent ?? "";
      const tally = { n: 0 };
      const step = m.stagger * 0.4;
      const tl = gsap.timeline({ scrollTrigger: { trigger: dots, start: "top 78%", once: true } });
      tl.from(order, { backgroundColor: off, duration: m.dur.base, ease: m.ease.standard, stagger: step }, m.dur.slow);
      if (count) {
        count.textContent = "0";
        tl.fromTo(
          tally,
          { n: 0 },
          { n: order.length, duration: step * order.length, ease: "none", onUpdate: () => (count.textContent = String(Math.round(tally.n))) },
          m.dur.slow,
        );
        undo.push(() => (count.textContent = final));
      }
    }

    // Context confidence: three meters fill; when all three pass 85%, Start unlocks.
    const meters = el.querySelector<HTMLElement>("[data-meters]");
    if (meters) {
      const fills = Array.from(meters.querySelectorAll<HTMLElement>("[data-fill]"));
      const nums = Array.from(meters.querySelectorAll<HTMLElement>("[data-num]"));
      const start = meters.querySelector<HTMLElement>("[data-start]");
      meters.dataset.locked = "true";
      const tl = gsap.timeline({ scrollTrigger: { trigger: meters, start: "top 78%", once: true } });
      tl.from(fills, { scaleX: 0, transformOrigin: "0% 50%", duration: m.dur.scene * 1.6, ease: m.ease.enter, stagger: m.stagger * 2 }, m.dur.slow);
      tl.from(nums, { autoAlpha: 0, y: m.rise / 3, duration: m.dur.slow, ease: m.ease.enter, stagger: m.stagger * 2 }, m.dur.slow);
      tl.call(() => {
        delete meters.dataset.locked;
      });
      if (start) tl.from(start, { scale: 0.96, duration: m.dur.base, ease: m.ease.enter }, ">-0.05");
      undo.push(() => {
        delete meters.dataset.locked;
      });
    }

    // Stages 5 to 7: each lights in turn (next, current, done), the links fill, the live URL comes up.
    const chain = el.querySelector<HTMLElement>("[data-chain]");
    if (chain) {
      const steps = Array.from(chain.querySelectorAll<HTMLElement>("[data-step]"));
      const links = Array.from(chain.querySelectorAll<HTMLElement>("[data-link]"));
      const arrow = chain.querySelector<HTMLElement>("[data-arrow]");
      const live = chain.querySelector<HTMLElement>("[data-live]");
      const setState = (i: number) => steps.forEach((st, j) => (st.dataset.state = j < i ? "done" : j === i ? "current" : "next"));
      setState(-1);
      if (live) live.dataset.state = "off";
      const beat = m.dur.scene;
      const t0 = m.dur.slow;
      const tl = gsap.timeline({ scrollTrigger: { trigger: chain, start: "top 80%", once: true } });
      steps.forEach((_, i) => {
        tl.call(() => setState(i), undefined, t0 + i * beat);
        const link = links[i];
        if (link) tl.from(link, { scaleX: 0, transformOrigin: "0% 50%", duration: beat * 0.9, ease: "none" }, t0 + i * beat + beat * 0.1);
      });
      const end = t0 + steps.length * beat;
      tl.call(() => setState(steps.length), undefined, end);
      if (arrow) tl.from(arrow, { x: -m.rise / 4, duration: m.dur.base, ease: m.ease.enter }, end - m.dur.fast);
      if (live) tl.call(() => (live.dataset.state = "on"), undefined, end + m.dur.fast);
      undo.push(() => {
        setState(steps.length);
        if (live) live.dataset.state = "on";
      });
    }

    return () => undo.forEach((f) => f());
  });

  return (
    <div ref={root} className={className}>
      {children}
    </div>
  );
}
