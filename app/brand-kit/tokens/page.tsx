import type { Metadata } from "next";
import type { CSSProperties, ReactNode } from "react";
import { Button, ds } from "../../_ds/components";
import { Code, Do, Dont, Note, Rules, Section, Shell, Sub } from "../_bk/bk";
import { contrast } from "../_bk/color";
import { hex } from "../colour/design-source";
import { Copy } from "./Copy";
import {
  BREAKPOINTS,
  COLOURS,
  DS_FILES,
  DURATIONS,
  EASINGS,
  ELEVATION,
  FILES,
  FONT_FAMILY,
  GROUPS,
  LIGHT_IN,
  RADII,
  RADIUS_USE,
  SPACING,
  SUMMARY,
  TYPE,
  type Check as CheckT,
  type ColourGroup,
  type ColourToken,
} from "./data";
import { MotionPlay } from "./MotionPlay";
import t from "./tokens.module.css";

export const metadata: Metadata = {
  title: "Tokens. Meridian brand guidelines",
};

const cx = (...c: (string | false | undefined)[]) => c.filter(Boolean).join(" ");

/* ---------- Small parts ---------- */

function Check({ c }: { c: CheckT }) {
  if (c.ok)
    return (
      <span className={t.ok} title="The same value in DESIGN.md, design-tokens.css and meridian.tokens.json">
        <svg width="16" height="16" viewBox="0 0 16 16" aria-hidden>
          <path d="M4 8.4 6.8 11 12 5.4" fill="none" stroke="currentColor" strokeWidth="1.6" strokeLinecap="round" strokeLinejoin="round" />
        </svg>
        <span className={t.srOnly}>Agrees in all three files</span>
      </span>
    );
  return (
    <span className={t.bad} title={c.diffs.join("\n")}>
      Differs
    </span>
  );
}

function Codes({ items }: { items: string[] }) {
  return (
    <span className={t.codes}>
      {items.map((x) => (
        <Copy key={x} text={x} />
      ))}
    </span>
  );
}

function Table({ head, children, cols }: { head: ReactNode[]; children: ReactNode; cols: string }) {
  return (
    <div className={t.table} style={{ "--cols": cols } as CSSProperties} role="table">
      <div className={cx(t.tr, t.th)} role="row">
        {head.map((h, i) => (
          <span key={i} role="columnheader">
            {h}
          </span>
        ))}
      </div>
      {children}
    </div>
  );
}

function Row({ children }: { children: ReactNode }) {
  return (
    <div className={t.tr} role="row">
      {children}
    </div>
  );
}

/* ---------- Colour ---------- */

const TEXT_ROLES = new Set(["ink", "ink-2", "ink-3", "on-indigo", "on-mark", "on-band", "on-error"]);
const LINE_ROLES = new Set(["rule", "rule-strong", "sheet-rule"]);
const BOTH = new Set(["indigo", "indigo-deep", "error"]);

function tailwind(c: ColourToken): string[] {
  if (c.group === "light") return [];
  if (TEXT_ROLES.has(c.name)) return [`text-${c.name}`];
  if (LINE_ROLES.has(c.name)) return [`border-${c.name}`];
  if (BOTH.has(c.name)) return [`bg-${c.name}`, `text-${c.name}`];
  if (c.group === "data") return [`fill-${c.name}`, `stroke-${c.name}`];
  return [`bg-${c.name}`];
}

function Swatch({ name, big = false }: { name: string; big?: boolean }) {
  return <i className={cx(t.sw, big && t.swBig)} style={{ background: `var(--color-${name})` }} />;
}

