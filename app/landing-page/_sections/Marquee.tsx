import type { CSSProperties } from "react";
import { PARTNERS, PARTNERS_LABEL, type Partner } from "../_config/partners";
import { cx } from "../_lib/dom";
import l from "../landing.module.css";
import s from "./Marquee.module.css";

/*
 * Backers and partners: one row of marks that drifts by, all in one brand-kit colour.
 * CSS only (no script): two identical tracks slide left by exactly their own width, so
 * the loop has no seam. It pauses on hover and on keyboard focus, fades at both edges,
 * and under reduced motion becomes a still, centred row.
 * A screen reader hears the list once; both moving tracks are hidden from it.
 */

function Item({ p }: { p: Partner }) {
  const style = { "--scale": p.scale ?? 1, "--aspect": p.aspect ?? 4, ...(p.file ? { "--src": `url("${p.file}")` } : null) } as CSSProperties;
  return p.file ? <span className={s.logo} style={style} /> : <span className={s.name}>{p.name}</span>;
}

function Track({ items, reps }: { items: Partner[]; reps: number }) {
  return (
    <ul className={s.track} aria-hidden="true">
      {Array.from({ length: reps }, (_, r) =>
        items.map((p) => (
          <li key={`${r}-${p.name}`} className={cx(s.item, r > 0 && s.repeat)}>
            <Item p={p} />
          </li>
        )),
      )}
    </ul>
  );
}

export function Marquee({ items = PARTNERS, label = PARTNERS_LABEL }: { items?: Partner[]; label?: string }) {
  if (!items.length) return null;
  // One track must be wider than any screen, so a short list is repeated inside it.
  const reps = Math.max(2, Math.ceil(10 / items.length));
  return (
    <section className={s.section} aria-label={label}>
      <div className={cx(l.wrap, s.inner)}>
        <p className={s.label}>{label}</p>
        <ul className={l.srOnly}>
          {items.map((p) => (
            <li key={p.name}>{p.name}</li>
          ))}
        </ul>
        <div className={s.viewport}>
          <Track items={items} reps={reps} />
          <Track items={items} reps={reps} />
        </div>
      </div>
    </section>
  );
}
