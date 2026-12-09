"use client";

import { useState } from "react";
import { SAMPLE_RUN, STAGES, type Verdict } from "../_brand/content";
import s from "./ds.module.css";

const NEXT: Record<Verdict, Verdict> = { build: "defer", defer: "kill", kill: "build" };

/** The sample run's verdict list. Click a feature to change its verdict. */
export function VerdictPlayground() {
  const [rows, setRows] = useState(() => SAMPLE_RUN.features.map((f) => ({ ...f })));
  return (
    <ul className={s.verdicts}>
      {rows.map((r, i) => (
        <li key={r.feature} className={s.verdictRow}>
          <button
            type="button"
            className={s.verdictButton}
            onClick={() => setRows((all) => all.map((x, j) => (j === i ? { ...x, verdict: NEXT[x.verdict] } : x)))}
            aria-label={`${r.feature}: ${r.verdict}. Change verdict`}
          >
            <span className={s.feature}>
              {r.verdict === "build" && <mark className={s.build}>{r.feature}</mark>}
              {r.verdict === "defer" && (
                <span className={s.defer}>
                  <b>defer</b> {r.feature}
                </span>
              )}
              {r.verdict === "kill" && (
                <span className={s.kill}>
                  <b>kill</b> <s>{r.feature}</s>
                </span>
              )}
            </span>
          </button>
          <span className={s.reason}>{r.reason}</span>
        </li>
      ))}
    </ul>
  );
}

/** The seven stages. Click a stage to make it the current one. */
export function StagePlayground({ initial = 3 }: { initial?: number }) {
  const [current, setCurrent] = useState(initial);
  return (
    <ol className={s.stages}>
      {STAGES.map((st) => (
        <li key={st.n}>
          <button
            type="button"
            className={[s.stage, st.n < current && s.stageDone, st.n === current && s.stageNow].filter(Boolean).join(" ")}
            onClick={() => setCurrent(st.n)}
            aria-current={st.n === current ? "step" : undefined}
          >
            <span className={s.step}>{st.n < current ? "✓" : st.n}</span>
            <span>{st.n === current ? <mark className={s.build}>{st.name}</mark> : st.name}</span>
          </button>
        </li>
      ))}
    </ol>
  );
}
