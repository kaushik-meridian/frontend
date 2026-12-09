"use client";

import { useEffect, useRef, useState } from "react";
import { LogoMark, SmallMark } from "./mark";
import m from "./mark.module.css";
import c from "./logo.module.css";

/* Drag to set the type size; the lockup and the mark are drawn at true size. */

const MIN_TYPE = 16;
const MIN_MARK = 16;

export function SizeTester() {
  const [size, setSize] = useState(21);
  const lock = useRef<HTMLSpanElement>(null);
  const [w, setW] = useState<number | null>(null);

  useEffect(() => {
    let live = true;
    document.fonts.ready.then(() => {
      if (live && lock.current) setW(lock.current.getBoundingClientRect().width);
    });
    return () => {
      live = false;
    };
  }, [size]);

  const ok = size >= MIN_TYPE;
  const markD = Math.round(size * 0.95 * 10) / 10;
  const markOk = size >= MIN_MARK;
  const small = size < 24;

  return (
    <div className={c.st}>
      <div className={c.stControls}>
        <label className={c.stLabel} htmlFor="logo-size">
          Type size <b>{size} px</b>
        </label>
        <input
          id="logo-size"
          type="range"
          min={10}
          max={48}
          step={1}
          value={size}
          onChange={(e) => setSize(Number(e.target.value))}
          className={c.stRange}
        />
        <div className={c.stScale} aria-hidden>
          <span>10</span>
          <span style={{ left: `${((MIN_TYPE - 10) / 38) * 100}%` }} className={c.stMin}>
            16 minimum
          </span>
          <span style={{ left: "100%" }}>48</span>
        </div>
      </div>

      <div className={c.stStages}>
        <figure className={c.stStage}>
          <div className={c.stArt}>
            <span ref={lock} className={m.lockup} style={{ fontSize: size }}>
              <LogoMark d="0.95em" inline />
              <span className={m.word}>Meridian</span>
            </span>
          </div>
          <figcaption className={c.stCap}>
            <span>
              Lockup {w === null ? "" : `${Math.round(w)} px wide`}, mark Ø {markD} px
            </span>
            <span className={ok ? c.pass : c.fail}>{ok ? "Meets the minimum" : "Too small: use the word alone, or go larger"}</span>
          </figcaption>
        </figure>
        <figure className={c.stStage}>
          <div className={c.stArt}>{small ? <SmallMark d={size} /> : <LogoMark d={size} />}</div>
          <figcaption className={c.stCap}>
            <span>
              Mark Ø {size} px, {small ? "small master (below 24 px)" : "master artwork"}
            </span>
            <span className={markOk ? c.pass : c.fail}>{markOk ? "Meets the minimum" : "Too small for the mark"}</span>
          </figcaption>
        </figure>
      </div>
    </div>
  );
}
