"use client";

import { useRef, type ReactNode } from "react";
import { gsap, ScrollTrigger, settleScrollTriggers } from "../../_lib/motion";
import { useGsap } from "../../_lib/useGsap";

/*
 * The bento's choreography (landing round 4, design/landing/BUILD-4.md), kept apart from its
 * markup so the section stays a server component. One system, in reading order:
 *
 *   [data-line]    the headline's hand-set lines rise out of the page's masks (no SplitText:
 *                  splitting server-rendered text emptied the old headline on React's double mount)
 *   [data-tile]    tiles that come into view together arrive together, in order: each rises 28px
 *                  and fades in on duration-slow, ease-enter (DESIGN.md, Motion)
 *   then, a beat after its tile lands, each tile's piece plays once:
 *   [data-date]    the days count up while the weeks rise, the indigo week last
 *   [data-dots]    the gym owners who asked first turn indigo, a few at a time, and the tally counts
 *   [data-meters]  context confidence fills; Start unlocks once all three pass the line
 *   [data-chain]   stages 5 to 7 light in turn, the links fill, the live URL comes up
 *   [data-shackle] the closing line's lock drops shut and lifts open, on a loop while in view
 *
 * The Edit keeps its own trigger (bento/Edit.tsx). Under reduced motion nothing moves: the
 * markup is the finished state.
 */
