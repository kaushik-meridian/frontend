import type { CSSProperties, ReactNode } from "react";
import { Ground } from "../../_ds/components";
import a from "./a.module.css";

/*
 * Shared pieces for the artboards in this chapter. Every artboard is drawn at
 * its true size inside a <Frame>; these pieces never know the scale.
 */

export const cx = (...c: (string | false | undefined | null)[]) => c.filter(Boolean).join(" ");

type Kind = "dawn" | "noon" | "haze" | "dusk";

/** A gradient ground filling its artboard (or the box given). */
export function Fill({ kind, grain = true, style, className }: { kind: Kind; grain?: boolean; style?: CSSProperties; className?: string }) {
  return <Ground kind={kind} grain={grain} className={className} style={{ position: "absolute", inset: 0, ...style }} />;
}

/** Dawn before the line, noon after it, and the line, at `at` (a fraction of the width). */
export function Split({ at = 0.5, grain = true }: { at?: number; grain?: boolean }) {
  const x = `${at * 100}%`;
  return (
    <>
      <Ground kind="dawn" grain={grain} style={{ position: "absolute", top: 0, bottom: 0, left: 0, width: x }} />
      <Ground kind="noon" grain={grain} style={{ position: "absolute", top: 0, bottom: 0, left: x, right: 0 }} />
      <Line at={at} />
    </>
  );
}

/** The noon line: 2px of white with its glow. */
export function Line({ at = 0.5, style }: { at?: number; style?: CSSProperties }) {
  return <i className={a.line} style={{ left: `${at * 100}%`, ...style }} aria-hidden />;
}

/** A headline that crosses the line: `before` in ink ends at the line, `after` in white starts there. */
export function Crossing({ before, after, className, style }: { before: ReactNode; after: ReactNode; className?: string; style?: CSSProperties }) {
  return (
    <p className={cx(a.crossing, className)} style={style}>
      <span className={a.before}>{before}</span>
      <span className={a.after}>{after}</span>
    </p>
  );
}

/** A numbered marker for anatomy keys, drawn in artboard pixels. */
export function Pin({ n, x, y, size = 44 }: { n: number; x: number; y: number; size?: number }) {
  return (
    <span className={a.pin} style={{ left: x, top: y, width: size, height: size, fontSize: size * 0.44 }} aria-hidden>
      {n}
    </span>
  );
}

/** The key that goes with the pins. */
export function Key({ items, cols = 3 }: { items: [string, ReactNode][]; cols?: number }) {
  return (
    <ol className={a.key} style={{ gridTemplateColumns: `repeat(${cols}, minmax(0, 1fr))` }}>
      {items.map(([t, d], i) => (
        <li key={t}>
          <span className={a.keyN}>{i + 1}</span>
          <span className={a.keyT}>{t}</span>
          <span className={a.keyD}>{d}</span>
        </li>
      ))}
    </ol>
  );
}

/** A row of frames, scaled down a step between 1280 and 1439 and up a step at 1700 and wider. */
export function Fit({ children, cols, gap = 20, align = "start" }: { children: ReactNode; cols?: string; gap?: number; align?: "start" | "end" | "center" }) {
  return (
    <div className={a.fit} style={{ gridTemplateColumns: cols, gap, alignItems: align }}>
      {children}
    </div>
  );
}

/** The outline "Example" pill, sized for an artboard. */
export function Ex({ children = "Example", onIndigo = false, size = 1, style }: { children?: ReactNode; onIndigo?: boolean; size?: number; style?: CSSProperties }) {
  return (
    <span className={cx(a.ex, onIndigo && a.exOnIndigo)} style={{ fontSize: `calc(var(--text-caption) * ${size})`, ...style }}>
      {children}
    </span>
  );
}
