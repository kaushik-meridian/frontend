"use client";

import { useRef, useState, type CSSProperties, type PointerEvent, type ReactNode } from "react";
import ds from "../../_ds/ds.module.css";
import { DRAWING, PARTS } from "../_config/hardware";
import { cx } from "../_lib/dom";
import { gsap, ScrollTrigger } from "../_lib/motion";
import { useGsap } from "../_lib/useGsap";
import l from "../landing.module.css";
import s from "./DiagramV3.module.css";

/*
 * The SafeGuard Lanyard as a build-sheet drawing: version 3, after refs 36 (industrial
 * product sheet) and 38 (Swiss device poster). V2 (DiagramV2.tsx) and the original
 * (app/brand/Diagram.tsx) are left as they are; compare them at /landing-page/diagram.
 *
 * What it is made of:
 *   - a field with registration marks, zone marks (1 to 6, A to D) and grid crosses;
 *   - the exploded view: five parts, isometric at 30 degrees, each a true solid (white
 *     face, sheet-rule edge, the two silhouette edges drawn), one dashed axis through the
 *     lens (DESIGN.md, Illustration > Exploded views);
 *   - small front and bottom views with lettered dimensions L, W and T, no values;
 *   - the parts table as the callout column: each part sits so that its callout point
 *     lands on an even pitch, so every leader runs level straight into its own row.
 * Hovering or focusing a part or a row lights both and quiets the rest.
 *
 * Motion: one timeline, scrubbed by scroll while the field comes up the screen (its top from
 * 92% of the screen, over 0.6 of a screen). With onTimeline the caller gets it, paused, and
 * drives it instead: Hardware plays it in its pinned scene, after the orange flood. The registration marks draw, the
 * stack opens from closed, the axis and the views draw, then each leader draws to its row and
 * the row arrives; scrolling back folds it up again. Reduced motion shows the finished sheet.
 */

/* ---------- Geometry (user units: 1:1 with CSS pixels when the drawing is 736 wide, as at 1440) ---------- */

const K = Math.cos(Math.PI / 6);
const ISO = `matrix(${K} 0.5 ${-K} 0.5 0 0)`;
const iso = (u: number, v: number): [number, number] => [(u - v) * K, (u + v) / 2];
const f = (n: number) => Math.round(n * 100) / 100;

const VW = 736;
const VH = 612;
/** Where plan point (0, 0) of every part lands across. */
const CX = 316;
/** The callout pitch: each part's callout point sits this far below the last. */
const PITCH = 100;
/** The first callout point. */
const Y0 = 89;
/** The closed stack, before it opens: parts this far apart. */
const TIGHT = 12;
/** The parts table's left edge. */
const COL = 500;
/** The lens, in plan units: the assembly axis runs through it. */
const LENS: [number, number] = [75, 70];

type Box = { x: number; y: number; w: number; h: number; r: number };
type PartDef = { box: Box; t: number; behind?: ReactNode; solids?: ReactNode; detail: ReactNode };

/** The rightmost and leftmost points of a rounded rectangle seen in isometric (on its corner arcs). */
const extremes = (b: Box) => {
  const c = b.r * (1 - Math.SQRT1_2);
  return { left: iso(b.x + c, b.y + b.h - c), right: iso(b.x + b.w - c, b.y + c) };
};

/** Pin marks round a chip: n on each side, len long, just outside its edge. */
function pins(x: number, y: number, w: number, h: number, n: number, len: number) {
  let d = "";
  for (let k = 1; k <= n; k++) {
    const px = f(x + (w * k) / (n + 1));
    const py = f(y + (h * k) / (n + 1));
    d += `M${px} ${y - len}v${len}M${px} ${y + h}v${len}M${x - len} ${py}h${len}M${x + w} ${py}h${len}`;
  }
  return d;
}

