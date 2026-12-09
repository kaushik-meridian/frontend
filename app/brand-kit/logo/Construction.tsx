import type { ReactNode } from "react";
import { LINE, OUTER } from "./mark";
import c from "./logo.module.css";

/*
 * The mark's construction, drawn at 16 px to the unit (D = 320 px).
 * Every number on the drawing is read from the same grid the artwork uses.
 */

const S = 16; // px per unit
const OX = 352; // artwork origin
const OY = 92;
const X = (u: number) => OX + u * S;
const Y = (u: number) => OY + u * S;
const KEY_MEET = 14 - Math.sqrt(96); // where the keyline meets the circle

/** A dimension line with 45° ticks, in the drafting manner. */
function Dim({ x1, y1, x2, y2 }: { x1: number; y1: number; x2: number; y2: number }) {
  const t = 5;
  return (
    <g className={c.dim}>
      <line x1={x1} y1={y1} x2={x2} y2={y2} />
      <line x1={x1 - t} y1={y1 + t} x2={x1 + t} y2={y1 - t} />
      <line x1={x2 - t} y1={y2 + t} x2={x2 + t} y2={y2 - t} />
    </g>
  );
}

function Ext({ x1, y1, x2, y2 }: { x1: number; y1: number; x2: number; y2: number }) {
  return <line className={c.ext} x1={x1} y1={y1} x2={x2} y2={y2} />;
}

function Label({ x, y, name, note, anchor = "start" }: { x: number; y: number; name: string; note?: string; anchor?: "start" | "end" | "middle" }) {
  return (
    <text x={x} y={y} textAnchor={anchor} className={c.dLabel}>
      <tspan>{name}</tspan>
      {note && (
        <tspan x={x} dy={18} className={c.dNote}>
          {note}
        </tspan>
      )}
    </text>
  );
}

export function MarkConstruction() {
  const grid: ReactNode[] = [];
  for (let u = -2; u <= 22; u++) grid.push(<line key={`v${u}`} x1={X(u)} y1={Y(-2)} x2={X(u)} y2={Y(30)} className={u % 5 === 0 ? c.gridMajor : c.gridMinor} />);
  for (let u = -2; u <= 30; u++) grid.push(<line key={`h${u}`} x1={X(-2)} y1={Y(u)} x2={X(22)} y2={Y(u)} className={(u - 4) % 5 === 0 ? c.gridMajor : c.gridMinor} />);

  return (
    <svg viewBox="0 0 1024 640" className={c.construction} role="img" aria-label="Construction of the Meridian mark on a 20-unit grid">
      <g>{grid}</g>

      {/* The artwork, at 16 px to the unit. */}
      <g transform={`translate(${OX} ${OY}) scale(${S})`}>
        <path d={`${OUTER} ${LINE}`} fillRule="evenodd" className={c.cFill} />
        <path d={LINE} className={c.cLine} />
      </g>

      {/* Axes of symmetry. */}
      <line className={c.axis} x1={X(10)} y1={Y(-3.5)} x2={X(10)} y2={Y(31)} />
      <line className={c.axis} x1={X(-3)} y1={Y(14)} x2={X(23)} y2={Y(14)} />
      <circle cx={X(10)} cy={Y(14)} r={3.5} className={c.centre} />

      {/* D, under the drawing. */}
      <Ext x1={X(0)} y1={Y(14) + 8} x2={X(0)} y2={Y(31.6)} />
      <Ext x1={X(20)} y1={Y(14) + 8} x2={X(20)} y2={Y(31.6)} />
      <Dim x1={X(0)} y1={Y(31)} x2={X(20)} y2={Y(31)} />
      <Label x={X(10)} y={Y(31) + 30} anchor="middle" name="Circle Ø 20 units = D" />

      {/* Height of the artwork, left. */}
      <Ext x1={X(8) - 8} y1={Y(0)} x2={X(-4.6)} y2={Y(0)} />
      <Ext x1={X(8) - 8} y1={Y(28)} x2={X(-4.6)} y2={Y(28)} />
      <Dim x1={X(-4)} y1={Y(0)} x2={X(-4)} y2={Y(28)} />
      <Label x={X(-5)} y={Y(13.2)} anchor="end" name="Artwork 28 units" note="1.4 D tall, 1 D wide" />

      {/* Circle, left. */}
      <Ext x1={X(8) - 8} y1={Y(4)} x2={X(-1.6)} y2={Y(4)} />
      <Ext x1={X(8) - 8} y1={Y(24)} x2={X(-1.6)} y2={Y(24)} />
      <Dim x1={X(-1)} y1={Y(4)} x2={X(-1)} y2={Y(24)} />

      {/* Line width, above. */}
      <Ext x1={X(9)} y1={Y(1) - 6} x2={X(9)} y2={Y(-3.6)} />
      <Ext x1={X(11)} y1={Y(1) - 6} x2={X(11)} y2={Y(-3.6)} />
      <Dim x1={X(9)} y1={Y(-3)} x2={X(11)} y2={Y(-3)} />
      <Label x={X(12)} y={Y(-3) + 5} name="Noon line 2 units = 0.10 D" />

      {/* Keyline and overshoot, right. */}
      <Ext x1={X(12) + 8} y1={Y(0)} x2={X(24.6)} y2={Y(0)} />
      <Ext x1={X(11) + 8} y1={Y(1)} x2={X(24.6)} y2={Y(1)} />
      <Ext x1={X(12) + 10} y1={Y(4)} x2={X(24.6)} y2={Y(4)} />
      <Dim x1={X(24)} y1={Y(0)} x2={X(24)} y2={Y(1)} />
      <Dim x1={X(24)} y1={Y(1)} x2={X(24)} y2={Y(4)} />
      <Label x={X(25)} y={Y(0) - 10} name="Keyline 1 unit = 0.05 D" note="Holds the line where it leaves the circle" />
      <Label x={X(25)} y={Y(2.6)} name="Overshoot 3 units = 0.15 D" note="The line runs on past each pole" />

      {/* Where the keyline meets the circle. */}
      <line className={c.callout} x1={X(12)} y1={Y(KEY_MEET)} x2={X(24.6)} y2={Y(8.5)} />
      <circle cx={X(12)} cy={Y(KEY_MEET)} r={3.5} className={c.dot} />
      <Label x={X(25)} y={Y(8.5) + 5} name="Meets the circle at 4.20 units" note="14 − √96, from the centre" />

      {/* Centre. */}
      <line className={c.callout} x1={X(10)} y1={Y(14)} x2={X(24.6)} y2={Y(14)} />
      <Label x={X(25)} y={Y(14) + 5} name="Centre of circle and line" note="Symmetrical on both axes" />

      {/* Bottom pole, right. */}
      <Ext x1={X(12) + 10} y1={Y(24)} x2={X(24.6)} y2={Y(24)} />
      <Ext x1={X(11) + 8} y1={Y(27)} x2={X(24.6)} y2={Y(27)} />
      <Ext x1={X(12) + 8} y1={Y(28)} x2={X(24.6)} y2={Y(28)} />
      <Dim x1={X(24)} y1={Y(24)} x2={X(24)} y2={Y(27)} />
      <Dim x1={X(24)} y1={Y(27)} x2={X(24)} y2={Y(28)} />
      <Label x={X(25)} y={Y(25.8)} name="Same at the south pole" />
    </svg>
  );
}
