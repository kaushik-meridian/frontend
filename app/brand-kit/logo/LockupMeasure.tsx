"use client";

import { useEffect, useRef, useState } from "react";
import { LogoMark } from "./mark";
import m from "./mark.module.css";
import c from "./logo.module.css";

/*
 * The horizontal lockup at 104 px type, with its guides. The word's width is
 * measured in the browser once Archivo has loaded, so the figure is exact for
 * the font that is actually set.
 */

const D = 0.95; // mark diameter, em of the type size
const CAP = 0.686; // Archivo cap height, em (OS/2 sCapHeight 686 of 1000)
const CAP_TOP = (D - CAP) / 2;
const GAP = D / 2;

export function LockupMeasure() {
  const word = useRef<HTMLSpanElement>(null);
  const [w, setW] = useState<number | null>(null);

  useEffect(() => {
    let live = true;
    const measure = () => {
      const el = word.current;
      if (!el || !live) return;
      const size = parseFloat(getComputedStyle(el).fontSize);
      setW(el.getBoundingClientRect().width / size);
    };
    document.fonts.ready.then(measure);
    window.addEventListener("resize", measure);
    return () => {
      live = false;
      window.removeEventListener("resize", measure);
    };
  }, []);

  const total = w === null ? null : D + GAP + w;
  const fmt = (n: number | null, unit: string) => (n === null ? "measuring" : `${n.toFixed(2)} ${unit}`);

  return (
    <div className={c.lm}>
      <div className={c.lmBox}>
        {/* Horizontal guides: circle, capitals, baseline. */}
        <i className={c.gH} style={{ top: 0 }} />
        <i className={`${c.gH} ${c.gCap}`} style={{ top: `${CAP_TOP}em` }} />
        <i className={`${c.gH} ${c.gCap}`} style={{ top: `${CAP_TOP + CAP}em` }} />
        <i className={c.gH} style={{ top: `${D}em` }} />
        {/* Vertical guides. */}
        <i className={c.gV} style={{ left: 0 }} />
        <i className={c.gV} style={{ left: `${D}em` }} />
        <i className={c.gV} style={{ left: `${D + GAP}em` }} />
        <i className={c.gV} style={{ right: 0 }} />

        <span className={m.lockup}>
          <LogoMark d={`${D}em`} inline />
          <span ref={word} className={m.word}>
            Meridian
          </span>
        </span>

        {/* Dimensions above. */}
        <span className={c.dimH} style={{ left: 0, width: `${D}em` }}>
          <b>D</b>
        </span>
        <span className={c.dimH} style={{ left: `${D}em`, width: `${GAP}em` }}>
          <b>½ D</b>
        </span>
        <span className={c.dimH} style={{ left: `${D + GAP}em`, right: 0 }}>
          <b>Word {w === null ? "" : `${(w / D).toFixed(2)} D`}</b>
        </span>

        {/* Dimensions right. */}
        <span className={c.dimV} style={{ top: `${CAP_TOP}em`, height: `${CAP}em` }}>
          <b>
            Cap height
            <br />
            {(CAP / D).toFixed(2)} D
          </b>
        </span>
        <span className={`${c.dimV} ${c.dimV2}`} style={{ top: 0, height: `${D}em` }}>
          <b>
            Circle
            <br />1 D
          </b>
        </span>
      </div>

      <dl className={c.lmRead}>
        <div>
          <dt>Type size</dt>
          <dd>1.05 D (the mark is 0.95 of it)</dd>
        </div>
        <div>
          <dt>Word, measured</dt>
          <dd>{fmt(w, "em")}</dd>
        </div>
        <div>
          <dt>Lockup, measured</dt>
          <dd>
            {fmt(total, "em")}
            {total !== null && ` = ${(total / D).toFixed(2)} D`}
          </dd>
        </div>
        <div>
          <dt>Proportion</dt>
          <dd>{total === null ? "measuring" : `${(total / D).toFixed(2)} to 1`}</dd>
        </div>
      </dl>
    </div>
  );
}