function ColourTable({ group }: { group: ColourGroup }) {
  const rows = COLOURS.filter((c) => c.group === group);
  const light = group === "light";
  return (
    <Table
      cols={light ? "1.25fr 0.7fr 1.35fr 1.3fr 1.05fr 40px" : "1.25fr 0.7fr 1.35fr 1.3fr 1.05fr 40px"}
      head={["Token", "Value", "CSS variable", light ? "Appears in" : "Tailwind", "JSON path", ""]}
    >
      {rows.map((c) => (
        <Row key={c.name}>
          <span className={t.tokenCell}>
            <Swatch name={c.name} />
            <b>{c.name}</b>
          </span>
          <span className={t.value}>{c.value}</span>
          <Codes items={[c.css]} />
          {light ? (
            <span className={t.muted}>
              {(LIGHT_IN[c.name] ?? []).length > 0 ? (
                <>
                  {(LIGHT_IN[c.name] ?? []).map((g) => (
                    <span key={g} className={t.ground}>
                      {g}
                    </span>
                  ))}
                </>
              ) : (
                <span className={t.ground}>WebGL rooms only</span>
              )}
            </span>
          ) : (
            <Codes items={tailwind(c)} />
          )}
          <Codes items={[c.json]} />
          <Check c={c.check} />
        </Row>
      ))}
    </Table>
  );
}

const valueOf = (name: string) => COLOURS.find((c) => c.name === name)?.value ?? "";

function Ramp({ scale }: { scale: "indigo" | "neutral" }) {
  const steps = COLOURS.filter((c) => c.group === "scales" && c.name.startsWith(`${scale}-`));
  const ok = steps.filter((s) => s.check.ok).length;
  return (
    <div className={t.rampBlock}>
      <div className={t.rampHead}>
        <span className={ds.titleMd}>{scale === "indigo" ? "Indigo" : "Neutral"}</span>
        <span className={t.rampCodes}>
          <Copy text={`--color-${scale}-{step}`} quiet />
          <Copy text={`bg-${scale}-{step}`} quiet />
          <Copy text={`color.${scale}-{step}`} quiet />
        </span>
        <span className={t.rampOk}>
          {ok} of {steps.length} agree
        </span>
      </div>
      <div className={t.ramp}>
        {steps.map((s) => {
          const light = contrast(s.value, valueOf("surface")) < contrast(s.value, valueOf("ink"));
          return (
            <div key={s.name} className={cx(t.step, !light && t.stepDark)} style={{ background: `var(${s.css})` }}>
              <span className={t.stepN}>{s.name.split("-")[1]}</span>
              <span className={t.stepHex}>{s.value}</span>
            </div>
          );
        })}
      </div>
    </div>
  );
}

function Summary() {
  const differ = SUMMARY.differ;
  return (
    <div className={t.summary}>
      <div className={t.summaryHead}>
        <p className={cx(ds.titleLg)}>Read from the files when this page was built</p>
        <p className={cx(ds.bodySm, t.muted)}>
          These tables are generated: <code>design-tokens.css</code> gives the CSS variables, <code>meridian.tokens.json</code> the JSON paths, and
          every value is checked against <code>DESIGN.md</code>. Nothing below is typed by hand.
        </p>
      </div>
      <div className={t.counts}>
        {SUMMARY.counts.map((c) => (
          <div key={c.label} className={t.count}>
            <span className={t.countN}>{c.n}</span>
            <span className={t.countL}>{c.label}</span>
          </div>
        ))}
      </div>
      <div className={t.summaryFoot}>
        {differ.length === 0 ? (
          <span className={t.sync}>
            All {SUMMARY.total} values agree across the three files
          </span>
        ) : (
          <span className={t.unsync}>
            {differ.length} of {SUMMARY.total} values differ. Fix DESIGN.md first, then export both files again.
          </span>
        )}
        <span className={t.muted}>Click any token name to copy it.</span>
      </div>
      {differ.length > 0 && (
        <ul className={t.diffs}>
          {differ.map((d) => (
            <li key={d.css}>
              <code>{d.css}</code> {d.check.diffs.join("; ")}
            </li>
          ))}
        </ul>
      )}
    </div>
  );
}

/* ---------- Type ---------- */