/** A meandering antenna trace, starting at (x, y), steps of w by h. */
const meander = (x: number, y: number, w: number, h: number, n: number) =>
  `M${x} ${y}` + Array.from({ length: n }, (_, i) => `h${i % 2 ? -w : w}v${h}`).join("") + `h${n % 2 ? -w : w}`;

/* Front to back. Plan units: the shells are 150 wide and 230 long, the parts inside keep their proportion. */
const DEFS: PartDef[] = [
  {
    // 01 Front shell
    box: { x: 0, y: 0, w: 150, h: 230, r: 30 },
    t: 10,
    detail: (
      <>
        <rect x={7} y={7} width={136} height={216} rx={23} />
        <rect x={53} y={17} width={44} height={9} rx={4.5} />
        <circle cx={LENS[0]} cy={LENS[1]} r={24} />
        <circle cx={LENS[0]} cy={LENS[1]} r={17} />
        <rect x={98} y={101} width={16} height={4.5} rx={2.25} />
        <circle cx={75} cy={198} r={5} />
        <circle cx={75} cy={198} r={2} />
      </>
    ),
  },
  {
    // 02 Camera and microphone
    box: { x: 35, y: 32, w: 80, h: 76, r: 10 },
    t: 5,
    behind: (
      <>
        <rect x={62} y={98} width={26} height={30} rx={2} />
        <path d="M62 121h26M66 125h18" />
      </>
    ),
    solids: (
      <>
        <circle cx={LENS[0]} cy={LENS[1]} r={16} />
        <circle cx={104} cy={97} r={5} />
      </>
    ),
    detail: (
      <>
        <circle cx={LENS[0]} cy={LENS[1]} r={10.5} />
        <circle cx={LENS[0]} cy={LENS[1]} r={5} />
        <circle cx={104} cy={97} r={2} />
        <circle cx={43} cy={40} r={2.4} />
        <circle cx={107} cy={40} r={2.4} />
        <circle cx={43} cy={100} r={2.4} />
      </>
    ),
  },
  {
    // 03 Main board
    box: { x: 14, y: 24, w: 122, h: 184, r: 12 },
    t: 4,
    solids: (
      <>
        <rect x={62} y={112} width={26} height={9} rx={1.5} />
        <rect x={48} y={130} width={42} height={42} rx={4} />
        <rect x={99} y={132} width={25} height={18} rx={2} />
        <rect x={99} y={157} width={25} height={14} rx={2} />
      </>
    ),
    detail: (
      <>
        {[
          [25, 35],
          [125, 35],
          [25, 197],
          [125, 197],
        ].map(([x, y]) => (
          <g key={`${x}-${y}`}>
            <circle cx={x} cy={y} r={5.2} />
            <circle cx={x} cy={y} r={2.4} />
          </g>
        ))}
        <path d={pins(48, 130, 42, 42, 5, 3)} />
        <circle cx={54} cy={136} r={1.6} />
        <rect x={56} y={138} width={26} height={26} rx={2} />
        <path d="M103 138h17M103 143h11" />
        <path d={meander(28, 146, 12, 6, 6)} />
        <path d="M104 62h4M104 70h4M104 78h4M112 62h4M112 70h4M112 78h4" />
        <circle cx={30} cy={64} r={1.8} />
        <circle cx={30} cy={72} r={1.8} />
        <circle cx={30} cy={80} r={1.8} />
      </>
    ),
  },
  {
    // 04 Radio and battery
    box: { x: 16, y: 26, w: 118, h: 180, r: 14 },
    t: 7,
    solids: (
      <>
        <rect x={26} y={38} width={98} height={102} rx={9} />
        <rect x={26} y={152} width={50} height={42} rx={4} />
      </>
    ),
    detail: (
      <>
        <path d="M40 58h14M47 51v14" />
        <path d="M70 56h40M70 66h40M70 76h26" />
        <rect x={30} y={156} width={42} height={34} rx={2} />
        <path d="M44 140v12M58 140v12" />
        <path d="M88 172c3-7 6-7 9 0s6 7 9 0 6-7 9 0 6 7 9 0" />
        <circle cx={88} cy={172} r={2.2} />
      </>
    ),
  },
  {
    // 05 Back shell and clip
    box: { x: 0, y: 0, w: 150, h: 230, r: 30 },
    t: 10,
    detail: (
      <>
        <rect x={6} y={6} width={138} height={218} rx={24} />
        <rect x={14} y={24} width={122} height={184} rx={12} strokeDasharray="5 5" />
        {[
          [18, 15],
          [132, 15],
          [18, 215],
          [132, 215],
        ].map(([x, y]) => (
          <g key={`${x}-${y}`}>
            <circle cx={x} cy={y} r={4} />
            <circle cx={x} cy={y} r={1.6} />
          </g>
        ))}
      </>
    ),
  },
];

