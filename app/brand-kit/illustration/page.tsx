import type { Metadata } from "next";
import type { ReactNode } from "react";
import { SAMPLE_RUN } from "../../_brand/content";
import { ds, Drawing, Tag } from "../../_ds/components";
import { Chip, Do, Dont, Note, Rules, Section, Shell, SpecTable, Sub } from "../_bk/bk";
import { contrast } from "../_bk/color";
import { hex } from "../colour/design-source";
import { Architecture, Vocabulary } from "./Architecture";
import { BarChart, LineChart, RVD, StackedBar, StackLegend } from "./charts";
import { MethodStep, PuckDrawing } from "./Puck";
import c from "./illustration.module.css";

export const metadata: Metadata = {
  title: "Illustration and data. Meridian brand guidelines",
};

const cx = (...k: (string | false | undefined)[]) => k.filter(Boolean).join(" ");

/* ---------- 8.1 Line weights ---------- */

const WEIGHTS: { name: string; spec: string; use: string; sample: ReactNode }[] = [
  { name: "Outline", spec: "1.3 px, ink", use: "Faces and outer edges", sample: <rect x={6} y={6} width={84} height={22} /> },
  {
    name: "Detail",
    spec: "1.1 px, ink",
    use: "Parts drawn inside a face",
    sample: (
      <g className="detail">
        <path d="M8 10h40M8 17h56M8 24h30" />
        <circle cx={80} cy={17} r={7} />
      </g>
    ),
  },
  { name: "Assembly axis", spec: "1 px, ink 2, dashed 3 and 6", use: "The line parts travel along", sample: <path d="M4 17h88" className="axis" /> },
  {
    name: "Callout",
    spec: "1 px, ink, a 3.5 px dot",
    use: "From the part to its label",
    sample: (
      <>
        <path d="M10 17h80" className="callout" />
        <circle cx={10} cy={17} r={3.5} className="dot" />
      </>
    ),
  },
  {
    name: "Face and edge",
    spec: "White, and sheet rule",
    use: "The only two fills",
    sample: (
      <>
        <path d="M14 14h60l10 10H24z" className="slab" />
        <rect x={14} y={4} width={60} height={14} />
      </>
    ),
  },
];

/* ---------- small drawings for the do and don't cards ---------- */

function Cube({ face, sides, shadow, labels = "column" }: { face?: string; sides?: string; shadow?: boolean; labels?: "column" | "scattered" }) {
  return (
    <svg viewBox="0 0 220 150" className={cx(ds.drawing, c.cube)} aria-hidden>
      {shadow && <ellipse cx={86} cy={132} rx={60} ry={10} className={c.badShadow} />}
      <path d="M50 60 86 80V122L50 102z" className="slab" style={sides ? { fill: sides } : undefined} />
      <path d="M86 80 122 60V102L86 122z" className="slab" style={sides ? { fill: sides } : undefined} />
      <path d="M86 40 122 60 86 80 50 60z" className="face" style={face ? { fill: face } : { fill: "var(--color-surface)" }} />
      {labels === "column" ? (
        <>
          <path d="M104 50H156M122 82H156" className="callout" />
          <circle cx={104} cy={50} r={3} className="dot" />
          <circle cx={122} cy={82} r={3} className="dot" />
          <text x={162} y={54} className="note">
            Lid
          </text>
          <text x={162} y={86} className="note">
            Body
          </text>
        </>
      ) : (
        <>
          <path d="M70 52 30 24M104 100l40 30" className="callout" />
          <circle cx={70} cy={52} r={3} className="dot" />
          <circle cx={104} cy={100} r={3} className="dot" />
          <text x={6} y={20} className="note">
            Lid
          </text>
          <text x={148} y={142} className="note">
            Body
          </text>
        </>
      )}
    </svg>
  );
}

/* ---------- mini charts for chart rules ---------- */

