"use client";

import { useRef } from "react";
import { cx } from "../_lib/dom";
import l from "../landing.module.css";
import { ProductCard, Prompt, useArrival, usePair, W } from "./pair/Pair";
import s from "./WhatWeDo.module.css";

/*
 * What we do: the page's one statement, set like a poster (after the client's pins 22 and 24:
 * very large type with real pieces of the product set among the words, never small, never empty).
 *
 * Three lines broken by hand where the sense breaks: who, from, to. The two things the sentence
 * names stand at the end of their lines, at real size, and run to the grid's right edge: the
 * prompt after "sentence", the product's card after "product." (pair/Pair.tsx).
 *
 * Nothing is tied to the scroll: the statement arrives once, in reading order (useArrival).
 *
 * Copy: PRODUCT.what (app/_brand/content.ts). The words are written out here because each one
 * is its own piece of the arrival; keep the two in step.
 */

export function WhatWeDo() {
  const root = useRef<HTMLElement>(null);
  const pair = usePair(root);
  useArrival(root, pair.arrived);

  return (
    <section ref={root} id="what" className={cx(l.section, s.section)} aria-labelledby="what-title">
      <div className={cx(l.wrap, s.inner)}>
        <h2 id="what-title" className={s.statement} data-statement>
          <span className={s.row}>
            <W>Meridian</W> <W>takes</W> <br className={s.brNarrow} />
            <W>a</W> <W>founder</W>
          </span>{" "}
          <span className={s.row} data-fill>
            <span className={s.rowText}>
              <W>from</W> <br className={s.brNarrow} />
              <W>one</W> <W>sentence</W>
            </span>{" "}
            <span className={s.fill}>
              <Prompt pair={pair} className={s.prompt} />
            </span>
          </span>{" "}
          <span className={s.row} data-fill>
            <span className={s.rowText}>
              <W>to</W> <W>a</W> <W>launched</W> <br className={s.brNarrow} />
              <W>product.</W>
            </span>{" "}
            <span className={s.fill}>
              <ProductCard pair={pair} className={s.hang} cardClassName={s.card} />
            </span>
          </span>
        </h2>
      </div>
    </section>
  );
}