/** The clip on top of the back shell: a small solid of its own, drawn before the shell so the shell covers its root. */
const CLIP: Box = { x: 55, y: -26, w: 40, h: 34, r: 10 };

/* Each part's callout point (its rightmost point) lands on the pitch; the part is placed to suit. */
const PLACED = DEFS.map((d, i) => {
  const { right } = extremes(d.box);
  const y = Y0 + i * PITCH;
  return { ...d, i, at: [CX, f(y - right[1])] as [number, number], anchor: [f(CX + right[0]), y] as [number, number] };
});

/** How far each part moves to close the stack around the middle part. */
const CLOSE = PLACED.map((p) => f(PLACED[2].at[1] + (p.i - 2) * TIGHT - p.at[1]));

/* The small orthographic views, bottom left: front (L and W) and bottom (T). */
const OS = 0.42;
const OX = 20;
const OY = 462;
const OW = 150 * OS;
const OH = 230 * OS;

/* ---------- Pieces ---------- */

/** A part as a solid: bottom face, the band between the two silhouettes, the two silhouette edges, the top face. */
function Solid({ box, t, at, children }: { box: Box; t: number; at: [number, number]; children?: ReactNode }) {
  const [tx, ty] = at;
  const { left, right } = extremes(box);
  const L: [number, number] = [f(tx + left[0]), f(ty + left[1])];
  const R: [number, number] = [f(tx + right[0]), f(ty + right[1])];
  const face = (dy: number, className: string) => (
    <rect x={box.x} y={box.y} width={box.w} height={box.h} rx={box.r} transform={`translate(${tx} ${f(ty + dy)}) ${ISO}`} className={className} />
  );
  return (
    <>
      {face(t, s.edge)}
      <path d={`M${L[0]} ${L[1]}L${R[0]} ${R[1]}v${t}L${L[0]} ${f(L[1] + t)}Z`} className={s.band} />
      <path d={`M${L[0]} ${L[1]}v${t}M${R[0]} ${R[1]}v${t}`} className={s.silhouette} />
      {face(0, s.face)}
      {children && <g transform={`translate(${tx} ${ty}) ${ISO}`}>{children}</g>}
    </>
  );
}

