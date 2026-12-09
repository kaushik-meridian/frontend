import { EXAMPLE_IDEAS, SAMPLE_RUN } from "../../_brand/content";
import k from "./charts.module.css";

/*
 * Example charts for chapter 08, drawn as plain SVG from the data colours.
 * Every number here is invented for illustration and is labelled "Example"
 * wherever it is shown. Marks: bars at most 24px thick with a 4px rounded data
 * end, 2px lines, 8px end dots with a 2px surface ring, 1px gridlines.
 */

const f = (n: number) => String(Math.round(n * 100) / 100);

/** A horizontal bar from x0 with a 4px rounded right end and a square base. */
function hbar(x0: number, y: number, w: number, h: number, r = 4) {
  const rr = Math.min(r, w / 2, h / 2);
  return `M${f(x0)} ${f(y)}h${f(w - rr)}a${rr} ${rr} 0 0 1 ${rr} ${rr}v${f(h - 2 * rr)}a${rr} ${rr} 0 0 1 ${-rr} ${rr}h${f(-(w - rr))}z`;
}

/* ---------- Bar: who asked for what ---------- */

export const ASKED: { feature: string; n: number; kept?: boolean }[] = [
  { feature: SAMPLE_RUN.features[0].feature, n: 31, kept: true },
  { feature: SAMPLE_RUN.features[2].feature, n: 9 },
  { feature: SAMPLE_RUN.features[1].feature, n: 3 },
  { feature: SAMPLE_RUN.features[3].feature, n: 1 },
];

export function BarChart({ width = 460 }: { width?: number }) {
  const left = 0;
  const plot = width - 44;
  const max = 40;
  const x = (v: number) => left + (v / max) * plot;
  const row = 62;
  const top = 8;
  const h = top + ASKED.length * row + 26;
  return (
    <svg viewBox={`0 0 ${width} ${h}`} width="100%" className={k.svg} role="img" aria-label="Example bar chart: how many of 40 people asked for each feature">
      {[0, 10, 20, 30, 40].map((v) => (
        <g key={v}>
          <path d={`M${f(x(v))} ${top}V${h - 22}`} className={k.grid} />
          <text x={x(v)} y={h - 4} textAnchor={v === 0 ? "start" : v === 40 ? "end" : "middle"} className={k.axis}>
            {v}
          </text>
        </g>
      ))}
      {ASKED.map((r, i) => {
        const y = top + i * row;
        return (
          <g key={r.feature}>
            {r.kept && <rect x={-3} y={y + 3} width={r.feature.length * 7.35 + 6} height={19} className={k.lime} />}
            <text x={0} y={y + 17} className={k.rowLabel}>
              {r.feature}
            </text>
            <path d={hbar(x(0), y + 28, x(r.n) - x(0), 18)} className={r.kept ? k.s1 : k.sMuted}>
              <title>{`${r.feature}: ${r.n} of 40`}</title>
            </path>
            <text x={x(r.n) + 8} y={y + 42} className={k.value}>
              {r.n}
            </text>
          </g>
        );
      })}
    </svg>
  );
}

/* ---------- Line: cumulative revenue and cost, to the Revenue Viability Date ---------- */

const DAYS = Array.from({ length: 21 }, (_, i) => i * 7);
const cost = (d: number) => 6 + 0.09 * d;
const revenue = (d: number) => (d <= 14 ? 0 : 0.0021769 * (d - 14) ** 2);
export const RVD = SAMPLE_RUN.viabilityInDays;