function Mini({ kind }: { kind: string }) {
  const bars = [62, 34, 22, 12];
  return (
    <svg viewBox="0 0 220 130" className={c.mini} aria-hidden>
      {kind !== "dual" && kind !== "everypoint" && kind !== "stackclash" && (
        <>
          <path d="M30 14V118" className={c.mGrid} />
          <path d="M80 14V118M130 14V118M180 14V118" className={c.mGrid} />
          {bars.map((v, i) => {
            const len = kind === "truncated" ? (v - 10) * 2.9 : v * 2.4;
            const cls =
              kind === "focal"
                ? i === 0
                  ? c.m1
                  : c.mMuted
                : kind === "marks"
                  ? i % 2
                    ? c.mLilac
                    : c.mLime
                  : kind === "gradient"
                    ? c.mGrad
                    : c.m1;
            return (
              <g key={i}>
                <rect x={30} y={20 + i * 25} width={len} height={14} rx={kind === "gradient" ? 7 : 2} className={cls} />
                {kind === "labels" && (
                  <text x={36 + len} y={31 + i * 25} className={c.mText}>
                    {v}
                  </text>
                )}
              </g>
            );
          })}
          {kind === "truncated" && (
            <text x={30} y={128} className={c.mText}>
              Axis starts at 10
            </text>
          )}
          {kind === "gradient" && (
            <defs>
              <linearGradient id="bk-c-bad-gradient" x1="0" x2="1">
                <stop offset="0" style={{ stopColor: "var(--color-light-sky)" }} />
                <stop offset="1" style={{ stopColor: "var(--color-indigo)" }} />
              </linearGradient>
            </defs>
          )}
        </>
      )}
      {kind === "dual" && (
        <>
          <path d="M24 14V112H196V14" className={c.mAxis} />
          <path d="M28 96 70 70l40 10 40-40 42-20" className={c.mLine1} />
          <path d="M28 40l42 30 40-20 40 34 42 16" className={c.mLine2} />
          {[0, 1, 2].map((i) => (
            <g key={i}>
              <text x={18} y={20 + i * 44} textAnchor="end" className={c.mText}>
                {30 - i * 15}
              </text>
              <text x={202} y={20 + i * 44} className={c.mText}>
                {`${9 - i * 4}%`}
              </text>
            </g>
          ))}
        </>
      )}
      {kind === "everypoint" && (
        <>
          <path d="M20 112H200" className={c.mGrid} />
          <path d="M24 98 52 84l28 6 28-24 28 4 28-26 28-14" className={c.mLine1} />
          {[
            [24, 98, 12],
            [52, 84, 19],
            [80, 90, 16],
            [108, 66, 27],
            [136, 70, 25],
            [164, 44, 36],
            [192, 30, 42],
          ].map(([x, y, v]) => (
            <g key={x}>
              <circle cx={x} cy={y} r={3.5} className={c.mDot} />
              <text x={x} y={y - 8} textAnchor="middle" className={c.mText}>
                {v}
              </text>
            </g>
          ))}
        </>
      )}
      {kind === "stackclash" && (
        <>
          {[0, 1, 2].map((i) => (
            <g key={i}>
              <rect x={20} y={22 + i * 32} width={70 - i * 10} height={18} className={c.m1} />
              <rect x={90 - i * 10} y={22 + i * 32} width={50 + i * 6} height={18} className={c.m2} />
              <rect x={140 - i * 4} y={22 + i * 32} width={44} height={18} className={c.m3} />
            </g>
          ))}
        </>
      )}
    </svg>
  );
}

/* ---------- Page ---------- */