/** A dimension: extension lines, the line with 45 degree ticks, and its letter. */
function Dim({ a, b, side, label }: { a: [number, number]; b: [number, number]; side: "right" | "below"; label: string }) {
  const [x1, y1] = a;
  const [x2, y2] = b;
  const off = 14;
  const ext = 6;
  const tick = 3.5;
  if (side === "right") {
    const x = x1 + off;
    // Too short for ticks inside (the thickness): the line runs past both ends and is stopped by short bars.
    const small = Math.abs(y2 - y1) < tick * 4;
    return (
      <g className={s.dim}>
        <path d={`M${x1 + 3} ${y1}H${x + ext}M${x2 + 3} ${y2}H${x + ext}`} data-draw />
        {small ? (
          <path d={`M${x} ${f(y1 - 9)}V${f(y2 + 9)}M${x - tick} ${f(y1 - 9)}h${tick * 2}M${x - tick} ${f(y2 + 9)}h${tick * 2}`} data-draw />
        ) : (
          <>
            <path d={`M${x} ${y1}V${y2}`} data-draw />
            <path d={`M${x - tick} ${y1 + tick}l${tick * 2} ${-tick * 2}M${x - tick} ${y2 + tick}l${tick * 2} ${-tick * 2}`} data-draw />
          </>
        )}
        <text x={x + 9} y={f((y1 + y2) / 2 + 4.5)} className={s.dimText} data-fade>
          {label}
        </text>
      </g>
    );
  }
  const y = y1 + off;
  return (
    <g className={s.dim}>
      <path d={`M${x1} ${y1 + 3}V${y + ext}M${x2} ${y2 + 3}V${y + ext}`} data-draw />
      <path d={`M${x1} ${y}H${x2}`} data-draw />
      <path d={`M${x1 - tick} ${y + tick}l${tick * 2} ${-tick * 2}M${x2 - tick} ${y + tick}l${tick * 2} ${-tick * 2}`} data-draw />
      <text x={f((x1 + x2) / 2)} y={y + 17} textAnchor="middle" className={s.dimText} data-fade>
        {label}
      </text>
    </g>
  );
}

/** Front and bottom views with the lettered dimensions. */
function Views() {
  const sc = (n: number) => f(n * OS);
  const [lx, ly] = [f(OX + LENS[0] * OS), f(OY + LENS[1] * OS)];
  const by = f(OY + OH + 36);
  const bt = f(10 * OS);
  return (
    <g className={s.views} data-views>
      <text x={OX} y={OY - 12} className={s.viewName} data-fade>
        Front and bottom
      </text>
      <rect x={OX} y={OY} width={f(OW)} height={f(OH)} rx={sc(30)} className={s.viewFace} data-draw />
      <rect x={f(OX + sc(53))} y={f(OY + sc(17))} width={sc(44)} height={sc(9)} rx={sc(4.5)} className={s.viewLine} />
      <circle cx={lx} cy={ly} r={sc(24)} className={s.viewLine} />
      <circle cx={lx} cy={ly} r={sc(17)} className={s.viewLine} />
      <circle cx={f(OX + sc(75))} cy={f(OY + sc(198))} r={sc(5)} className={s.viewLine} />
      <path d={`M${f(lx - 15)} ${ly}H${f(lx + 15)}M${lx} ${f(ly - 15)}V${f(ly + 15)}`} className={s.centre} />
      <Dim a={[f(OX + OW), OY]} b={[f(OX + OW), f(OY + OH)]} side="right" label="L" />
      <Dim a={[OX, f(OY + OH)]} b={[f(OX + OW), f(OY + OH)]} side="below" label="W" />
      <rect x={OX} y={by} width={f(OW)} height={bt} rx={1} className={s.viewFace} data-draw />
      <Dim a={[f(OX + OW), by]} b={[f(OX + OW), f(by + bt)]} side="right" label="T" />
    </g>
  );
}

/* ---------- Motion helper, shared with Hardware.tsx ---------- */

/**
 * Gives every ScrollTrigger that is still waiting for its first refresh that refresh now,
 * one at a time. Call it before creating triggers, and after creating your own.
 *
 * Why: GSAP defers the first refresh of a trigger that drives a timeline by one tick. If
 * several of those are pending with `once: true` and the page is already scrolled past
 * them (Firefox restores the scroll position before React hydrates), the next trigger
 * created refreshes them inside its own refresh; they kill themselves in a cascade, and
 * ScrollTrigger's loop then reads past the end of its list: "TypeError: can't access
 * property 'end', curTrigger is undefined" (GSAP 3.15.1, ScrollTrigger refresh(), the
 * first while loop). After the throw every later trigger on the page stays unrefreshed.
 * Refreshed one by one beforehand, nothing cascades.
 */