const SAMPLE: Record<string, string> = {
  "display-hero": "Build",
  "display-xl": "Anything",
  "display-lg": "Know first",
  "display-md": "One chat",
  "display-sm": "Indie gyms",
  numeral: "96",
  "title-lg": "Build positioning",
  "title-md": "Class booking",
  "body-lg": "Meridian takes a founder from one sentence to a launched product.",
  "body-md": "Demand is tested with real and synthetic customers.",
  "body-sm": "31 of the 40 asked for it first.",
  label: "Sample run on an example idea",
  button: "Start building",
  caption: "No account needed.",
  spec: "Build sheet 001, rev 2",
};

const CAP = 56;

function TypeRows() {
  return (
    <Table cols="2fr 1fr 1.35fr 1.55fr 40px" head={["Specimen", "Size, line, tracking, weight, width", "CSS variables", "Tailwind and JSON", ""]}>
      {TYPE.map((ty) => {
        const px = parseFloat(ty.size);
        const capped = px > CAP;
        const style: CSSProperties = {
          fontSize: capped ? CAP : `var(${ty.css})`,
          lineHeight: `var(${ty.css}--line-height)`,
          letterSpacing: `var(${ty.css}--letter-spacing)`,
          fontWeight: `var(${ty.css}--font-weight)` as CSSProperties["fontWeight"],
          fontStretch: `${ty.width}%`,
          fontVariantNumeric: ty.name === "spec" ? "tabular-nums" : undefined,
        };
        return (
          <Row key={ty.name}>
            <span className={t.typeCell}>
              <span className={t.typeName}>{ty.name}</span>
              <span className={cx(t.typeSample, px > 24 && t.typeOne)} style={style}>
                {SAMPLE[ty.name] ?? ty.name}
              </span>
              {capped && <span className={t.typeCap}>Shown at {Math.round((CAP / px) * 100)}% of {ty.size}</span>}
            </span>
            <span className={t.facts}>
              <span>
                <b>{ty.size}</b> / {ty.lineHeight}
              </span>
              <span>tracking {ty.tracking}</span>
              <span>
                weight {ty.weight}, width {ty.width}%
              </span>
            </span>
            <span className={t.stack}>
              <Copy text={ty.css} />
              <span className={t.subVars}>--line-height, --letter-spacing, --font-weight</span>
            </span>
            <span className={t.stack}>
              <Copy text={ty.width === 100 ? `text-${ty.name}` : `text-${ty.name} font-stretch-${ty.width}%`} />
              <Copy text={ty.json} />
            </span>
            <Check c={ty.check} />
          </Row>
        );
      })}
    </Table>
  );
}

/* ---------- Motion ---------- */

function Curve({ b }: { b: number[] }) {
  const [x1, y1, x2, y2] = b;
  const S = 64;
  const P = (x: number, y: number) => `${x * S} ${S - y * S}`;
  return (
    <svg className={t.curve} viewBox={`-6 -10 ${S + 12} ${S + 20}`} aria-hidden>
      <rect x={0} y={0} width={S} height={S} className={t.curveBox} />
      <line x1={0} y1={S} x2={x1 * S} y2={S - y1 * S} className={t.curveArm} />
      <line x1={S} y1={0} x2={x2 * S} y2={S - y2 * S} className={t.curveArm} />
      <path d={`M${P(0, 0)} C${P(x1, y1)} ${P(x2, y2)} ${P(1, 1)}`} className={t.curvePath} />
      <circle cx={x1 * S} cy={S - y1 * S} r={2.6} className={t.curveDot} />
      <circle cx={x2 * S} cy={S - y2 * S} r={2.6} className={t.curveDot} />
    </svg>
  );
}

/* ---------- Page ---------- */

