import type { CSSProperties } from "react";
import m from "./mark.module.css";

/*
 * The Meridian mark (provisional), drawn as artwork on a 20-unit grid.
 *
 *   circle      Ø 20 u   = D
 *   noon line   2 u wide = 0.10 D, centred on the vertical axis
 *   overshoot   3 u past each pole = 0.15 D
 *   keyline     1 u around the line where it leaves the circle = 0.05 D
 *   artwork     20 × 28 u = 1 D × 1.4 D
 *
 * It matches the CSS mark in app/_ds/ds.module.css (.mark) to within 0.01 em.
 * The outer shape and the line are one path with an even-odd cut, so the mark
 * works in one colour: the line becomes a cut through which the ground shows.
 */

export const GRID = { d: 20, line: 2, over: 3, key: 1, w: 20, h: 28 } as const;

/** Where the keyline meets the circle: 14 ∓ √(10² − 2²). */
const Y1 = 14 - Math.sqrt(96);
const Y2 = 14 + Math.sqrt(96);
const f = (n: number) => Number(n.toFixed(3));

/** The outer shape: the circle joined to the keyline, both poles. */
export const OUTER = `M8 0H12V${f(Y1)}A10 10 0 0 1 12 ${f(Y2)}V28H8V${f(Y2)}A10 10 0 0 1 8 ${f(Y1)}Z`;
/** The noon line itself. */
export const LINE = "M9 1H11V27H9Z";

export type Tone = "primary" | "reverse" | "ink" | "white";

const FILL: Record<Tone, string> = {
  primary: "var(--color-indigo)",
  reverse: "var(--color-surface)",
  ink: "var(--color-ink)",
  white: "var(--color-on-indigo)",
};

const LINE_FILL: Record<Tone, string | null> = {
  primary: "var(--color-line)",
  reverse: "var(--color-indigo)",
  ink: null,
  white: null,
};

const WORD: Record<Tone, string> = {
  primary: "var(--color-ink)",
  reverse: "var(--color-on-indigo)",
  ink: "var(--color-ink)",
  white: "var(--color-on-indigo)",
};

/**
 * The mark. `d` is the circle's diameter (px or any CSS length). The artwork
 * is 1.4 D tall; with `inline`, the overshoot hangs outside the layout box so
 * the box is exactly the circle (as in a lockup).
 */
export function LogoMark({
  d,
  tone = "primary",
  fill,
  line,
  inline = false,
  className,
  style,
  title,
}: {
  d: number | string;
  tone?: Tone;
  fill?: string;
  /** A colour for the line, or "cut" to leave it open. */
  line?: string;
  inline?: boolean;
  className?: string;
  style?: CSSProperties;
  title?: string;
}) {
  const size = typeof d === "number" ? `${d}px` : d;
  const lineFill = line === "cut" ? null : (line ?? LINE_FILL[tone]);
  return (
    <svg
      viewBox="0 0 20 28"
      className={className}
      style={{
        width: size,
        height: `calc(${size} * 1.4)`,
        flex: "none",
        overflow: "visible",
        margin: inline ? `calc(${size} * -0.2) 0` : undefined,
        ...style,
      }}
      role={title ? "img" : undefined}
      aria-label={title}
      aria-hidden={title ? undefined : true}
    >
      <path d={`${OUTER} ${LINE}`} fillRule="evenodd" fill={fill ?? FILL[tone]} />
      {lineFill && <path d={LINE} fill={lineFill} />}
    </svg>
  );
}

/**
 * The small-size master for 16 to 23 px: no overshoot, the line doubled to
 * 0.2 D so it survives the pixel grid. Drawn on a 10-unit grid.
 */
export function SmallMark({ d, tone = "primary" }: { d: number | string; tone?: Tone }) {
  const lineFill = LINE_FILL[tone];
  return (
    <svg viewBox="0 0 10 10" style={{ width: d, height: d, flex: "none" }} aria-hidden>
      {/* Two half-discs either side of a 2-unit cut; x = 4 and 6 meet the circle at 5 ∓ √24. */}
      <path d="M4 0.101A5 5 0 0 0 4 9.899Z M6 0.101A5 5 0 0 1 6 9.899Z" fill={FILL[tone]} />
      {lineFill && <path d="M4 0.101A5 5 0 0 1 6 0.101V9.899A5 5 0 0 1 4 9.899Z" fill={lineFill} />}
    </svg>
  );
}

const cx = (...c: (string | false | undefined)[]) => c.filter(Boolean).join(" ");

/** The word alone, set as the wordmark. */
export function Word({ size, tone = "primary", className }: { size?: number | string; tone?: Tone; className?: string }) {
  return (
    <span className={cx(m.word, className)} style={{ fontSize: size, color: WORD[tone] }}>
      Meridian
    </span>
  );
}

/** Horizontal lockup: mark Ø 0.95 em, centred on the capitals, ½ D to the word. */
export function Lockup({
  size,
  tone = "primary",
  className,
  style,
}: {
  size?: number | string;
  tone?: Tone;
  className?: string;
  style?: CSSProperties;
}) {
  return (
    <span className={cx(m.lockup, className)} style={{ fontSize: size, color: WORD[tone], ...style }} role="img" aria-label="Meridian">
      <LogoMark d="0.95em" tone={tone} inline />
      <span className={m.word}>Meridian</span>
    </span>
  );
}

/** Stacked lockup: mark Ø 1.9 em above the word, ½ D from circle to capitals. */
export function Stacked({ size, tone = "primary", className }: { size?: number | string; tone?: Tone; className?: string }) {
  return (
    <span className={cx(m.stacked, className)} style={{ fontSize: size, color: WORD[tone] }} role="img" aria-label="Meridian">
      <LogoMark d="1.9em" tone={tone} inline />
      <span className={m.word}>Meridian</span>
    </span>
  );
}