export function settleScrollTriggers(only?: ScrollTrigger[]) {
  // A full refresh is in progress: it refreshes everything itself (the flag is not in GSAP's types).
  if ((ScrollTrigger as unknown as { isRefreshing?: boolean }).isRefreshing) return;
  for (const t of only ?? ScrollTrigger.getAll()) {
    if (!t.end) t.refresh();
  }
}

/**
 * An element's distance from the top of the page by layout (the offsetTop chain), which no
 * transform changes. The difference of two is a child's depth inside a section: Hardware's sheet
 * settles (moves down) as it leaves, so triggers inside it are measured on the section instead,
 * `top+=depth`, and stay put whenever ScrollTrigger refreshes.
 */
export function layoutTop(node: HTMLElement | null) {
  let y = 0;
  for (let n = node; n; n = n.offsetParent as HTMLElement | null) y += n.offsetTop;
  return y;
}

/* ---------- The drawing ---------- */

type Props = {
  className?: string;
  /** Rendered at the right of the head, after the note (for example a button that opens the showcase). */
  action?: ReactNode;
  /** A title block along the bottom (the Hardware sheet has its own, so it leaves this out). */
  block?: [string, string][];
  /** Hands the assembly timeline (paused) to the caller to drive, instead of scrubbing it here. */
  onTimeline?: (tl: gsap.core.Timeline) => void;
};