export default function Page() {
  return (
    <Shell slug="illustration">
      <Section
        chapter="illustration"
        id="drawings"
        lead="When Meridian shows a thing that is built, it draws it: ink on sheet or paper, five line weights, two fills and one label style. No colour inside a drawing, no rendering, no perspective."
      >
        <div className={c.sheetBoard}>
          <div className={c.lanyard}>
            <Drawing />
            <p className={c.drawCap}>SafeGuard Lanyard, exploded. A real product built with Meridian, drawn for its showcase.</p>
          </div>
          <div className={c.weights}>
            <h3 className={ds.titleMd}>The drawing kit</h3>
            <ul>
              {WEIGHTS.map((w) => (
                <li key={w.name}>
                  <svg viewBox="0 0 96 34" className={cx(ds.drawing, c.sample)} aria-hidden>
                    {w.sample}
                  </svg>
                  <span className={c.wText}>
                    <b>{w.name}</b>
                    <span>{w.spec}</span>
                    <span className={c.wUse}>{w.use}</span>
                  </span>
                </li>
              ))}
              <li>
                <span className={c.labelSample}>
                  <b>Main board</b>
                  <span>Detects an assault</span>
                </span>
                <span className={c.wText}>
                  <b>Label</b>
                  <span>Name in label, note in caption</span>
                  <span className={c.wUse}>Set at the end of each callout</span>
                </span>
              </li>
            </ul>
          </div>
        </div>
        <Rules cols={4}>
          <Do note="Ink on sheet or paper. White faces, sheet-rule edges, labels in one column." ground="sheet">
            <Cube />
          </Do>
          <Dont note="Colour inside a drawing. The orange belongs to the band beside it." ground="sheet">
            <Cube face="var(--color-band-orange)" sides="var(--color-indigo-200)" />
          </Dont>
          <Dont note="Shading, gradients and shadows. A drawing is flat; depth comes from the edge." ground="sheet">
            <Cube face="var(--color-neutral-200)" sides="var(--color-neutral-500)" shadow />
          </Dont>
          <Dont note="Labels scattered around the part. Callouts run level to one column." ground="sheet">
            <Cube labels="scattered" />
          </Dont>
        </Rules>
      </Section>

      <Section
        chapter="illustration"
        id="exploded"
        lead="An exploded view shows what a product is made of and the order it goes together. Every one is drawn the same way, so a founder's prototype and a partner's build sheet look like one family."
      >
        <div className={c.sheetBoard}>
          <div className={c.puck}>
            <div className={c.puckHead}>
              <Tag>Example</Tag>
              <span className={ds.caption}>A desk sensor, invented to show the method. Not a Meridian product.</span>
            </div>
            <PuckDrawing className={ds.drawing} />
          </div>
          <div className={c.weights}>
            <h3 className={ds.titleMd}>The rules</h3>
            <SpecTable
              compact
              rows={[
                ["Projection", "Isometric, 30°. Never perspective."],
                ["Order", "Assembly order, top to bottom"],
                ["Spacing", "Equal gaps between parts"],
                ["Axis", "One dashed line through every centre"],
                ["Edges", "Thickness in sheet rule, outlined"],
                ["Callouts", "Level, from the right edge of each part"],
                ["Labels", "One column, name then note"],
                ["Scale", "Parts keep their true proportion"],
              ]}
            />
          </div>
        </div>
        <Sub title="The method" note="Four steps, the same for a lanyard, a sensor or anything Armature Labs will build.">
          <div className={c.steps}>
            {(
              [
                [1, "Draw each part flat", "Top view, true shape, details in 1.1px."],
                [2, "Project at 30°", "Circles become ellipses; nothing tapers."],
                [3, "Stack on one axis", "In assembly order, with equal gaps."],
                [4, "Call out to one column", "Level lines, a dot on the part, name and note."],
              ] as [1 | 2 | 3 | 4, string, string][]
            ).map(([n, t, d]) => (
              <figure key={n} className={c.step}>
                <div className={c.stepStage}>
                  <MethodStep step={n} className={ds.drawing} />
                </div>
                <figcaption>
                  <span className={c.stepNum}>{n}</span>
                  <b>{t}</b>
                  <span>{d}</span>
                </figcaption>
              </figure>
            ))}
          </div>
        </Sub>
      </Section>

      <Section
        chapter="illustration"
        id="diagrams"
        lead="Diagrams explain how something works, in the same hand as the drawings: square boxes, thin flow lines, the set's icons, and one loop at most. This is how Meridian works, end to end."
      >
        <div className={c.paperBoard}>
          <Architecture />
        </div>
        <Sub title="Diagram vocabulary" note="Five parts make every diagram. If a diagram needs a sixth, it is two diagrams.">
          <Vocabulary />
        </Sub>
        <Note title="Reading order">
          Flow runs left to right, then top to bottom. Stage numbers sit above each box so the diagram and the product use the same names.
          Icons come from the set at 20px, in ink.
        </Note>
      </Section>

      <Section
        chapter="illustration"
        id="charts"
        lead="A Meridian chart says one thing, and its title says what. Indigo carries the series that matters; everything else recedes. Every chart here is an example, and says so."
      >
        <figure className={c.chartCard}>
          <header className={c.chartHead}>
            <div>
              <h3 className={ds.titleLg}>Revenue overtakes cost on day {RVD}</h3>
              <p className={c.chartSub}>Cumulative revenue and cost from the first day, in thousands of dollars</p>
            </div>
            <Tag>Example forecast</Tag>
          </header>
          <LineChart />
          <figcaption className={c.chartFoot}>Line chart to the Revenue Viability Date. The shaded part is after the date: the product pays for itself.</figcaption>
        </figure>

        <div className={c.chartGrid}>
          <figure className={c.chartCard}>
            <header className={c.chartHead}>
              <div>
                <h3 className={ds.titleMd}>Class booking is what they asked for</h3>
                <p className={c.chartSub}>People who asked for each feature, of {SAMPLE_RUN.asked}</p>
              </div>
              <Tag>Example</Tag>
            </header>
            <BarChart />
            <figcaption className={c.chartFoot}>Bar chart. The kept feature is indigo and carries the lime build mark on its name.</figcaption>
          </figure>
          <figure className={c.chartCard}>
            <header className={c.chartHead}>
              <div>
                <h3 className={ds.titleMd}>Most features wait or go</h3>
                <p className={c.chartSub}>Features by verdict, for three example ideas</p>
              </div>
              <Tag>Example</Tag>
            </header>
            <StackLegend />
            <div style={{ marginTop: 18 }}>
              <StackedBar />
            </div>
            <figcaption className={c.chartFoot}>Stacked bar. 2px gaps between segments; build first, kill last and quietest.</figcaption>
          </figure>
        </div>

        <div className={c.chartGrid}>
          <figure className={cx(c.chartCard, c.statCard)}>
            <header className={c.chartHead}>
              <span className={ds.label}>Revenue Viability Date</span>
              <Tag>Example forecast</Tag>
            </header>
            <div className={c.stat}>
              <span className={cx(ds.numeral, c.statNum)}>{RVD}</span>
              <span className={cx(ds.dSm, c.statUnit)}>days</span>
            </div>
            <p className={c.statLine}>From today to the day this example starts paying for itself.</p>
            <dl className={c.statRow}>
              <div>
                <dt>40</dt>
                <dd>People asked, real and synthetic</dd>
              </div>
              <div>
                <dt>31</dt>
                <dd>Asked for class booking first</dd>
              </div>
              <div>
                <dt>1 of 4</dt>
                <dd>Features kept for the first version</dd>
              </div>
            </dl>
            <figcaption className={c.chartFoot}>Big number. One numeral beats a chart when there is one thing to know.</figcaption>
          </figure>
          <figure className={c.chartCard}>
            <header className={c.chartHead}>
              <div>
                <h3 className={ds.titleMd}>Data colours, in order of use</h3>
                <p className={c.chartSub}>Each at least 3 to 1 on white. Text is never set in them. Values from DESIGN.md.</p>
              </div>
            </header>
            <ol className={c.order}>
              {(
                [
                  ["viz-1", "First, and the focal series"],
                  ["viz-2", "Second"],
                  ["viz-3", "Third"],
                  ["viz-4", "Fourth"],
                  ["viz-5", "Everything else: reference lines, other, kill"],
                ] as [string, string][]
              ).map(([t, use]) => (
                <li key={t}>
                  <Chip token={t} value={hex(t)} />
                  <span>{use}</span>
                  <b>{contrast(hex(t), hex("surface")).toFixed(1)}</b>
                </li>
              ))}
            </ol>
            <figcaption className={c.chartFoot}>
              Measured (OKLab ΔE): every pair stays 9 or more apart for deuteranopes, protanopes and tritanopes. The closest are rim deep beside
              olive for deuteranopes (9.2) and sky beside olive for tritanopes (9.0), so stacked segments keep a 2px gap. Sequential data uses
              indigo 200 to 800.
            </figcaption>
          </figure>
        </div>
      </Section>

      <Section
        chapter="illustration"
        id="chart-rules"
        lead="The anatomy every chart shares, and the mistakes that make a chart lie or look like someone else's."
      >
        <div className={c.anatomy}>
          <figure className={cx(c.chartCard, c.anatomyCard)}>
            <span className={c.pin} style={{ left: 10, top: 34 }}>
              1
            </span>
            <span className={c.pin} style={{ left: 10, top: 66 }}>
              2
            </span>
            <span className={c.pin} style={{ right: 10, top: 34 }}>
              6
            </span>
            <span className={c.pin} style={{ left: 196, top: 150 }}>
              3
            </span>
            <span className={c.pin} style={{ left: 270, top: 114 }}>
              4
            </span>
            <span className={c.pin} style={{ left: 10, bottom: 58 }}>
              5
            </span>
            <header className={c.chartHead}>
              <div>
                <h3 className={ds.titleMd}>Class booking is what they asked for</h3>
                <p className={c.chartSub}>People who asked for each feature, of {SAMPLE_RUN.asked}</p>
              </div>
              <Tag>Example</Tag>
            </header>
            <BarChart />
          </figure>
          <ol className={c.anatomyList}>
            {[
              ["Title says the finding", "A sentence, title md, not the name of the metric."],
              ["Subtitle says what and in what", "The measure, the unit and who was asked; caption, ink 2."],
              ["Direct labels", "Values at the bar end in label weight. The kept feature carries the lime mark."],
              ["Gridlines recede", "1px neutral 200, solid, never dashed; as few as the reader needs."],
              ["Axis text", "Caption in ink 2, tabular figures, whole numbers."],
              ["The example tag", "Any invented number says Example, top right, every time."],
            ].map(([t, d], i) => (
              <li key={t}>
                <span className={c.pinStatic}>{i + 1}</span>
                <span>
                  <b>{t}</b>
                  {d}
                </span>
              </li>
            ))}
          </ol>
        </div>

        <Rules cols={4}>
          <Do note="One focal series in indigo; the rest recede in indigo 200.">
            <Mini kind="focal" />
          </Do>
          <Do note="Label values at the bar end, and only where they help.">
            <Mini kind="labels" />
          </Do>
          <Dont note="Two y-axes. Two measures make two charts.">
            <Mini kind="dual" />
          </Dont>
          <Dont note="Bars that start above zero. Length must be honest.">
            <Mini kind="truncated" />
          </Dont>
          <Dont note="Lime or lilac as series colours. They mark decisions, never data.">
            <Mini kind="marks" />
          </Dont>
          <Dont note="Gradients, 3D and shadows on marks. Flat colour only.">
            <Mini kind="gradient" />
          </Dont>
          <Dont note="Stacked segments touching. Keep 2px of surface between every segment, so neighbours stay apart for colour-blind readers.">
            <Mini kind="stackclash" />
          </Dont>
          <Dont note="A number on every point. Label the end, the peak or the date.">
            <Mini kind="everypoint" />
          </Dont>
        </Rules>
      </Section>
    </Shell>
  );
}
