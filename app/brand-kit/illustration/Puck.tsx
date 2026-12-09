import type { ReactNode } from "react";

/*
 * An exploded drawing of an example device (a desk sensor), drawn for these
 * guidelines to show the method. It is not a Meridian product. Same manner as
 * the SafeGuard Lanyard drawing: each part drawn flat in its own plane,
 * projected isometrically, stacked on one dashed axis with equal gaps, called
 * out to one label column. Style comes from ds.drawing.
 */

const K = 0.866;
const H = 0.5;
const ISO = `matrix(${K} ${H} ${-K} ${H} 0 0)`;
/** A circle of radius r in the plane becomes an ellipse of these radii on screen. */
const RX = (r: number) => r * 1.2247;
const RY = (r: number) => r * 0.7071;

const CX = 250;
const TOP = 84;
const GAP = 116;
const LABEL_X = 500;

type Part = { name: string; note: string; r: number; h: number; detail?: ReactNode };

const ring = (n: number, rad: number, size: number) =>
  Array.from({ length: n }, (_, i) => {
    const a = (i / n) * Math.PI * 2;
    return <circle key={i} cx={Math.round(rad * Math.cos(a) * 100) / 100} cy={Math.round(rad * Math.sin(a) * 100) / 100} r={size} />;
  });

const PARTS: Part[] = [
  {
    name: "Top cover",
    note: "A grille over the sensor, a small window",
    r: 96,
    h: 12,
    detail: (
      <>
        {ring(20, 64, 3.4)}
        {ring(12, 46, 3.4)}
        <circle r={16} />
        <circle r={9} />
      </>
    ),
  },
  { name: "Light ring", note: "Diffuses one status light", r: 90, h: 5, detail: <circle r={68} /> },
  {
    name: "Main board",
    note: "Sensor, radio and controller",
    r: 86,
    h: 4,
    detail: (
      <>
        <rect x={-30} y={-26} width={40} height={40} rx={3} />
        <path d="M-22 -18h24M-22 -10h24M-22 -2h24M-22 6h14" />
        <circle cx={38} cy={30} r={10} />
        <circle cx={38} cy={30} r={4} />
        <rect x={20} y={-52} width={30} height={14} rx={2} />
        <path d="M10 -6h22l10 10v16M-10 14v22h40" />
        <rect x={-62} y={18} width={16} height={22} rx={2} />
      </>
    ),
  },
  {
    name: "Battery",
    note: "A coin cell, changed from below",
    r: 40,
    h: 12,
    detail: (
      <>
        <circle r={30} />
        <path d="M-8 0h16M0 -8v16" />
      </>
    ),
  },
  {
    name: "Base",
    note: "A magnet and a soft foot",
    r: 96,
    h: 16,
    detail: (
      <>
        <circle r={34} />
        <circle r={80} strokeDasharray="6 6" />
        <circle r={40} />
      </>
    ),
  },
];

function PartShape({ part, i }: { part: Part; i: number }) {
  const y = TOP + i * GAP;
  const rx = RX(part.r);
  const ry = RY(part.r);
  const side = `M${-rx} 0V${part.h}A${rx} ${ry} 0 0 0 ${rx} ${part.h}V0z`;
  const anchorX = CX + rx;
  const anchorY = y + part.h / 2;
  return (
    <g>
      <g transform={`translate(${CX} ${y})`}>
        <path d={side} className="slab" />
        <g transform={ISO}>
          <circle r={part.r} className="face" />
          <g className="detail">{part.detail}</g>
        </g>
      </g>
      <path d={`M${anchorX} ${anchorY}H${LABEL_X - 14}`} className="callout" />
      <circle cx={anchorX} cy={anchorY} r={3.5} className="dot" />
      <text x={LABEL_X} y={anchorY - 4} className="name">
        {part.name}
      </text>
      <text x={LABEL_X} y={anchorY + 15} className="note">
        {part.note}
      </text>
    </g>
  );
}

export function PuckDrawing({ className }: { className?: string }) {
  const y0 = TOP - 60;
  const y1 = TOP + (PARTS.length - 1) * GAP + 90;
  return (
    <svg viewBox="0 0 800 640" className={className} role="img" aria-label="Exploded drawing of an example desk sensor in five parts">
      <path d={`M${CX} ${y0}V${y1}`} className="axis" />
      {PARTS.map((part, i) => ({ part, i }))
        .reverse()
        .map(({ part, i }) => (
          <PartShape key={part.name} part={part} i={i} />
        ))}
    </svg>
  );
}

/** The four steps of the method, drawn small. */
export function MethodStep({ step, className }: { step: 1 | 2 | 3 | 4; className?: string }) {
  const disc = (y: number, r: number, h: number, withDetail = false) => {
    const rx = RX(r);
    const ry = RY(r);
    return (
      <g transform={`translate(110 ${y})`}>
        <path d={`M${-rx} 0V${h}A${rx} ${ry} 0 0 0 ${rx} ${h}V0z`} className="slab" />
        <g transform={ISO}>
          <circle r={r} className="face" />
          {withDetail && <g className="detail">{ring(10, r * 0.62, 2.2)}</g>}
        </g>
      </g>
    );
  };
  return (
    <svg viewBox="0 0 220 180" className={className} aria-hidden>
      {step === 1 && (
        <g transform="translate(110 90)">
          <circle r={56} className="face" />
          <g className="detail">
            {ring(12, 36, 3)}
            <circle r={10} />
          </g>
          <path d="M-56 70h112M-56 66v8M56 66v8" className="callout" />
        </g>
      )}
      {step === 2 && (
        <>
          <path d="M110 92 40 132M110 92l70 40M110 92V24" className="axis" />
          {disc(92, 50, 10, true)}
        </>
      )}
      {step === 3 && (
        <>
          <path d="M110 14V170" className="axis" />
          {disc(140, 44, 8)}
          {disc(92, 44, 8)}
          {disc(44, 44, 8)}
          <path d="M196 44v48M196 92v48M192 44h8M192 92h8M192 140h8" className="callout" />
        </>
      )}
      {step === 4 && (
        <>
          <path d="M70 14V170" className="axis" />
          <g transform="translate(-40 0)">
            {disc(140, 40, 8)}
            {disc(92, 40, 8)}
            {disc(44, 40, 8)}
          </g>
          {[44, 92, 140].map((y) => (
            <g key={y}>
              <path d={`M${70 + RX(40)} ${y + 4}H156`} className="callout" />
              <circle cx={70 + RX(40)} cy={y + 4} r={2.6} className="dot" />
              <path d={`M164 ${y}h40M164 ${y + 9}h28`} className="callout" />
            </g>
          ))}
        </>
      )}
    </svg>
  );
}
