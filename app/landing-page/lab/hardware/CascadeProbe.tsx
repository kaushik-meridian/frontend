"use client";

import { useRef } from "react";
import { gsap } from "../../_lib/motion";
import { useGsap } from "../../_lib/useGsap";
import l from "../../landing.module.css";
import s from "./lab.module.css";

/*
 * Lab only (/landing-page/lab/hardware?probe=1). Recreates what Bento does on the real
 * page: several timelines, each with a `once` ScrollTrigger, made in the same commit just
 * before the Hardware section. GSAP defers their first refresh by a tick, so they are
 * still pending when Hardware makes its triggers. Reload the page scrolled past them in
 * Firefox: without settleScrollTriggers this threw "curTrigger is undefined".
 */
export function CascadeProbe({ count = 6 }: { count?: number }) {
  const root = useRef<HTMLDivElement>(null);
  useGsap(root, ({ m, reduced, root: el }) => {
    if (reduced) return;
    el.querySelectorAll<HTMLElement>("[data-probe]").forEach((tile) => {
      const tl = gsap.timeline({ scrollTrigger: { trigger: tile, start: "top 88%", once: true } });
      tl.from(tile, { autoAlpha: 0, y: m.rise, duration: m.dur.slow });
    });
  });
  return (
    <div ref={root} className={s.probe}>
      <p className={l.kicker}>Probe: {count} pending timelines with once triggers, as Bento makes them</p>
      <div className={s.probeGrid}>
        {Array.from({ length: count }, (_, i) => (
          <div key={i} className={s.probeTile} data-probe>
            {String(i + 1).padStart(2, "0")}
          </div>
        ))}
      </div>
    </div>
  );
}
