"use client";

import { useState } from "react";
import { STAGES } from "../_brand/content";
import s from "./kit.module.css";

/** The seven stages as one row of joined capsules, one open at a time. */
export function Capsules({ initial = 2 }: { initial?: number }) {
  const [open, setOpen] = useState(initial);
  return (
    <div className={s.caps}>
      {STAGES.map((stage, i) => {
        const isOpen = i === open;
        return (
          <button
            key={stage.n}
            type="button"
            className={`${s.cap} ${isOpen ? s.capOpen : ""}`}
            onClick={() => setOpen(i)}
            onMouseEnter={() => setOpen(i)}
            aria-expanded={isOpen}
          >
            <span className={s.capNum}>{stage.n}</span>
            <span className={s.capShort}>{stage.short}</span>
            <span className={s.capBody}>
              <span className={s.capStep}>Stage {stage.n} of 7</span>
              <span className={`${s.disp} ${s.capName}`}>{stage.name}</span>
              <span className={s.capLine}>{stage.line}</span>
            </span>
          </button>
        );
      })}
    </div>
  );
}