export function DiagramV3({ className, action, block, onTimeline }: Props) {
  const root = useRef<HTMLElement>(null);
  const [active, setActive] = useState<string | null>(null);

  useGsap(root, ({ m, reduced, root: el }) => {
    if (reduced) return;
    settleScrollTriggers();
    const all = <T extends Element>(sel: string) => Array.from(el.querySelectorAll<T>(sel));
    const field = el.querySelector<HTMLElement>("[data-field]");
    if (!field) return;
    const layers = all<SVGGElement>("[data-layer]").sort((a, b) => Number(a.dataset.layer) - Number(b.dataset.layer));
    const open = m.dur.scene * 1.8;

    // Measured on the enclosing section, which never moves (Hardware's sheet settles as it leaves).
    const anchor = el.closest<HTMLElement>("section") ?? field;
    const depth = () => layoutTop(field) - layoutTop(anchor);
    // Scrubbed: the visitor's scroll is the easing, so tweens run linear (the kit's enter curve
    // would spend each move in the first few wheel turns). scrub: 0.6 softens it, as in InnerWorkings.
    const tl = gsap.timeline({
      defaults: { ease: "none", duration: m.dur.slow },
      paused: !!onTimeline,
      scrollTrigger: onTimeline
        ? undefined
        : {
            trigger: anchor,
            start: () => `top+=${depth()} 92%`,
            end: () => `top+=${depth() + Math.round(window.innerHeight * 0.6)} 92%`,
            scrub: 0.6,
            invalidateOnRefresh: true,
          },
    });
    // 1. The frame: registration marks draw, zone marks and crosses come up.
    tl.from(all("[data-reg] > *"), { drawSVG: 0, duration: m.dur.scene, stagger: m.stagger / 2 }, 0);
    tl.from(all("[data-zone]"), { autoAlpha: 0, duration: m.dur.base, stagger: m.stagger / 4 }, m.dur.fast);
    // 2. The stack opens from closed, around the main board.
    tl.from(all("[data-stack]"), { autoAlpha: 0, duration: m.dur.base, ease: m.ease.standard }, m.dur.fast);
    tl.from(layers, { y: (i: number) => CLOSE[i], duration: open }, m.dur.fast);
    // 3. The axis and the small views draw.
    // The axis grows from its middle. Not DrawSVG: that would replace the axis's dashes with its own.
    tl.from(all("[data-axis]"), { scaleY: 0, transformOrigin: "50% 50%", duration: m.dur.scene }, open * 0.55);
    tl.from(all("[data-views]"), { autoAlpha: 0, duration: m.dur.base, ease: m.ease.standard }, open * 0.6);
    tl.from(all("[data-views] [data-draw]"), { drawSVG: 0, duration: m.dur.scene, stagger: m.stagger / 2 }, open * 0.6);
    tl.from(all("[data-views] [data-fade]"), { autoAlpha: 0, duration: m.dur.base, stagger: m.stagger / 2 }, open * 0.9);
    // 4. The table head, then one part at a time: the leader draws out, its row arrives.
    tl.from(all("[data-list-head]"), { autoAlpha: 0, y: -m.rise / 4 }, open * 0.6);
    const at0 = open * 0.7;
    all<SVGGElement>("[data-callout]").forEach((c, i) => {
      const at = at0 + i * m.stagger * 1.6;
      tl.from(c.querySelector("[data-dot]"), { scale: 0, transformOrigin: "50% 50%", duration: m.dur.fast }, at);
      tl.from(c.querySelector("[data-leader]"), { drawSVG: 0, duration: m.dur.slow }, at);
      tl.from(all(`[data-row="${i}"], [data-num="${i}"]`), { autoAlpha: 0, x: m.rise / 3 }, at + m.dur.fast);
    });
    tl.from(all("[data-list-note]"), { autoAlpha: 0 }, at0 + 5 * m.stagger * 1.6);
    onTimeline?.(tl);

  });

  const light = (id: string | null) => () => setActive(id);
  // A finger has no hover: on touch a part or row lights when tapped and focused, not on contact.
  const hover = (id: string | null) => (e: PointerEvent) => {
    if (e.pointerType !== "touch") setActive(id);
  };
  const [ax, ay] = iso(LENS[0], LENS[1]);
  const axisX = f(CX + ax);
  const listStyle = {
    "--v3-top": `${((Y0 - PITCH / 2) / VH) * 100}%`,
    "--v3-left": `${(COL / VW) * 100}%`,
    "--v3-height": `${((PARTS.length * PITCH) / VH) * 100}%`,
  } as CSSProperties;

  return (
    <figure ref={root} className={cx(s.root, className)}>
      <figcaption className={s.head}>
        <span className={cx(l.sm, s.title)}>{DRAWING.title}</span>
        <span className={s.note}>{DRAWING.note}</span>
        <span className={s.meta}>
          <span className={cx(ds.spec, s.view)}>{DRAWING.view}</span>
          {action}
        </span>
      </figcaption>

      <div className={s.field} data-field>
        <Frame />
        <div className={s.canvas}>
          <svg viewBox={`0 0 ${VW} ${VH}`} className={s.svg} role="img" aria-label={DRAWING.label} data-focus={active ? "" : undefined}>
            <g data-stack>
              {/* Behind the parts: it shows above the stack and below it, one line through every lens. */}
              <path d={`M${axisX} 2V${f(PLACED[4].at[1] + ay + 104)}`} className={s.axis} data-axis />
              {[...PLACED].reverse().map((p) => {
                const part = PARTS[p.i];
                return (
                  <g
                    key={part.id}
                    className={s.part}
                    data-layer={p.i}
                    data-active={active === part.id}
                    onPointerEnter={hover(part.id)}
                    onPointerLeave={hover(null)}
                  >
                    {p.i === 4 && (
                      <Solid box={CLIP} t={10} at={p.at}>
                        <rect x={65} y={-18} width={20} height={9} rx={4.5} className={s.detail} />
                      </Solid>
                    )}
                    {p.behind && (
                      <g transform={`translate(${p.at[0]} ${p.at[1]}) ${ISO}`} className={s.behind}>
                        {p.behind}
                      </g>
                    )}
                    <Solid box={p.box} t={p.t} at={p.at}>
                      {p.solids && <g className={s.solid}>{p.solids}</g>}
                      <g className={s.detail}>{p.detail}</g>
                    </Solid>
                  </g>
                );
              })}
            </g>

            <Views />

            {PLACED.map((p) => {
              const part = PARTS[p.i];
              const [x, y] = p.anchor;
              return (
                <g key={part.id} className={s.callout} data-callout={p.i} data-active={active === part.id}>
                  <path d={`M${x} ${y}H${COL - 10}`} className={s.leader} data-leader />
                  <circle cx={x} cy={y} r={3.5} className={s.dot} data-dot />
                  {/* On a phone the table moves below the drawing, so the number stands at the leader's end. */}
                  <text x={COL + 2} y={y + 9} className={s.phoneNum} data-num={p.i}>
                    {part.n}
                  </text>
                </g>
              );
            })}
          </svg>

          <div className={s.list} style={listStyle}>
            <div className={cx(ds.spec, s.listHead)} aria-hidden data-list-head>
              <span>No.</span>
              <span>Part</span>
            </div>
            <ol className={s.rows} aria-label={DRAWING.table.caption}>
              {PARTS.map((p, i) => (
                <li
                  key={p.id}
                  className={s.row}
                  data-row={i}
                  data-active={active === p.id}
                  tabIndex={0}
                  onPointerEnter={hover(p.id)}
                  onPointerLeave={hover(null)}
                  onFocus={light(p.id)}
                  onBlur={light(null)}
                >
                  <span className={cx(ds.spec, s.rowN)}>{p.n}</span>
                  <span className={s.rowText}>
                    <span className={s.rowName}>{p.name}</span>
                    <span className={s.rowNote}>{p.note}</span>
                  </span>
                </li>
              ))}
            </ol>
            <p className={s.listNote} data-list-note>
              {DRAWING.dims.map(([k, v]) => (
                <span key={k}>
                  <b>{k}</b> {v}
                </span>
              ))}
              <span className={s.listNoteRest}>{DRAWING.dimsNote}</span>
            </p>
          </div>
        </div>
      </div>

      {block && (
        <dl className={cx(ds.spec, s.block)}>
          {block.map(([k, v]) => (
            <div key={k} className={s.blockCell}>
              <dt>{k}</dt>
              <dd>{v}</dd>
            </div>
          ))}
        </dl>
      )}
    </figure>
  );
}