export default function Page() {
  const maxSpace = Math.max(...SPACING.map((s) => parseFloat(s.value)));
  const logMax = Math.log10(Math.max(...DURATIONS.map((d) => d.ms ?? 1)));
  const logMin = Math.log10(Math.min(...DURATIONS.map((d) => d.ms ?? 1))) - 0.3;

  return (
    <Shell slug="tokens">
      {/* 12.1 */}
      <Section
        chapter="tokens"
        id="colour"
        lead="Every colour has one name, used the same way in CSS, Tailwind, design tools and DESIGN.md. Use the role names first; reach for a scale step only for states, dense product UI and charts."
      >
        <Summary />
        {GROUPS.filter((g) => g.id !== "scales").map((g) => (
          <Sub key={g.id} title={g.title} note={`${g.job}. ${g.place}.`}>
            {g.id === "light" && (
              <p className={cx(ds.bodySm, t.lede)}>
                There is no Tailwind class for a light colour on purpose: they are never a fill, a border or a word. Use the grounds, <code>{"<Ground kind=\"dawn\" />"}</code>{" "}
                and its siblings, which hold the only gradients they may appear in.
              </p>
            )}
            <ColourTable group={g.id} />
            {g.id === "data" && (
              <div className={t.scalesWrap}>
                <h3 className={ds.titleLg}>Scales</h3>
                <p className={cx(ds.bodySm, t.muted, t.scalesNote)}>
                  Eleven steps each, one hue. Hover and pressed states, selected rows, focus halos and sequential charts. The pattern is the same in every
                  format; swap in the step.
                </p>
                <Ramp scale="indigo" />
                <Ramp scale="neutral" />
              </div>
            )}
          </Sub>
        ))}
      </Section>

      {/* 12.2 */}
      <Section
        chapter="tokens"
        id="type"
        lead={
          <>
            Fifteen styles, one family. Each style is one size token with its line height, tracking and weight attached; width is the one value you set
            yourself, because CSS has no token for it. Family: <code>--font-brand</code>, which resolves to {FONT_FAMILY.split(",")[0].replace("var(--font-archivo)", "Archivo, loaded by next/font")}.
          </>
        }
      >
        <TypeRows />
        <Note title="Width">
          Display styles are set at 125% width, titles at 112%, reading text at 100% and spec at 85%. The JSON carries width in{" "}
          <code>$extensions.meridian.width</code>; in CSS write <code>font-stretch: 125%</code>, in Tailwind <code>font-stretch-125%</code>.
        </Note>
      </Section>

      {/* 12.3 */}
      <Section
        chapter="tokens"
        id="space"
        lead="A 4px base with named steps, two families of shape, five breakpoints and six levels of elevation, so nobody invents a shadow."
      >
        <Sub title="Spacing" note="Padding, margins and gaps. Inside product pieces use the small steps; between sections use section.">
          <Table cols="0.8fr 0.6fr 1.7fr 1.25fr 1.25fr 1fr 40px" head={["Token", "Value", "", "CSS variable", "Tailwind", "JSON path", ""]}>
            {SPACING.map((s) => (
              <Row key={s.name}>
                <b className={t.mono}>{s.name}</b>
                <span className={t.value}>{s.value}</span>
                <span className={t.barTrack}>
                  <i className={t.bar} style={{ width: `${(parseFloat(s.value) / maxSpace) * 100}%` }} />
                </span>
                <Codes items={[s.css]} />
                <Codes items={[`p-${s.name}`, `gap-${s.name}`]} />
                <Codes items={[s.json]} />
                <Check c={s.check} />
              </Row>
            ))}
          </Table>
        </Sub>

        <Sub title="Radius" note="Soft for everything a person touches; square for the physical world: sheets, the band, drawings and slides.">
          <Table cols="72px 0.7fr 0.55fr 1.7fr 1.2fr 0.95fr 1fr 40px" head={["", "Token", "Value", "Use", "CSS variable", "Tailwind", "JSON path", ""]}>
            {RADII.map((r) => (
              <Row key={r.name}>
                <span className={t.radiusBox} style={{ borderTopLeftRadius: `min(var(${r.css}), 40px)` }} />
                <b className={t.mono}>{r.name}</b>
                <span className={t.value}>{r.value}</span>
                <span className={cx(ds.caption)}>{RADIUS_USE[r.name] ?? ""}</span>
                <Codes items={[r.css]} />
                <Codes items={[`rounded-${r.name}`]} />
                <Codes items={[r.json]} />
                <Check c={r.check} />
              </Row>
            ))}
          </Table>
        </Sub>

        <Sub title="Breakpoints" note="Desktop is the reference layout. Phone has no token: it is everything below tablet, and it is not designed yet.">
          <Table cols="0.8fr 0.7fr 0.6fr 0.6fr 1.1fr 1.25fr 0.8fr 1fr 40px" head={["Name", "Min width", "Columns", "Gutter", "Margin", "CSS variable", "Tailwind", "JSON path", ""]}>
            {BREAKPOINTS.map((b) => (
              <Row key={b.name}>
                <b className={t.mono}>{b.name}</b>
                <span className={t.value}>{b.value}</span>
                <span className={t.value}>{b.columns}</span>
                <span className={t.value}>{b.gutter}</span>
                <span className={t.value}>{b.margin}</span>
                <Codes items={[b.css]} />
                <Codes items={[`${b.name}:`]} />
                <Codes items={[b.json]} />
                <Check c={b.check} />
              </Row>
            ))}
          </Table>
        </Sub>

        <Sub title="Elevation" note="Read from DESIGN.md's depth table. Each level except flat is a token in both exports.">
          <div className={t.elevation}>
            {ELEVATION.map((e) => (
              <figure key={e.level} className={t.elev}>
                <div className={t.elevStage}>
                  <span className={cx(t.elevPiece, t[`elev${e.level}`])}>{e.level}</span>
                </div>
                <figcaption>
                  <span className={t.elevTreat}>{e.treatment}</span>
                  <span className={t.muted}>{e.use}</span>
                  {e.level !== "Flat" && <code>--shadow-{e.level.toLowerCase()}</code>}
                </figcaption>
              </figure>
            ))}
          </div>
          <Note title="Names">
            <code>--shadow-hairline</code>, <code>--shadow-card</code>, <code>--shadow-lifted</code>, <code>--shadow-prompt</code> and{" "}
            <code>--shadow-glow</code> in CSS; Tailwind gets <code>shadow-card</code> and the JSON gets <code>shadow.card</code>.
          </Note>
        </Sub>
      </Section>

      {/* 12.4 */}
      <Section chapter="tokens" id="motion" lead="Six durations and three curves. Light moves slowly; the product moves precisely. Press play to see each token at work.">
        <Sub title="Duration" note="Bars are drawn on a log scale, so 80 milliseconds and 64 seconds fit one line.">
          <Table cols="0.8fr 0.6fr 1.9fr 1.3fr 1.6fr 1fr 40px" head={["Token", "Value", "Use", "CSS variable", "Tailwind", "JSON path", ""]}>
            {DURATIONS.map((d) => (
              <Row key={d.name}>
                <b className={t.mono}>{d.name}</b>
                <span className={t.value}>{d.value}</span>
                <span className={t.useCell}>
                  <span className={t.barTrack}>
                    <i className={t.bar} style={{ width: `${((Math.log10(d.ms ?? 1) - logMin) / (logMax - logMin)) * 100}%` }} />
                  </span>
                  <span className={ds.caption}>{d.use}</span>
                </span>
                <Codes items={[d.css]} />
                <Codes items={[`duration-(${d.css})`]} />
                <Codes items={[d.json]} />
                <Check c={d.check} />
              </Row>
            ))}
          </Table>
          <p className={cx(ds.caption, t.after)}>
            Tailwind v4 reads durations from its own <code>--transition-duration</code> names, so the Meridian durations are used as variables:{" "}
            <code>duration-(--duration-fast)</code>.
          </p>
        </Sub>

        <Sub title="Easing" note="Curves drawn from the values in the files: time runs left to right, progress bottom to top.">
          <Table cols="92px 0.8fr 1.5fr 1.4fr 1.2fr 0.9fr 1fr 40px" head={["", "Token", "Value", "Use", "CSS variable", "Tailwind", "JSON path", ""]}>
            {EASINGS.map((e) => (
              <Row key={e.name}>
                <Curve b={e.bezier ?? [0, 0, 1, 1]} />
                <b className={t.mono}>{e.name}</b>
                <span className={t.value}>{e.value}</span>
                <span className={ds.caption}>{e.use}</span>
                <Codes items={[e.css]} />
                <Codes items={[`ease-${e.name}`]} />
                <Codes items={[e.json]} />
                <Check c={e.check} />
              </Row>
            ))}
          </Table>
        </Sub>

        <div className={t.plays}>
          <MotionPlay
            label="Durations, on ease-standard"
            rows={DURATIONS.filter((d) => d.name !== "drift").map((d) => ({ name: d.name, duration: d.css, ease: "--ease-standard", note: d.value }))}
          />
          <MotionPlay
            label="Curves, over duration-scene"
            rows={EASINGS.map((e) => ({ name: e.name, duration: "--duration-scene", ease: e.css, note: e.use }))}
          />
        </div>
        <p className={cx(ds.caption, t.after)}>Drift (64 seconds) is left out of the demo; it moves gradients and bands, and you would wait a minute. With reduced motion on, the dots jump to the end.</p>
      </Section>

      {/* 12.5 */}
      <Section
        chapter="tokens"
        id="usage"
        lead="Three ways to reach the same values. Pick the one your file already uses; never mix a hex value into any of them."
      >
        <Sub title="The same piece, three ways" note="Each specimen below is rendered by the code under it. They match because they read the same tokens.">
          <div className={t.ways}>
            <Way
              title="CSS"
              note="CSS modules and plain CSS: read the variables."
              specimen={
                <div className={t.demoPanel}>
                  <h4 className={t.demoTitle}>Know your idea, before you build.</h4>
                  <p className={t.demoText}>Seven stages, one chat.</p>
                  <button type="button" className={t.demoButton}>
                    Start building
                  </button>
                </div>
              }
              code={`.panel {
  padding: var(--spacing-xl);
  border: 1px solid var(--color-rule);
  border-radius: var(--radius-xl);
  background: var(--color-surface);
}
.title {
  font-size: var(--text-display-sm);
  line-height: var(--text-display-sm--line-height);
  letter-spacing: var(--text-display-sm--letter-spacing);
  font-stretch: 125%;
}
.start {
  height: var(--spacing-xxl);
  padding: 0 var(--spacing-lg);
  border-radius: var(--radius-pill);
  background: var(--color-indigo);
  color: var(--color-on-indigo);
  font-size: var(--text-button);
  font-weight: var(--text-button--font-weight);
  transition: background var(--duration-fast) var(--ease-standard);
}
.start:active { background: var(--color-indigo-deep); }`}
            />
            <Way
              title="Tailwind"
              note="Tailwind v4 classes, generated from the same @theme."
              specimen={
                <div className="flex flex-col items-start gap-md rounded-xl border border-rule bg-surface p-xl">
                  <h4 className="m-0 text-display-sm font-stretch-125% text-ink">Know your idea, before you build.</h4>
                  <p className="m-0 text-body-sm text-ink-2">Seven stages, one chat.</p>
                  <button
                    type="button"
                    className="inline-flex h-xxl cursor-pointer items-center rounded-pill border-0 bg-indigo px-lg text-button text-on-indigo transition-colors duration-(--duration-fast) ease-standard active:bg-indigo-deep"
                  >
                    Start building
                  </button>
                </div>
              }
              code={`<div className="flex flex-col items-start gap-md
  rounded-xl border border-rule bg-surface p-xl">
  <h4 className="text-display-sm font-stretch-125% text-ink">
    Know your idea, before you build.
  </h4>
  <p className="text-body-sm text-ink-2">
    Seven stages, one chat.
  </p>
  <button className="inline-flex h-xxl items-center
    rounded-pill bg-indigo px-lg text-button text-on-indigo
    duration-(--duration-fast) ease-standard
    active:bg-indigo-deep">
    Start building
  </button>
</div>`}
            />
            <Way
              title="React"
              note="Components from app/_ds already carry the tokens."
              specimen={
                <div className={t.demoPanel}>
                  <h4 className={ds.dSm}>Know your idea, before you build.</h4>
                  <p className={cx(ds.bodySm, t.muted)}>Seven stages, one chat.</p>
                  <Button>Start building</Button>
                </div>
              }
              code={`import { Button, ds } from "@/app/_ds/components";
import s from "./panel.module.css";

export function StartPanel() {
  return (
    <div className={s.panel}>
      <h4 className={ds.dSm}>
        Know your idea, before you build.
      </h4>
      <p className={ds.bodySm}>
        Seven stages, one chat.
      </p>
      <Button>Start building</Button>
    </div>
  );
}`}
            />
          </div>
        </Sub>

        <Sub title="Names" note="One name per value. Only the prefix changes between formats.">
          <Table cols="0.7fr 1.3fr 1.6fr 1fr 1fr" head={["Kind", "CSS variable", "Tailwind", "JSON path", "In DESIGN.md"]}>
            {[
              ["Colour", "--color-{name}", "bg-{name} text-{name} border-{name}", "color.{name}", "{colors.name}"],
              ["Type", "--text-{name}", "text-{name} font-stretch-{width}%", "typography.{name}", "{typography.name}"],
              ["Space", "--spacing-{name}", "p-{name} m-{name} gap-{name} h-{name}", "spacing.{name}", "{spacing.name}"],
              ["Radius", "--radius-{name}", "rounded-{name}", "rounded.{name}", "{rounded.name}"],
              ["Duration", "--duration-{name}", "duration-(--duration-{name})", "duration.{name}", "Motion table"],
              ["Easing", "--ease-{name}", "ease-{name}", "cubicBezier.{name}", "Motion table"],
              ["Breakpoint", "--breakpoint-{name}", "{name}:", "breakpoint.{name}", "Breakpoints table"],
            ].map(([k, ...v]) => (
              <Row key={k}>
                <b>{k}</b>
                {v.map((x, i) => (
                  <span key={i} className={t.mono}>
                    {x}
                  </span>
                ))}
              </Row>
            ))}
          </Table>
        </Sub>

        <Sub title="Rules for code" note="What a reviewer checks first.">
          <Rules cols={4}>
            <Do note="Name the role. The value can change; the job will not.">
              <code className={t.ruleCode}>color: var(--color-ink-2);</code>
            </Do>
            <Dont note="A hex in code is a second source of truth.">
              <code className={t.ruleCode}>color: {hex("ink-2").toLowerCase()};</code>
            </Dont>
            <Do note="Arbitrary values only when they point at a token.">
              <code className={t.ruleCode}>duration-(--duration-fast)</code>
            </Do>
            <Dont note="Tailwind's default palette is not Meridian's.">
              <code className={t.ruleCode}>bg-blue-600 rounded-2xl</code>
            </Dont>
          </Rules>
        </Sub>

        <Sub title="For design tools and agents" note="The JSON follows the W3C design tokens format; DESIGN.md refers to tokens in braces.">
          <div className={t.twoCode}>
            <Code>{`// meridian.tokens.json
{
  "color": {
    "indigo": { "$type": "color", "$value": "${hex("indigo").toLowerCase()}" }
  },
  "typography": {
    "display-xl": {
      "$type": "typography",
      "$value": { "fontSize": "112px", "lineHeight": 0.96, … },
      "$extensions": { "meridian": { "width": 125 } }
    }
  }
}`}</Code>
            <Code>{`<!-- DESIGN.md -->
button-primary:
  backgroundColor: "{colors.indigo}"
  textColor: "{colors.on-indigo}"
  typography: "{typography.button}"
  rounded: "{rounded.pill}"

In prose, write the token, not the value:
"Ink 2 ({colors.ink-2}) for secondary text."`}</Code>
          </div>
        </Sub>
      </Section>

      {/* 12.6 */}
      <Section
        chapter="tokens"
        id="files"
        lead="One source, two exports, one component kit. Values change in DESIGN.md first; everything else is generated from it or built on it."
      >
        <div className={t.flow}>
          <div className={cx(t.node, t.nodeSource)}>
            <span className={t.nodeName}>DESIGN.md</span>
            <span className={t.nodeNote}>The source of truth</span>
          </div>
          <div className={t.arrow}>
            <span>export_tokens</span>
          </div>
          <div className={t.nodePair}>
            <div className={t.node}>
              <span className={t.nodeName}>design-tokens.css</span>
              <span className={t.nodeNote}>CSS variables and Tailwind</span>
            </div>
            <div className={t.node}>
              <span className={t.nodeName}>meridian.tokens.json</span>
              <span className={t.nodeNote}>Figma and design tools</span>
            </div>
          </div>
          <div className={t.arrow}>
            <span>import</span>
          </div>
          <div className={t.node}>
            <span className={t.nodeName}>app/_ds</span>
            <span className={t.nodeNote}>React components</span>
          </div>
          <div className={t.arrow}>
            <span>compose</span>
          </div>
          <div className={cx(t.node, t.nodeEnd)}>
            <span className={t.nodeName}>Every surface</span>
            <span className={t.nodeNote}>Site, product, slides, documents</span>
          </div>
        </div>

        <Sub title="The files" note="Where each lives and what it is for.">
          <Table cols="1.05fr 1.5fr 2fr 1.35fr 0.8fr" head={["File", "Path", "What it is for", "Who edits it", "Read now"]}>
            {FILES.map((f) => (
              <Row key={f.name}>
                <span className={t.stack}>
                  <b>{f.name}</b>
                  <span className={ds.caption}>{f.format}</span>
                </span>
                <Codes items={[f.where]} />
                <span className={ds.bodySm}>{f.role}</span>
                <span className={cx(ds.bodySm, t.muted)}>{f.who}</span>
                <span className={f.found ? t.value : t.warn}>{f.found ? f.stat : "Not found"}</span>
              </Row>
            ))}
            <Row>
              <span className={t.stack}>
                <b>app/_ds/</b>
                <span className={ds.caption}>React and CSS modules</span>
              </span>
              <Codes items={["frontend/app/_ds/"]} />
              <span className={ds.bodySm}>The components every surface is built from, using only the tokens above.</span>
              <span className={cx(ds.bodySm, t.muted)}>Engineers; new pieces start in DESIGN.md.</span>
              <span className={t.value}>{DS_FILES.reduce((n, f) => n + f.exports.length, 0)} exports</span>
            </Row>
          </Table>
        </Sub>

        <Sub title="What app/_ds exports today" note="Listed from the files themselves, so it stays current as the kit grows.">
          <div className={t.exports}>
            {DS_FILES.map((f) => (
              <div key={f.file} className={t.exportFile}>
                <span className={t.exportName}>{f.file}</span>
                <span className={t.exportList}>
                  {f.exports.map((e) => (
                    <code key={e}>{e}</code>
                  ))}
                </span>
              </div>
            ))}
          </div>
        </Sub>

        <Sub title="Changing a value" note="The order matters: the files below DESIGN.md are outputs.">
          <ol className={t.steps}>
            {[
              ["Edit DESIGN.md", "Change the value in the YAML front matter, and its prose and tables, in one commit."],
              ["Export again", "Run getdesign.md's export_tokens for Tailwind v4 and for DTCG; replace both files whole."],
              ["Check this page", "Every row above is compared on each build. A red “Differs” means a file was edited by hand or not exported."],
              ["Measure new colours", "Any new pair of text and ground gets its contrast measured before it is used."],
            ].map(([h, d], i) => (
              <li key={h}>
                <span className={t.stepNum}>{i + 1}</span>
                <span className={ds.titleMd}>{h}</span>
                <span className={cx(ds.bodySm, t.muted)}>{d}</span>
              </li>
            ))}
          </ol>
        </Sub>
      </Section>
    </Shell>
  );
}

function Way({ title, note, specimen, code }: { title: string; note: string; specimen: ReactNode; code: string }) {
  return (
    <div className={t.way}>
      <div className={t.wayHead}>
        <span className={ds.titleMd}>{title}</span>
        <span className={cx(ds.caption)}>{note}</span>
      </div>
      <div className={t.wayStage}>{specimen}</div>
      <Code>{code}</Code>
    </div>
  );
}
