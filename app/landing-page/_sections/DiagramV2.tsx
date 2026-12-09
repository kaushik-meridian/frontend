"use client";

import type { ReactNode } from "react";
import { PARTS } from "../_config/hardware";
import s from "./DiagramV2.module.css";

/*
 * The SafeGuard Lanyard, exploded: version 2 of the drawing in app/brand/Diagram.tsx,
 * which is left as it is (compare the two at /landing-page/diagram).
 *
 * Same projection and the same five layers. What is new, so it can move and be read
 * as a spec sheet:
 *   - every layer is its own group (data-layer, data-part), so the stack can open up;
 *   - every leader is one path, so it can be drawn (stroke) on scroll;
 *   - callouts are numbers in square tags; the words live in the table beside the
 *     drawing, whose rows share the parts' ids (hover or focus either to light both);
 *   - the layers' edges are spaced evenly and the axis runs through the lens.
 * Rules from DESIGN.md (Illustration): ink lines, 1.3 and 1.1, no colour in the drawing,
 * isometric at 30 degrees, callouts level in one column.
 */

const K = 0.866;
const H = 0.5;
const ISO = `matrix(${K} ${H} ${-K} ${H} 0 0)`;
const iso = (x: number, y: number): [number, number] => [(x - y) * K, (x + y) * H];

const W = 150;
const L = 230;
const [CXO, CYO] = iso(W / 2, L / 2);

const CX = 236;
const TOP = 44;
export const GAP = 122;
const SLAB = 9;
const TAG_X = 500;
const TAG_W = 34;
const TAG_H = 22;

type Layer = { box: { x: number; y: number; w: number; h: number; r: number }; extra?: ReactNode; under?: ReactNode };

const LAYERS: Layer[] = [
  {
    box: { x: 0, y: 0, w: W, h: L, r: 30 },
    extra: (
      <>
        <rect x={50} y={16} width={50} height={8} rx={4} />
        <circle cx={75} cy={64} r={22} />
        <circle cx={75} cy={196} r={5} />
      </>
    ),
  },
  {
    box: { x: 33, y: 28, w: 84, h: 78, r: 12 },
    extra: (
      <>
        <circle cx={75} cy={64} r={17} />
        <circle cx={75} cy={64} r={9} />
        <circle cx={104} cy={92} r={4} />
        <path d="M44 40h14M44 48h10" />
      </>
    ),
  },
  {
    box: { x: 14, y: 22, w: 122, h: 190, r: 14 },
    extra: (
      <>
        <rect x={50} y={92} width={50} height={50} rx={5} />
        <path d="M60 102h30M60 112h30M60 122h30M60 132h18" />
        <rect x={28} y={40} width={22} height={14} rx={2} />
        <rect x={100} y={40} width={18} height={26} rx={2} />
        <rect x={30} y={160} width={16} height={16} rx={2} />
        <path d="M70 172v14h10v-10h10v10h10v-10h10v18" />
      </>
    ),
  },
  {
    box: { x: 22, y: 96, w: 106, h: 96, r: 12 },
    extra: (
      <>
        <path d="M40 118h26M53 105v26" />
        <path d="M86 116h26M86 128h26M86 140h18" />
      </>
    ),
  },
  {
    box: { x: 0, y: 0, w: W, h: L, r: 30 },
    under: <rect x={55} y={-28} width={40} height={36} rx={10} />,
    extra: <rect x={30} y={70} width={90} height={110} rx={16} strokeDasharray="5 5" />,
  },
];

export function DiagramV2({ active, onActive, className }: { active?: string | null; onActive?: (id: string | null) => void; className?: string }) {
  const tx = CX - CXO;
  const [lx, ly] = iso(75, 64);
  const axisX = tx + lx;
  const y0 = TOP - CYO + 60 + ly;
  const y1 = TOP + (LAYERS.length - 1) * GAP - CYO + 60 + ly;
  const order = LAYERS.map((layer, i) => ({ layer, i })).reverse();

  return (
    <svg
      viewBox="0 0 560 760"
      className={[s.svg, className].filter(Boolean).join(" ")}
      role="img"
      aria-label="Exploded drawing of the SafeGuard Lanyard in five layers, numbered 01 to 05 from the front shell to the back shell and clip"
    >
      <path d={`M${axisX} ${y0 - 44}V${y1 + 40}`} className={s.axis} data-axis />

      {order.map(({ layer, i }) => {
        const part = PARTS[i];
        const { box } = layer;
        const ty = TOP + i * GAP - CYO + 60;
        return (
          <g
            key={part.id}
            className={s.layer}
            data-layer={i}
            data-part={part.id}
            data-active={active === part.id}
            onPointerEnter={() => onActive?.(part.id)}
            onPointerLeave={() => onActive?.(null)}
          >
            <g transform={`translate(${tx} ${ty + SLAB})`}>
              <g transform={ISO}>
                {layer.under}
                <rect x={box.x} y={box.y} width={box.w} height={box.h} rx={box.r} className={s.slab} />
              </g>
            </g>
            <g transform={`translate(${tx} ${ty})`}>
              <g transform={ISO}>
                {layer.under}
                <rect x={box.x} y={box.y} width={box.w} height={box.h} rx={box.r} className={s.face} />
                <g className={s.detail}>{layer.extra}</g>
              </g>
            </g>
          </g>
        );
      })}

      {/* Callouts: a level leader from each part's right corner to a numbered tag, all in one column. */}
      {LAYERS.map((layer, i) => {
        const part = PARTS[i];
        const { box } = layer;
        const ty = TOP + i * GAP - CYO + 60;
        const [ax, ay] = iso(box.x + box.w, box.y);
        const x = tx + ax;
        const y = ty + ay + SLAB / 2;
        return (
          <g key={part.id} className={s.callout} data-callout={i} data-part={part.id} data-active={active === part.id}>
            <path d={`M${x} ${y}H${TAG_X}`} className={s.leader} data-leader />
            <circle cx={x} cy={y} r={3.5} className={s.dot} data-dot />
            <g data-tag>
              <rect x={TAG_X} y={y - TAG_H / 2} width={TAG_W} height={TAG_H} className={s.tag} />
              <text x={TAG_X + TAG_W / 2} y={y + 4.5} textAnchor="middle" className={s.num}>
                {part.n}
              </text>
            </g>
          </g>
        );
      })}
    </svg>
  );
}