export function InsideMotion({ className, children }: { className?: string; children: ReactNode }) {
  const root = useRef<HTMLDivElement>(null);

  useGsap(root, ({ m, reduced, root: el }) => {
    if (reduced) return;
    const undo: Array<() => void> = [];
    const triggers: ScrollTrigger[] = [];
    const plays = new Map<Element, gsap.core.Timeline>();
    const own = (piece: Element, tl: gsap.core.Timeline) => {
      const tile = piece.closest("[data-tile]");
      if (tile) plays.set(tile, tl);
    };

    // The headline.
    const head = el.querySelector<HTMLElement>("[data-head]");
    const lines = el.querySelectorAll<HTMLElement>("[data-line]");
    if (head && lines.length) {
      const t = gsap.from(lines, {
        yPercent: 108,
        duration: m.dur.scene,
        ease: m.ease.enter,
        stagger: m.stagger * 1.5,
        scrollTrigger: { trigger: head, start: "top 85%", once: true },
      });
      if (t.scrollTrigger) triggers.push(t.scrollTrigger);
    }

    // The date: the days count up while the weeks rise.
    const date = el.querySelector<HTMLElement>("[data-date]");
    if (date) {
      const tl = gsap.timeline({ paused: true });
      const bars = Array.from(date.querySelectorAll<HTMLElement>("[data-week]"));
      const days = date.querySelector<HTMLElement>("[data-days]");
      tl.from(bars, { scaleY: 0, transformOrigin: "50% 100%", duration: m.dur.slow, ease: m.ease.enter, stagger: m.stagger * 0.5 }, 0);
      if (days) {
        const final = days.textContent ?? "";
        const c = { n: 0 };
        days.textContent = "0";
        tl.to(c, { n: Number(final) || 0, duration: m.dur.slow + bars.length * m.stagger * 0.5, ease: m.ease.standard, onUpdate: () => (days.textContent = String(Math.round(c.n))) }, 0);
        undo.push(() => (days.textContent = final));
      }
      own(date, tl);
    }

    // The people asked: a few at a time, in no set order, the ones who asked first turn indigo.
    const dots = el.querySelector<HTMLElement>("[data-dots]");
    if (dots) {
      const tl = gsap.timeline({ paused: true });
      const on = Array.from(dots.querySelectorAll<HTMLElement>("[data-on]"));
      const off = getComputedStyle(dots).getPropertyValue("--dot-off").trim();
      const order = on.map((d, i) => ({ d, k: (i * 37) % on.length })).sort((a, b) => a.k - b.k).map((x) => x.d);
      const step = m.stagger * 0.4;
      tl.from(order, { backgroundColor: off, duration: m.dur.base, ease: m.ease.standard, stagger: step }, 0);
      const count = el.querySelector<HTMLElement>("[data-yes]");
      if (count) {
        const final = count.textContent ?? "";
        const c = { n: 0 };
        count.textContent = "0";
        tl.to(c, { n: order.length, duration: step * order.length, ease: "none", onUpdate: () => (count.textContent = String(Math.round(c.n))) }, 0);
        undo.push(() => (count.textContent = final));
      }
      own(dots, tl);
    }

    // Context confidence: three meters fill; when all three pass 85%, Start unlocks.
    const meters = el.querySelector<HTMLElement>("[data-meters]");
    if (meters) {
      const tl = gsap.timeline({ paused: true });
      const fills = Array.from(meters.querySelectorAll<HTMLElement>("[data-fill]"));
      const nums = Array.from(meters.querySelectorAll<HTMLElement>("[data-num]"));
      const start = meters.querySelector<HTMLElement>("[data-start]");
      meters.dataset.locked = "true";
      tl.from(fills, { scaleX: 0, transformOrigin: "0% 50%", duration: m.dur.scene * 1.4, ease: m.ease.enter, stagger: m.stagger * 2 }, 0);
      tl.from(nums, { autoAlpha: 0, duration: m.dur.slow, ease: m.ease.enter, stagger: m.stagger * 2 }, m.dur.base);
      tl.call(() => {
        delete meters.dataset.locked;
      });
      if (start) tl.from(start, { scale: 0.96, duration: m.dur.base, ease: m.ease.enter }, ">-0.05");
      undo.push(() => {
        delete meters.dataset.locked;
      });
      own(meters, tl);
    }

    // Stages 5 to 7: each lights in turn (next, current, done), the links fill, the live URL comes up.
    const chain = el.querySelector<HTMLElement>("[data-chain]");
    if (chain) {
      const tl = gsap.timeline({ paused: true });
      const steps = Array.from(chain.querySelectorAll<HTMLElement>("[data-step]"));
      const links = Array.from(chain.querySelectorAll<HTMLElement>("[data-link]"));
      const arrow = chain.querySelector<HTMLElement>("[data-arrow]");
      const live = chain.querySelector<HTMLElement>("[data-live]");
      const setState = (i: number) => steps.forEach((st, j) => (st.dataset.state = j < i ? "done" : j === i ? "current" : "next"));
      setState(-1);
      if (live) live.dataset.state = "off";
      const beat = m.dur.scene;
      steps.forEach((_, i) => {
        tl.call(() => setState(i), undefined, i * beat);
        const link = links[i];
        if (link) tl.from(link, { scaleX: 0, transformOrigin: "0% 50%", duration: beat * 0.9, ease: "none" }, i * beat + beat * 0.1);
      });
      const end = steps.length * beat;
      tl.call(() => setState(steps.length), undefined, end);
      if (arrow) tl.from(arrow, { x: -m.rise / 4, autoAlpha: 0, duration: m.dur.base, ease: m.ease.enter }, end - m.dur.fast);
      if (live) tl.call(() => (live.dataset.state = "on"), undefined, end + m.dur.fast);
      undo.push(() => {
        setState(steps.length);
        if (live) live.dataset.state = "on";
      });
      own(chain, tl);
    }

    // Your work stays yours: a loop, for as long as the line is on screen. The lock sits open,
    // shackle raised clear of the body; it holds, drops shut (exit curve), turns indigo and gives
    // one small press; holds locked; then lifts open again (enter curve) and round it goes.
    const shackle = el.querySelector<SVGGElement>("[data-shackle]");
    const chip = shackle?.closest<HTMLElement>("[data-lock]");
    if (shackle && chip) {
      const LIFT = -72; // in the icon's 256 box: the right leg clears the body, the arc stays in the chip
      const open = () => (chip.dataset.state = "open");
      const shut = () => delete chip.dataset.state;
      open();
      gsap.set(shackle, { y: LIFT });
      const tl = gsap.timeline({ paused: true, repeat: -1 });
      // Open: hold a beat (scene, long enough for the tile to land on the first pass), then drop.
      tl.to(shackle, { y: 0, duration: m.dur.base, ease: m.ease.exit }, m.dur.scene);
      tl.call(shut);
      tl.to(chip, { scale: 0.92, duration: m.dur.instant, ease: m.ease.standard }, "<");
      tl.to(chip, { scale: 1, duration: m.dur.fast, ease: m.ease.standard });
      // Locked: hold, then lift open again, ending where the loop starts.
      tl.call(open, undefined, `+=${m.dur.scene}`);
      tl.to(shackle, { y: LIFT, duration: m.dur.base, ease: m.ease.enter }, "<");
      // Run only while the line is on screen.
      triggers.push(
        ScrollTrigger.create({
          trigger: chip,
          start: "top 85%",
          end: "bottom top",
          onToggle: (self) => void (self.isActive ? tl.play() : tl.pause()),
        }),
      );
      undo.push(shut);
    }

    // The tiles, in reading order; each tile's piece plays a beat after the tile lands.
    const tiles = Array.from(el.querySelectorAll<HTMLElement>("[data-tile]"));
    gsap.set(tiles, { autoAlpha: 0, y: m.rise });
    const gap = m.stagger * 1.5;
    triggers.push(
      ...ScrollTrigger.batch(tiles, {
        start: "top 88%",
        once: true,
        onEnter: (batch) => {
          gsap.to(batch, { autoAlpha: 1, y: 0, duration: m.dur.slow, ease: m.ease.enter, stagger: gap, overwrite: true });
          batch.forEach((tile, i) => {
            const tl = plays.get(tile);
            if (tl) gsap.delayedCall(m.dur.slow * 0.6 + i * gap, () => void tl.play());
          });
        },
      }),
    );
    // Triggers wait a tick for their first refresh; settle them one by one before anything else
    // refreshes (the Firefox "curTrigger is undefined" crash, _lib/motion.ts).
    settleScrollTriggers(triggers);

    return () => undo.forEach((f) => f());
  });

  return (
    <div ref={root} className={className}>
      {children}
    </div>
  );
}
