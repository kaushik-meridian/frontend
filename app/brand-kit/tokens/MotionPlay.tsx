"use client";

import { useState } from "react";
import t from "./tokens.module.css";

type Row = { name: string; duration: string; ease: string; note: string };

/**
 * Each token, played. Durations run on the standard curve; curves run over
 * the scene duration. With reduced motion the dots jump to the end state.
 */
export function MotionPlay({ rows, label }: { rows: Row[]; label: string }) {
  const [on, setOn] = useState(false);
  return (
    <div className={t.play}>
      <div className={t.playHead}>
        <span className={t.playLabel}>{label}</span>
        <button type="button" className={t.playButton} onClick={() => setOn((v) => !v)} aria-pressed={on}>
          {on ? "Reset" : "Play"}
        </button>
      </div>
      <ul className={t.tracks}>
        {rows.map((r) => (
          <li key={r.name} className={t.trackRow}>
            <code>{r.name}</code>
            <span className={t.track}>
              <i
                className={`${t.dot} ${on ? t.dotOn : ""}`}
                style={{ transitionDuration: on ? `var(${r.duration})` : "var(--duration-fast)", transitionTimingFunction: `var(${r.ease})` }}
              />
            </span>
            <span className={t.trackNote}>{r.note}</span>
          </li>
        ))}
      </ul>
    </div>
  );
}