/**
 * The field's frame: registration marks in the corners, zone marks (1 to 6 across, A to D
 * down) in the band round the drawing, ticks where zones meet the edge, crosses inside.
 */
function Frame() {
  const cols = ["1", "2", "3", "4", "5", "6"];
  const rows = ["A", "B", "C", "D"];
  const at = (k: number, n: number) => `${(k / n) * 100}%`;
  return (
    <div className={s.frame} aria-hidden>
      {(["tl", "tr", "bl", "br"] as const).map((c) => (
        <svg key={c} viewBox="0 0 24 24" className={cx(s.reg, s[c])} data-reg>
          <circle cx={12} cy={12} r={5.5} />
          <path d="M12 0V24M0 12H24" />
        </svg>
      ))}
      <div className={s.zones}>
        <ol className={cx(ds.spec, s.zonesX)}>
          {cols.map((n) => (
            <li key={n} data-zone>
              {n}
            </li>
          ))}
        </ol>
        <ol className={cx(ds.spec, s.zonesY)}>
          {rows.map((n) => (
            <li key={n} data-zone>
              {n}
            </li>
          ))}
        </ol>
        {cols.slice(1).map((n, k) => (
          <span key={`x${n}`} className={s.tickX} style={{ left: at(k + 1, cols.length) }} data-zone />
        ))}
        {rows.slice(1).map((n, j) => (
          <span key={`y${n}`} className={s.tickY} style={{ top: at(j + 1, rows.length) }} data-zone />
        ))}
        {cols.slice(1).flatMap((c, k) =>
          rows.slice(1).map((r, j) => (
            <span key={`${c}${r}`} className={s.cross} style={{ left: at(k + 1, cols.length), top: at(j + 1, rows.length) }} data-zone />
          )),
        )}
      </div>
    </div>
  );
}
