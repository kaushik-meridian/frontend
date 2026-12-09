import type { CSSProperties, ReactNode } from "react";
import { Frame } from "../_bk/bk";
import { row, sizeLine } from "./data";
import t from "./type.module.css";

/*
 * Token callouts for the hierarchy compositions: 1px indigo leaders from a
 * label lane to the type they name. Labels are always drawn at true size,
 * outside any scaled artboard, so they stay readable.
 */

function Meta({ token }: { token: string }) {
  const r = row(token);
  return (
    <>
      <code>{token}</code>
      <span>
        {sizeLine(r)}
        {r.weight !== 400 && ` · ${r.weight}`}
        {r.width !== 100 && ` · ${r.width}%`}
      </span>
    </>
  );
}

export type Pin = {
  token: string;
  /** Target point in artboard pixels: the left edge of the type, the middle of its first line. */
  x: number;
  y: number;
  /** Where the label sits, in artboard pixels, when it has to move away from a neighbour. */
  ly?: number;
};

/** An artboard (scaled with Frame) with a lane of token labels on its left. */
export function PinnedFrame({
  w,
  h,
  width,
  lane = 168,
  gap = 24,
  pins,
  label,
  className,
  children,
}: {
  w: number;
  h: number;
  /** Rendered width of the artboard. */
  width: number;
  lane?: number;
  gap?: number;
  pins: Pin[];
  label?: ReactNode;
  className?: string;
  children: ReactNode;
}) {
  const scale = width / w;
  const x0 = lane + gap;
  return (
    <div className={t.pinned} style={{ paddingLeft: x0 }}>
      <Frame w={w} h={h} scale={scale} label={label} className={className}>
        {children}
      </Frame>
      <svg className={t.leaders} width={x0 + width} height={h * scale} aria-hidden>
        {pins.map((p) => {
          const X = x0 + p.x * scale - 5;
          const Y = p.y * scale;
          const L = (p.ly ?? p.y) * scale;
          return (
            <g key={p.token + p.y}>
              <path d={`M${lane - 4} ${L}H${lane + gap / 2}L${X - 14} ${Y}H${X}`} />
              <circle cx={X} cy={Y} r={2.5} />
            </g>
          );
        })}
      </svg>
      {pins.map((p) => (
        <span key={p.token + p.y} className={t.laneLabel} style={{ top: (p.ly ?? p.y) * scale, width: lane - 12 }}>
          <Meta token={p.token} />
        </span>
      ))}
    </div>
  );
}

/** A callout on flowing content: wraps one element and labels it in the margin to its left or right. */
export function Callout({
  token,
  side = "left",
  top = "50%",
  reach,
  block = false,
  className,
  children,
}: {
  token: string;
  side?: "left" | "right";
  /** Middle of the first line, from the top of the element. */
  top?: number | string;
  /** Length of the leader, from the element's edge to the label. */
  reach: number;
  block?: boolean;
  className?: string;
  children: ReactNode;
}) {
  return (
    <div className={[block ? t.callBlock : t.call, className].filter(Boolean).join(" ")}>
      {children}
      <span className={side === "left" ? t.callL : t.callR} style={{ top, "--reach": `${reach}px` } as CSSProperties}>
        <span className={t.callLabel}>
          <Meta token={token} />
        </span>
        <i className={t.callLine} />
      </span>
    </div>
  );
}
