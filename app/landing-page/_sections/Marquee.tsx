"use client";

import { memo, useEffect, useRef, useState, type CSSProperties, type ReactNode } from "react";
import { animate, motion, useMotionValue, useReducedMotion } from "motion/react";
import { PARTNERS, type Partner } from "../_config/partners";
import { cx } from "../_lib/dom";
import l from "../landing.module.css";
import s from "./Marquee.module.css";

/*
 * Backers and partners: one row of sponsor marks that drifts by, all in one brand-kit colour.
 * An infinite slider (motion): two identical tracks sit side by side and the strip slides by
 * exactly one track plus the gap, so the loop has no seam. It drifts right slowly and speeds up
 * under the pointer, easing from one speed to the other without a jump. The edges fade out.
 * Under reduced motion it stays still and shows one centred row.
 * A screen reader hears the list once; both moving tracks are hidden from it.
 */

/** Hover speeds the row up by this much (80s → 25s in the reference slider). */
const HOVER_SPEEDUP = 80 / 25;

/** Measures the strip's width and its CSS gap, so token-driven spacing sets the loop length. */
function useStripSize() {
  const ref = useRef<HTMLDivElement>(null);
  const [size, setSize] = useState({ width: 0, gap: 0, drift: 0 });
  useEffect(() => {
    const el = ref.current;
    if (!el) return;
    const read = () => {
      const cs = getComputedStyle(el);
      // --duration-drift is a token such as "64s" or "64000ms".
      const raw = cs.getPropertyValue("--duration-drift").trim();
      const drift = raw.endsWith("ms") ? parseFloat(raw) / 1000 : parseFloat(raw);
      setSize({ width: el.offsetWidth, gap: parseFloat(cs.columnGap) || 0, drift: drift || 0 });
    };
    const ro = new ResizeObserver(read);
    ro.observe(el);
    read();
    return () => ro.disconnect();
  }, []);
  return [ref, size] as const;
}

const InfiniteSlider = memo(function InfiniteSlider({ children }: { children: ReactNode }) {
  const [ref, { width, gap, drift }] = useStripSize();
  const reduce = useReducedMotion();
  const translation = useMotionValue(0);
  const [hovered, setHovered] = useState(false);
  const [transitioning, setTransitioning] = useState(false);
  const [cycle, setCycle] = useState(0);

  useEffect(() => {
    if (reduce || !width || !drift) {
      translation.set(0);
      return;
    }
    const duration = hovered ? drift / HOVER_SPEEDUP : drift;
    const distance = (width + gap) / 2;
    // Drifts right: from one track to the left back to the start.
    const from = -distance;
    const to = 0;

    const controls = transitioning
      ? // Finish the current lap at the new speed, then restart the loop.
        animate(translation, [translation.get(), to], {
          ease: "linear",
          duration: duration * Math.abs((translation.get() - to) / distance),
          onComplete: () => {
            setTransitioning(false);
            setCycle((c) => c + 1);
          },
        })
      : animate(translation, [from, to], {
          ease: "linear",
          duration,
          repeat: Infinity,
          repeatType: "loop",
          repeatDelay: 0,
          onRepeat: () => translation.set(from),
        });
    return () => controls.stop();
  }, [cycle, translation, hovered, transitioning, width, gap, drift, reduce]);

  return (
    <motion.div
      ref={ref}
      className={s.strip}
      style={{ x: translation }}
      onHoverStart={() => {
        setTransitioning(true);
        setHovered(true);
      }}
      onHoverEnd={() => {
        setTransitioning(true);
        setHovered(false);
      }}
    >
      {children}
      {children}
    </motion.div>
  );
});

function Logo({ p }: { p: Partner }) {
  const style = { "--scale": p.scale ?? 1, "--aspect": p.aspect ?? 4, ...(p.file ? { "--src": `url("${p.file}")` } : null) } as CSSProperties;
  return p.file ? <span className={s.logo} style={style} /> : <span className={s.name}>{p.name}</span>;
}

function Track({ items, reps }: { items: Partner[]; reps: number }) {
  return (
    <ul className={s.track} aria-hidden="true">
      {Array.from({ length: reps }, (_, r) =>
        items.map((p) => (
          <li key={`${r}-${p.name}`} className={cx(s.item, r > 0 && s.repeat)}>
            <Logo p={p} />
          </li>
        )),
      )}
    </ul>
  );
}

export function Marquee({ items = PARTNERS }: { items?: Partner[] }) {
  if (!items.length) return null;
  // One track must be wider than any screen, so a short list is repeated inside it.
  const reps = Math.max(2, Math.ceil(12 / items.length));
  return (
    <section className={s.section}>
      <div className={cx(l.wrap, s.inner)}>
        <ul className={l.srOnly}>
          {items.map((p) => (
            <li key={p.name}>{p.name}</li>
          ))}
        </ul>
        <div className={s.viewport}>
          <InfiniteSlider>
            <Track items={items} reps={reps} />
          </InfiniteSlider>
        </div>
      </div>
    </section>
  );
}
