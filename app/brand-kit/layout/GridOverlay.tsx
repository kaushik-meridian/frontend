"use client";

import { useState, type ReactNode } from "react";
import l from "./layout.module.css";

/**
 * Wraps a page composition (rendered on the server) and switches its grid
 * overlay on and off. The overlay itself is drawn inside the composition;
 * this only sets data attributes the CSS reads.
 */
export function GridOverlay({ caption, children }: { caption: ReactNode; children: ReactNode }) {
  const [cols, setCols] = useState(true);
  const [spans, setSpans] = useState(true);
  return (
    <div className={l.overlayHost} data-cols={cols ? "on" : "off"} data-spans={spans ? "on" : "off"}>
      <div className={l.toolbar}>
        <span className={l.toolbarCap}>{caption}</span>
        <div className={l.toggles} role="group" aria-label="Grid overlay">
          <Toggle on={cols} onClick={() => setCols((v) => !v)}>
            Columns
          </Toggle>
          <Toggle on={spans} onClick={() => setSpans((v) => !v)}>
            Spans
          </Toggle>
        </div>
      </div>
      {children}
    </div>
  );
}

function Toggle({ on, onClick, children }: { on: boolean; onClick: () => void; children: ReactNode }) {
  return (
    <button type="button" className={l.toggle} aria-pressed={on} onClick={onClick}>
      <i className={l.switch} aria-hidden />
      {children}
    </button>
  );
}
