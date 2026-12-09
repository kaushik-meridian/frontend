"use client";

import { useState } from "react";
import t from "./type.module.css";

export type AxisStop = { width: number; name: string; use: string; tokens: string[] };

const MIN = 62;
const MAX = 125;
const pos = (v: number) => ((v - MIN) / (MAX - MIN)) * 100;

/** Archivo's width axis, live: drag from 62 to 125, or jump to one of the four settings. */
export function WidthAxis({ stops, headline, text }: { stops: AxisStop[]; headline: string; text: string }) {
  const [w, setW] = useState(MAX);
  const stop = stops.find((s) => s.width === w);
  const lowest = Math.min(...stops.map((s) => s.width));

  return (
    <div className={t.axis}>
      <div className={t.axisTop}>
        <div className={t.axisValue} aria-live="polite">
          {w}
          <span>%</span>
        </div>
        <div className={t.axisRole}>
          {stop ? (
            <>
              <span className={t.axisRoleName}>{stop.name}</span>
              <span>{stop.use}</span>
            </>
          ) : (
            <>
              <span className={t.axisRoleName}>{w < lowest ? "Outside the system" : "Between settings"}</span>
              <span>Archivo goes this {w < lowest ? "narrow" : "way"}; Meridian does not. Use one of the four widths below the track.</span>
            </>
          )}
        </div>
      </div>

      <p className={t.axisHead} style={{ fontStretch: `${w}%` }}>
        {headline}
      </p>
      <p className={t.axisText} style={{ fontStretch: `${w}%` }}>
        {text}
      </p>

      <div className={t.track}>
        <div className={t.trackRail} aria-hidden>
          <i className={t.trackUnused} style={{ width: `${pos(lowest)}%` }} />
          {stops.map((s) => (
            <i key={s.width} className={t.trackTick} style={{ left: `${pos(s.width)}%` }} />
          ))}
        </div>
        <input
          className={t.range}
          type="range"
          min={MIN}
          max={MAX}
          step={1}
          value={w}
          onChange={(e) => setW(Number(e.target.value))}
          aria-label="Archivo width, in percent"
          aria-valuetext={stop ? `${w}%, ${stop.name}` : `${w}%`}
        />
        <div className={t.stops}>
          <span className={t.stopEnd} style={{ left: 0 }}>
            {MIN}
          </span>
          {stops.map((s) => (
            <button
              key={s.width}
              type="button"
              className={t.stop}
              data-on={s.width === w || undefined}
              style={{ left: `${pos(s.width)}%` }}
              onClick={() => setW(s.width)}
            >
              <b>{s.width}</b>
              <span>{s.name}</span>
            </button>
          ))}
        </div>
      </div>
    </div>
  );
}