export function LineChart({ width = 940, height = 340 }: { width?: number; height?: number }) {
  const pl = 44;
  const pr = 96;
  const pt = 44;
  const pb = 34;
  const maxD = 140;
  const maxV = 35;
  const X = (d: number) => pl + (d / maxD) * (width - pl - pr);
  const Y = (v: number) => pt + (1 - v / maxV) * (height - pt - pb);
  const line = (fn: (d: number) => number) => DAYS.map((d, i) => `${i ? "L" : "M"}${f(X(d))} ${f(Y(fn(d)))}`).join("");
  const rvdY = Y(cost(RVD));
  return (
    <svg viewBox={`0 0 ${width} ${height}`} width="100%" className={k.svg} role="img" aria-label="Example line chart: cumulative revenue overtakes cumulative cost on day 96, the Revenue Viability Date">
      <rect x={X(RVD)} y={pt} width={X(maxD) - X(RVD)} height={height - pt - pb} className={k.after} />
      {[0, 10, 20, 30].map((v) => (
        <g key={v}>
          <path d={`M${pl} ${f(Y(v))}H${f(X(maxD))}`} className={v === 0 ? k.base : k.grid} />
          <text x={pl - 10} y={Y(v) + 4} textAnchor="end" className={k.axis}>
            {v === 0 ? "0" : `${v}k`}
          </text>
        </g>
      ))}
      {[0, 30, 60, 90, 120].map((d) => (
        <text key={d} x={X(d)} y={height - 10} textAnchor={d === 0 ? "start" : "middle"} className={k.axis}>
          {d === 0 ? "Day 0" : d}
        </text>
      ))}
      <path d={line(cost)} className={k.line5} />
      <path d={line(revenue)} className={k.line1} />
      <path d={`M${f(X(RVD))} ${pt - 8}V${height - pb}`} className={k.marker} />
      <circle cx={X(RVD)} cy={rvdY} r={5} className={k.dot1}>
        <title>Day 96: revenue overtakes cost</title>
      </circle>
      <text x={X(RVD) + 10} y={pt - 22} className={k.callLabel}>
        Revenue Viability Date
      </text>
      <text x={X(RVD) + 10} y={pt - 6} className={k.axis}>
        Day {RVD}: revenue overtakes cost
      </text>
      <circle cx={X(maxD)} cy={Y(revenue(maxD))} r={4} className={k.dot1} />
      <circle cx={X(maxD)} cy={Y(cost(maxD))} r={4} className={k.dot5} />
      <text x={X(maxD) + 12} y={Y(revenue(maxD)) + 4} className={k.endLabel}>
        Revenue
      </text>
      <text x={X(maxD) + 12} y={Y(cost(maxD)) + 4} className={k.endLabel}>
        Cost
      </text>
    </svg>
  );
}

/* ---------- Stacked bar: features by verdict across three example ideas ---------- */

export const STACK: { idea: string; build: number; defer: number; kill: number }[] = [
  { idea: EXAMPLE_IDEAS[0], build: 1, defer: 2, kill: 1 },
  { idea: EXAMPLE_IDEAS[1], build: 3, defer: 2, kill: 4 },
  { idea: EXAMPLE_IDEAS[2], build: 2, defer: 3, kill: 2 },
];

export function StackedBar({ width = 460 }: { width?: number }) {
  const plot = width - 92;
  const unit = plot / 10;
  const row = 62;
  const top = 6;
  const h = top + STACK.length * row + 4;
  const gap = 2;
  return (
    <svg viewBox={`0 0 ${width} ${h}`} width="100%" className={k.svg} role="img" aria-label="Example stacked bar chart: features judged build, defer or kill for three example ideas">
      {STACK.map((r, i) => {
        const y = top + i * row;
        const parts = [
          { key: "build", n: r.build, cls: k.s1 },
          { key: "defer", n: r.defer, cls: k.s4 },
          { key: "kill", n: r.kill, cls: k.s5 },
        ];
        let x0 = 0;
        const total = r.build + r.defer + r.kill;
        return (
          <g key={r.idea}>
            <text x={0} y={y + 14} className={k.rowLabel}>
              {r.idea}
            </text>
            {parts.map((p, j) => {
              const w = p.n * unit - (j < parts.length - 1 ? gap : 0);
              const last = j === parts.length - 1;
              const d = last ? hbar(x0, y + 26, w, 20) : `M${f(x0)} ${y + 26}h${f(w)}v20h${f(-w)}z`;
              const el = (
                <path key={p.key} d={d} className={p.cls}>
                  <title>{`${r.idea}: ${p.n} ${p.key}`}</title>
                </path>
              );
              x0 += p.n * unit;
              return el;
            })}
            <text x={x0 + 10} y={y + 41} className={k.value}>
              {total} features
            </text>
          </g>
        );
      })}
    </svg>
  );
}

export function StackLegend() {
  return (
    <div className={k.legend}>
      <span>
        <i className={k.k1} /> Build
      </span>
      <span>
        <i className={k.k4} /> Defer
      </span>
      <span>
        <i className={k.k5} /> Kill
      </span>
    </div>
  );
}
