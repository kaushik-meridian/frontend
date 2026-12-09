"use client";

import { useCallback, useRef, useState, type KeyboardEvent, type PointerEvent, type ReactNode } from "react";
import { Ground } from "../../_ds/components";
import f from "./foundation.module.css";

/*
 * The brand idea as something you can move: drag the noon line and the
 * product (indigo) takes over the idea (dawn), or gives it back.
 */

export function NoonSplit({ before, after }: { before: ReactNode; after: ReactNode }) {
  const box = useRef<HTMLDivElement>(null);
  const [x, setX] = useState(50);
  const [drag, setDrag] = useState(false);

  const fromEvent = useCallback((clientX: number) => {
    const r = box.current?.getBoundingClientRect();
    if (!r) return;
    const p = ((clientX - r.left) / r.width) * 100;
    setX(Math.min(92, Math.max(8, p)));
  }, []);

  const down = (e: PointerEvent<HTMLDivElement>) => {
    e.currentTarget.setPointerCapture(e.pointerId);
    setDrag(true);
    fromEvent(e.clientX);
  };
  const move = (e: PointerEvent<HTMLDivElement>) => {
    if (drag) fromEvent(e.clientX);
  };
  const up = () => setDrag(false);
  const key = (e: KeyboardEvent<HTMLDivElement>) => {
    const step = e.shiftKey ? 10 : 2;
    if (e.key === "ArrowLeft") setX((v) => Math.max(8, v - step));
    else if (e.key === "ArrowRight") setX((v) => Math.min(92, v + step));
    else if (e.key === "Home") setX(8);
    else if (e.key === "End") setX(92);
    else return;
    e.preventDefault();
  };

  return (
    <div ref={box} className={f.split}>
      <Ground kind="dawn" grain className={f.splitLayer}>
        {before}
      </Ground>
      <Ground kind="noon" grain className={f.splitLayer} style={{ clipPath: `inset(0 0 0 ${x}%)` }}>
        {after}
      </Ground>
      <div
        className={f.splitLine}
        style={{ left: `${x}%` }}
        role="slider"
        tabIndex={0}
        aria-label="The noon line. Move it to turn the idea into the product"
        aria-valuemin={8}
        aria-valuemax={92}
        aria-valuenow={Math.round(x)}
        onKeyDown={key}
        onPointerDown={down}
        onPointerMove={move}
        onPointerUp={up}
        onPointerCancel={up}
      >
        <span className={f.splitHandle} aria-hidden>
          <svg width="22" height="12" viewBox="0 0 22 12">
            <path d="M6 1 1 6l5 5M16 1l5 5-5 5" fill="none" stroke="currentColor" strokeWidth="1.6" strokeLinecap="round" strokeLinejoin="round" />
          </svg>
        </span>
      </div>
    </div>
  );
}
