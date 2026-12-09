import type { CSSProperties, ReactNode } from "react";
import { LINES, PRODUCT, SAMPLE_RUN } from "../../_brand/content";
import {
  Band,
  Bubble,
  Button,
  Card,
  Chat,
  DateReadout,
  Drawing,
  ds,
  Ground,
  NoonLine,
  PromptBar,
  SendButton,
  SpecTable as SheetTable,
  StageSteps,
  Tag,
  VerdictList,
  Wordmark,
} from "../../_ds/components";
import { BREAKPOINTS, CARD_PAD, GRID, RADII, RHYTHM, space, spanOf, type Breakpoint, type RhythmGround } from "./data";
import l from "./layout.module.css";

/*
 * The layout chapter's specimens. Every measured mark is placed from the same
 * value that lays the piece out (a token, or the grid data), so redlines are
 * exact by construction.
 */

export const cx = (...c: (string | false | undefined)[]) => c.filter(Boolean).join(" ");

const pct = (x: number, of: number = GRID.reference) => `${(x / of) * 100}%`;

const gridStyle: CSSProperties = {
  width: GRID.content,
  columnGap: GRID.gap,
  gridTemplateColumns: `repeat(${GRID.columns}, minmax(0, 1fr))`,
};

const col = (id: string): CSSProperties => {
  const s = spanOf(id);
  return { gridColumn: `${s.from} / ${s.to + 1}`, gridRow: s.rows ? `span ${s.rows}` : undefined };
};

const VERDICTS3 = SAMPLE_RUN.features.filter((_, i) => i !== 2);

/* ---------- Measuring marks ---------- */

export function Pill({ children, style, className }: { children: ReactNode; style?: CSSProperties; className?: string }) {
  return (
    <b className={cx(l.pill, className)} style={style}>
      {children}
    </b>
  );
}

/** A hatched zone: padding or a gap, shown at its true size. */
function Zone({ style, light = false }: { style: CSSProperties; light?: boolean }) {
  return <i className={cx(l.zone, light && l.zoneLight)} style={style} aria-hidden />;
}

/** A vertical gap of one spacing token, drawn as a hatched band with its value. */
function Gap({ token, side = "right", big = false }: { token: string; side?: "right" | "center"; big?: boolean }) {
  return (
    <i className={cx(l.gap, big && l.gapBig)} style={{ height: `var(--spacing-${token})` }} aria-hidden>
      <Pill className={side === "right" ? l.gapPillRight : l.gapPillCenter}>
        {space(token)} · {token}
      </Pill>
    </i>
  );
}

/** A horizontal dimension line in frame coordinates. */
function HDim({
  x,
  y,
  w,
  label,
  tone = "ink",
  pill = "center",
}: {
  x: number;
  y: number;
  w: number;
  label: ReactNode;
  tone?: "ink" | "white";
  pill?: "center" | "left" | "right";
}) {
  return (
    <div className={cx(l.hdim, tone === "white" && l.dimWhite)} style={{ left: x, top: y, width: w }} aria-hidden>
      <Pill className={cx(l.dimPill, pill === "left" && l.dimPillLeft, pill === "right" && l.dimPillRight)}>{label}</Pill>
    </div>
  );
}

/* ---------- 6.1 Grid: a real section with its grid ---------- */

function SpanTag({ id }: { id: string }) {
  const s = spanOf(id);
  return (
    <i className={l.spanTag} aria-hidden>
      Columns {s.from}–{s.to}
      {s.rows ? ", two rows" : ""}
    </i>
  );
}

export function GridPage() {
  return (
    <div className={l.gp}>
      <Ground kind="haze" grain className={l.fill} />
      <div className={l.gpInner} style={gridStyle}>
        <header className={l.gpNav}>
          <Wordmark size={22} />
          <nav className={l.gpLinks}>
            <span>How it works</span>
            <span>Showcases</span>
            <Button>Start</Button>
          </nav>
        </header>
        <h2 className={cx(ds.dLg, l.cell, l.gpHead)} style={col("headline")}>
          Seven stages, one chat.
          <SpanTag id="headline" />
        </h2>
        <p className={cx(ds.bodyLg, l.cell, l.gpLead)} style={col("lead")}>
          {PRODUCT.what} Astra carries your idea through each stage, and every feature gets a verdict before any code is written.
          <SpanTag id="lead" />
        </p>
        <div className={l.gpBento}>
          <div className={l.cell} style={col("tall")}>
            <Card className={l.fillCard}>
              <div className={l.cardHead}>
                <span className={ds.dSm}>{SAMPLE_RUN.idea}</span>
                <Tag>Sample run on an example idea</Tag>
              </div>
              <div className={l.gpStages}>
                <StageSteps current={3} />
              </div>
              <div className={l.gpChat}>
                <Chat>
                  <Bubble from="astra">I asked 40 gym owners, real and synthetic. 31 asked for class booking first.</Bubble>
                  <Bubble from="founder">Then that is the first version.</Bubble>
                </Chat>
              </div>
            </Card>
            <SpanTag id="tall" />
          </div>
          <div className={l.cell} style={col("side")}>
            <Card className={l.fillCard}>
              <span className={ds.label}>Example forecast</span>
              <div className={l.mt16}>
                <DateReadout compact />
              </div>
            </Card>
            <SpanTag id="side" />
          </div>
          <div className={l.cell} style={col("side")}>
            <Card className={l.fillCard}>
              <span className={ds.label}>Verdicts</span>
              <VerdictList rows={VERDICTS3} />
            </Card>
          </div>
        </div>
      </div>
      <div className={l.margins} aria-hidden>
        <i style={{ width: GRID.margin }} />
        <i style={{ width: GRID.margin }} />
      </div>
      <div className={l.cols} style={gridStyle} aria-hidden>
        {Array.from({ length: GRID.columns }, (_, i) => (
          <i key={i} />
        ))}
      </div>
    </div>
  );
}

/** The grid's numbers, drawn to the same scale as the page above it. */
export function GridRuler() {
  const { margin, column, gap, content, reference } = GRID;
  return (
    <div className={l.ruler} aria-hidden>
      <div className={l.rulerBar}>
        <span className={l.rulerMargin} style={{ width: pct(margin) }} />
        {Array.from({ length: GRID.columns }, (_, i) => (
          <span key={i} className={l.rulerCol} style={{ width: pct(column), marginLeft: i ? pct(gap) : 0 }}>
            {i + 1}
          </span>
        ))}
      </div>
      <div className={l.rulerDims}>
        <RDim x={0} w={margin} row={0} label={`${margin}`} />
        <RDim x={margin} w={column} row={0} label={`${column}`} />
        <RDim x={margin + column} w={gap} row={0} label={`${gap}`} tight />
        <RDim x={margin} w={content} row={1} label={`${content} content`} />
        <RDim x={0} w={reference} row={2} label={`${reference} screen`} />
      </div>
    </div>
  );
}

function RDim({ x, w, row, label, tight = false }: { x: number; w: number; row: number; label: string; tight?: boolean }) {
  return (
    <span className={cx(l.rdim, tight && l.rdimTight)} style={{ left: pct(x), width: pct(w), top: row * 30 }}>
      <b>{label}</b>
    </span>
  );
}

export function GridFacts() {
  const facts: [string, string][] = [
    [`${GRID.columns}`, "columns"],
    [`${GRID.column}`, "px per column at full width"],
    [`${GRID.gap}`, "px between columns"],
    [`${GRID.content}`, "px of content, at most"],
    [`${GRID.minMargin}`, `px margin at least; ${GRID.margin} at 1440`],
  ];
  return (
    <dl className={l.facts}>
      {facts.map(([n, t]) => (
        <div key={t}>
          <dt className={ds.dMd}>{n}</dt>
          <dd className={ds.bodySm}>{t}</dd>
        </div>
      ))}
    </dl>
  );
}

/** One row of the span chart: a 12-column bar with the given spans filled. */
function SpanBar({ spans, twoRows = false, bad = false }: { spans: { from: number; to: number; rows?: number }[]; twoRows?: boolean; bad?: boolean }) {
  return (
    <div className={cx(l.spanBar, twoRows && l.spanBarTall, bad && l.spanBad)} style={{ columnGap: 6 }}>
      {Array.from({ length: GRID.columns }, (_, i) => (
        <i key={i} className={l.spanBg} style={{ gridColumn: i + 1, gridRow: twoRows ? "1 / 3" : 1 }} />
      ))}
      {spans.map((s, i) => (
        <b
          key={i}
          className={l.spanFill}
          style={{ gridColumn: `${s.from} / ${s.to + 1}`, gridRow: twoRows ? (s.rows === 2 ? "1 / 3" : i === 1 ? 1 : 2) : 1 }}
        >
          {s.to - s.from + 1}
        </b>
      ))}
    </div>
  );
}

export function SpanChart() {
  const rows: { label: string; note: string; bar: ReactNode }[] = [
    { label: spanOf("headline").label, note: spanOf("headline").note, bar: <SpanBar spans={[spanOf("headline")]} /> },
    { label: spanOf("lead").label, note: spanOf("lead").note, bar: <SpanBar spans={[spanOf("lead")]} /> },
    {
      label: "Bento",
      note: "Seven and five, with one tile spanning two rows, so no two tiles are the same size.",
      bar: <SpanBar spans={[spanOf("tall"), spanOf("side"), spanOf("side")]} twoRows />,
    },
  ];
  return (
    <div className={l.spanChart}>
      {rows.map((r) => (
        <div key={r.label} className={l.spanRow}>
          <div>
            <span className={ds.titleMd}>{r.label}</span>
            <p className={cx(ds.bodySm, l.muted)}>{r.note}</p>
          </div>
          {r.bar}
        </div>
      ))}
      <div className={l.spanRow}>
        <div>
          <span className={ds.titleMd}>
            <b className={l.no}>Don’t</b> Three equal tiles
          </span>
          <p className={cx(ds.bodySm, l.muted)}>Four, four and four is a row of identical cards. Give one idea the larger span.</p>
        </div>
        <SpanBar
          spans={[
            { from: 1, to: 4 },
            { from: 5, to: 8 },
            { from: 9, to: 12 },
          ]}
          bad
        />
      </div>
    </div>
  );
}

/* Other grids: slides and build sheets */

export function SlideGrid() {
  return (
    <div className={l.slide}>
      <Ground kind="dawn" grain className={l.fill} />
      <div className={l.slideIn}>
        <Wordmark size={40} />
        <h3 className={ds.dXl}>{LINES.anIdea}</h3>
        <p className={cx(ds.bodyLg, l.slideSub)}>{LINES.validate}</p>
      </div>
      <div className={l.slideSafe} aria-hidden>
        <Pill className={l.framePillXl}>80 margin</Pill>
      </div>
    </div>
  );
}

const SHEET_ROWS: [string, string][] = [
  ["Validate", "Demand tested with real and synthetic customers"],
  ["Design", "A hardware prototype, drawn by Meridian"],
  ["Build", "Coming with Armature Labs"],
];

export function SheetGrid() {
  return (
    <div className={l.sheet}>
      <div className={cx(ds.spec, l.sheetTop)}>
        <span>Meridian × Armature Labs</span>
        <span>Hardware, from idea to unit</span>
        <span>Build sheet 001</span>
      </div>
      <div className={l.sheetBody}>
        <div className={l.sheetBand}>
          <Band word="Hardware" />
          <i className={l.sheetCol} aria-hidden>
            <Pill className={l.framePillL}>120</Pill>
          </i>
        </div>
        <div className={l.sheetText}>
          <Tag>Coming with Armature Labs</Tag>
          <h3 className={ds.dMd}>Ideas you can hold.</h3>
          <SheetTable rows={SHEET_ROWS} />
          <i className={l.sheetCol} aria-hidden>
            <Pill className={l.framePillL}>520 text column</Pill>
          </i>
        </div>
        <div className={l.sheetDraw}>
          <p className={ds.spec}>SafeGuard Lanyard, exploded</p>
          <Drawing />
          <i className={l.sheetCol} aria-hidden>
            <Pill className={l.framePillL}>The drawing takes the rest</Pill>
          </i>
        </div>
      </div>
    </div>
  );
}

/* ---------- 6.2 Breakpoints ---------- */

const BP_SCALE = 0.14;

function BpScreen({ bp }: { bp: Breakpoint }) {
  const [w, h] = bp.screen;
  const s = BP_SCALE;
  const content = bp.margin === null ? GRID.content : w - 2 * bp.margin;
  return (
    <div className={cx(l.bpScreen, !bp.designed && l.bpOpen)} style={{ width: w * s, height: h * s }}>
      <div className={l.bpCols} style={{ width: content * s, columnGap: bp.gutter * s, gridTemplateColumns: `repeat(${bp.cols}, 1fr)` }}>
        {Array.from({ length: bp.cols }, (_, i) => (
          <i key={i} />
        ))}
      </div>
    </div>
  );
}

export function BreakpointDrawings() {
  return (
    <div className={l.bpRow}>
      {BREAKPOINTS.map((bp) => (
        <figure key={bp.name} className={l.bp}>
          <BpScreen bp={bp} />
          <figcaption>
            <span className={ds.titleMd}>{bp.name}</span>
            <span className={cx(ds.caption, l.bpMeta)}>
              {bp.min === 0 ? "Below 768px" : `${bp.min}px and up`}
              <br />
              {bp.cols} columns
              <br />
              {bp.gutter} gutter, {bp.margin === null ? "auto margin" : `${bp.margin} margin`}
            </span>
            {!bp.designed && <Tag>Not designed yet</Tag>}
          </figcaption>
        </figure>
      ))}
    </div>
  );
}

/* ---------- 6.3 Spacing ---------- */

export function Staircase({ steps }: { steps: { token: string; px: number }[] }) {
  return (
    <div className={l.stairs}>
      {[...steps]
        .sort((a, b) => a.px - b.px)
        .map((st) => (
          <div key={st.token} className={l.stair}>
            <i style={{ width: `var(--spacing-${st.token})`, height: `var(--spacing-${st.token})` }} />
            <code>{st.token}</code>
            <span className={ds.caption}>{st.px}</span>
          </div>
        ))}
    </div>
  );
}

export function ButtonRedline() {
  return (
    <div className={l.rlStage}>
      <span className={l.rl}>
        <Button>Start building</Button>
        <span className={cx(l.clip, l.clipPill)}>
          <Zone light style={{ left: 0, top: 0, bottom: 0, width: "var(--spacing-lg)" }} />
          <Zone light style={{ right: 0, top: 0, bottom: 0, width: "var(--spacing-lg)" }} />
        </span>
        <Pill style={{ left: "calc(var(--spacing-lg) / 2)", top: "calc(100% + 12px)", transform: "translateX(-50%)" }}>
          {space("lg")} · lg
        </Pill>
        <Pill style={{ right: "calc(var(--spacing-lg) / 2)", top: "calc(100% + 12px)", transform: "translateX(50%)" }}>
          {space("lg")} · lg
        </Pill>
        <span className={l.vdim} style={{ left: "calc(100% + 16px)" }}>
          <Pill className={l.vdimPill}>48</Pill>
        </span>
      </span>
    </div>
  );
}

export function InputRedline() {
  return (
    <div className={l.rlStage}>
      <label className={cx(ds.field, l.rlField)}>
        <span className={ds.fieldLabel}>Who pays</span>
        <span className={l.rlInput}>
          <input className={ds.input} defaultValue="Gym owners" readOnly />
          <span className={cx(l.clip, l.clipMd)}>
            <Zone style={{ left: 1, top: 1, bottom: 1, width: "var(--spacing-md)" }} />
          </span>
          <Zone style={{ left: 0, right: 0, bottom: "100%", height: "var(--spacing-xs)" }} />
          <Pill style={{ left: "calc(100% + 14px)", bottom: "100%", transform: "translateY(50%)", marginBottom: "calc(var(--spacing-xs) / 2)" }}>
            {space("xs")} · xs
          </Pill>
          <Pill style={{ left: "calc(var(--spacing-md) / 2 + 1px)", top: "calc(100% + 12px)", transform: "translateX(-50%)" }}>
            {space("md")} · md
          </Pill>
          <span className={l.vdim} style={{ left: "calc(100% + 16px)" }}>
            <Pill className={l.vdimPill}>48</Pill>
          </span>
        </span>
      </label>
    </div>
  );
}

export function PromptRedline() {
  const send = 50;
  return (
    <div className={l.rlStage}>
      <div className={l.rlPrompt}>
        <PromptBar note={false} />
        <span className={cx(l.clip, l.clipPill)}>
          <Zone style={{ left: 0, top: 0, bottom: 0, width: "var(--spacing-lg)" }} />
          <Zone style={{ left: 0, right: 0, top: 0, height: "var(--spacing-xs)" }} />
          <Zone style={{ left: 0, right: 0, bottom: 0, height: "var(--spacing-xs)" }} />
          <Zone style={{ right: 0, top: 0, bottom: 0, width: "var(--spacing-xs)" }} />
          <Zone style={{ right: `calc(var(--spacing-xs) + ${send}px)`, top: 0, bottom: 0, width: "var(--spacing-sm)" }} />
        </span>
        <Pill style={{ left: "calc(var(--spacing-lg) / 2)", top: "calc(100% + 12px)", transform: "translateX(-50%)" }}>
          {space("lg")} · lg
        </Pill>
        <Pill
          style={{ right: `calc(var(--spacing-xs) + ${send}px + var(--spacing-sm) / 2)`, top: "calc(100% + 12px)", transform: "translateX(50%)" }}
        >
          {space("sm")} · sm
        </Pill>
        <Pill style={{ right: "calc(var(--spacing-xs) / 2)", bottom: "calc(100% + 12px)", transform: "translateX(50%)" }}>
          {space("xs")} · xs, all round the button
        </Pill>
        <span className={l.vdim} style={{ left: "calc(100% + 16px)" }}>
          <Pill className={l.vdimPill}>66</Pill>
        </span>
      </div>
    </div>
  );
}

export function CardRedline({ website = false }: { website?: boolean }) {
  const y = website ? `${CARD_PAD.y}px` : "var(--spacing-lg)";
  const x = website ? `${CARD_PAD.x}px` : "var(--spacing-lg)";
  return (
    <div className={l.rlStage}>
      <Card compact={!website} className={l.rlCard}>
        <span className={cx(l.clip, website ? l.clipXl : l.clipLg)}>
          <Zone style={{ left: 0, right: 0, top: 0, height: y }} />
          <Zone style={{ left: 0, right: 0, bottom: 0, height: y }} />
          <Zone style={{ left: 0, top: 0, bottom: 0, width: x }} />
          <Zone style={{ right: 0, top: 0, bottom: 0, width: x }} />
        </span>
        <Pill style={{ left: "50%", top: `calc(${y} / 2)`, transform: "translate(-50%, -50%)" }}>
          {website ? CARD_PAD.y : `${space("lg")} · lg`}
        </Pill>
        <Pill style={{ right: "calc(100% + 10px)", top: "50%", transform: "translateY(-50%)" }}>{website ? CARD_PAD.x : space("lg")}</Pill>
        <Tag>Sample run on an example idea</Tag>
        <Gap token="md" />
        <span className={ds.titleMd}>
          <mark className={ds.build}>{SAMPLE_RUN.features[0].feature}</mark>
        </span>
        <Gap token="xs" />
        <span className={cx(ds.bodySm, l.muted)}>{SAMPLE_RUN.features[0].reason}</span>
        <Gap token="xl" />
        <Button variant="secondary">Open the report</Button>
      </Card>
    </div>
  );
}

/** A website section measured top to bottom, at 1440. */
export function MeasuredSection() {
  return (
    <div className={l.ms}>
      <div className={l.msIn} style={{ width: GRID.content }}>
        <Gap token="section" side="center" big />
        <h3 className={ds.dLg} style={{ width: GRID.span(8) }}>
          {LINES.know}
        </h3>
        <Gap token="lg" side="center" big />
        <p className={cx(ds.bodyLg, l.muted)} style={{ width: GRID.span(5) }}>
          {PRODUCT.verdicts}
        </p>
        <Gap token="xxl" side="center" big />
        <div className={l.msCards}>
          <div style={{ width: GRID.span(7) }}>
            <Card className={l.fillCard}>
              <div className={l.cardHead}>
                <span className={ds.label}>{SAMPLE_RUN.idea}</span>
                <Tag>Sample run on an example idea</Tag>
              </div>
              <VerdictList rows={VERDICTS3} />
            </Card>
          </div>
          <i className={l.vgap} style={{ width: GRID.gap }} aria-hidden>
            <Pill className={cx(l.gapPillCenter, l.bigPill)}>{GRID.gap} · grid gap</Pill>
          </i>
          <div style={{ width: GRID.span(5) }}>
            <Card className={l.fillCard}>
              <span className={ds.label}>Example forecast</span>
              <div className={l.mt16}>
                <DateReadout compact />
              </div>
            </Card>
          </div>
        </div>
        <Gap token="section" side="center" big />
      </div>
      <div className={l.msNext}>
        <span className={ds.bodyLg}>The next section starts on mist</span>
      </div>
    </div>
  );
}

/* ---------- 6.4 The noon split ---------- */

export function SplitHero() {
  const half = GRID.reference / 2;
  const gut = space("gutter");
  const m = GRID.margin;
  return (
    <div className={l.hero}>
      <Ground kind="dawn" grain className={l.heroL} />
      <Ground kind="noon" grain className={l.heroR} />
      <NoonLine />
      <div className={l.heroNav} style={{ left: m, right: m }}>
        <Wordmark size={22} />
        <div className={l.heroNavR}>
          <span>How it works</span>
          <span>Showcases</span>
          <Button variant="onIndigo">Start</Button>
        </div>
      </div>
      <h3 className={cx(ds.dXl, l.heroLine)}>
        <span className={l.before}>Build</span>
        <span className={l.after}>anything.</span>
      </h3>
      <div className={l.heroAm} style={{ left: m, width: half - gut - m }}>
        <p className={ds.bodyLg}>{LINES.validate}</p>
        <PromptBar />
      </div>
      <div className={l.heroPm} style={{ left: half + gut }}>
        <Card lifted>
          <span className={ds.label}>Example forecast</span>
          <div className={l.mt16}>
            <DateReadout compact />
          </div>
        </Card>
      </div>
      <HDim x={0} y={124} w={half} label="720 · half" />
      <HDim x={half} y={124} w={half} label="720 · half" tone="white" />
      <HDim x={half - gut} y={658} w={gut} label={`${gut} · gutter`} pill="left" />
      <HDim x={half} y={466} w={gut} label={`${gut} · gutter`} tone="white" pill="right" />
      <Pill className={cx(l.heroPill)} style={{ left: half + 18, top: 196 }}>
        The line: 2px white, 22px glow
      </Pill>
      <Pill className={cx(l.heroPill)} style={{ left: half, top: 392, transform: "translateX(-50%)" }}>
        The headline crosses: ink before, white after
      </Pill>
    </div>
  );
}

type MiniProps = {
  split?: number;
  extraLine?: number;
  swap?: boolean;
  bodyCrosses?: boolean;
  tilt?: boolean;
};

/** A small noon split for the do and don't cards. */
export function MiniSplit({ split = 50, extraLine, swap = false, bodyCrosses = false, tilt = false }: MiniProps) {
  const left = swap ? "noon" : "dawn";
  const right = swap ? "dawn" : "noon";
  return (
    <div className={l.mini}>
      <Ground kind={left} grain className={l.miniHalf} style={{ position: "absolute", left: 0, width: `${split}%` }} />
      <Ground kind={right} grain className={l.miniHalf} style={{ position: "absolute", left: `${split}%`, right: 0 }} />
      <i className={cx(l.miniLine, tilt && l.miniTilt)} style={{ left: `${split}%` }} />
      {extraLine !== undefined && <i className={l.miniLine} style={{ left: `${extraLine}%` }} />}
      <div className={l.miniHead} style={{ gridTemplateColumns: `${split}% 1fr` }}>
        <span className={swap ? l.miniWhite : undefined}>Build</span>
        <span className={swap ? l.miniInk : l.miniWhite}>anything.</span>
      </div>
      {bodyCrosses && <p className={l.miniBody}>{LINES.validate} Seven stages, one chat.</p>}
    </div>
  );
}

/** The split on a slide and on a square post. */
export function SplitSlide() {
  return (
    <div className={l.fmt}>
      <Ground kind="dawn" grain className={l.heroL} />
      <Ground kind="noon" grain className={l.heroR} />
      <NoonLine />
      <div className={l.fmtTop} style={{ left: 80, right: 80, top: 80 }}>
        <Wordmark size={34} />
        <span className={cx(ds.bodyLg, l.white)}>Seven stages, one chat.</span>
      </div>
      <div className={cx(ds.dXl, l.fmtHead)}>
        <span className={l.before}>Know your</span>
        <span className={l.after}>idea,</span>
        <span className={l.before}>before</span>
        <span className={l.after}>you build.</span>
      </div>
    </div>
  );
}

export function SplitSquare() {
  return (
    <div className={l.fmt}>
      <Ground kind="dawn" grain className={l.heroL} />
      <Ground kind="noon" grain className={l.heroR} />
      <NoonLine />
      <div className={l.fmtTop} style={{ left: 64, right: 64, top: 64 }}>
        <Wordmark size={30} />
      </div>
      <div className={cx(ds.dLg, l.fmtHead)}>
        <span className={l.before}>Build</span>
        <span className={l.after}>anything.</span>
      </div>
      <p className={cx(ds.bodyLg, l.fmtFoot)} style={{ left: 64 }}>
        {LINES.noAccount}
      </p>
    </div>
  );
}

/* ---------- 6.5 Rhythm ---------- */

function BandGround({ g, children }: { g: RhythmGround; children: ReactNode }) {
  if (g === "split")
    return (
      <div className={l.band}>
        <Ground kind="dawn" grain className={l.heroL} />
        <Ground kind="noon" grain className={l.heroR} />
        <i className={l.bandLine} />
        {children}
      </div>
    );
  if (g === "haze" || g === "dusk")
    return (
      <Ground kind={g} grain className={l.band}>
        {children}
      </Ground>
    );
  if (g === "indigo")
    return (
      <Ground kind="noon" grain className={l.band}>
        {children}
      </Ground>
    );
  return <div className={cx(l.band, l[`band_${g}`])}>{children}</div>;
}

export function PageStrip() {
  return (
    <div className={l.strip}>
      <div className={l.stripPage}>
        {RHYTHM.map((r) => (
          <div key={r.section} style={{ height: r.h }} className={l.stripCell}>
            <BandGround g={r.ground}>
              {r.ground === "split" ? (
                <div className={l.bandSplitHead}>
                  <span>Build</span>
                  <span className={l.white}>anything.</span>
                </div>
              ) : (
                <span className={cx(l.bandHead, r.ground === "indigo" && l.white)}>{r.line}</span>
              )}
              {r.ground === "sheet" && <i className={l.bandOrange} />}
            </BandGround>
          </div>
        ))}
      </div>
      <ol className={l.stripLabels}>
        {RHYTHM.map((r, i) => (
          <li key={r.section} style={{ height: r.h }}>
            <span className={l.stripNum}>{i + 1}</span>
            <div>
              <span className={ds.titleMd}>{r.section}</span>
              <span className={cx(ds.bodySm, l.muted)}>
                <b className={l.ink}>{r.groundName}.</b> {r.why}
              </span>
            </div>
          </li>
        ))}
      </ol>
    </div>
  );
}

export function MiniStrip({ bands }: { bands: (RhythmGround | "ink")[] }) {
  return (
    <div className={l.miniStrip}>
      {bands.map((b, i) => (
        <div key={i} className={l.miniStripBand}>
          {b === "ink" ? <div className={cx(l.band, l.band_ink)} /> : <BandGround g={b}>{null}</BandGround>}
        </div>
      ))}
    </div>
  );
}

/** The deck's rhythm: five slides at 1920 × 1080. */
export function DeckSlide({ kind }: { kind: "title" | "section" | "content" | "data" | "close" }) {
  if (kind === "title")
    return (
      <Ground kind="dawn" grain className={l.deck}>
        <Wordmark size={40} />
        <h4 className={ds.dXl}>{LINES.anIdea}</h4>
      </Ground>
    );
  if (kind === "section")
    return (
      <Ground kind="noon" grain className={l.deck}>
        <Wordmark size={40} onIndigo />
        <h4 className={ds.dXl}>{LINES.sevenStages.split(". ")[0]}.</h4>
      </Ground>
    );
  if (kind === "content")
    return (
      <Ground kind="haze" grain className={cx(l.deck, l.deckSplit)}>
        <h4 className={ds.dLg}>{LINES.know}</h4>
        <Card className={l.deckCard}>
          <VerdictList rows={VERDICTS3} />
        </Card>
      </Ground>
    );
  if (kind === "data")
    return (
      <div className={cx(l.deck, l.deckPaper, l.deckSplit)}>
        <h4 className={ds.dLg}>The Revenue Viability Date</h4>
        <Card className={l.deckCard}>
          <span className={ds.label}>Example forecast</span>
          <div className={l.mt16}>
            <DateReadout />
          </div>
        </Card>
      </div>
    );
  return (
    <Ground kind="dusk" grain className={l.deck}>
      <Wordmark size={40} />
      <div className={l.deckClose}>
        <h4 className={ds.dXl}>{LINES.buildAnything}</h4>
        <PromptBar />
      </div>
    </Ground>
  );
}

/* ---------- 6.6 Shape ---------- */

export function SoftFamily() {
  return (
    <div className={l.soft}>
      <Card className={l.softCard}>
        <Chat>
          <Bubble from="founder">{SAMPLE_RUN.idea}.</Bubble>
          <Bubble from="astra">I will put it to 40 gym owners, real and synthetic, before anything is built.</Bubble>
        </Chat>
      </Card>
      <div className={l.softRow}>
        <Button>Start building</Button>
        <SendButton />
        <Tag>Example</Tag>
        <Tag kind="status">MVP shipped</Tag>
      </div>
      <div className={l.softRow}>
        <input className={cx(ds.input, l.softInput)} defaultValue="Indie gyms" readOnly aria-label="Who pays" />
        <ol className={l.dots} aria-hidden>
          {[1, 2, 3, 4].map((n) => (
            <li key={n} className={n < 3 ? l.dotDone : n === 3 ? l.dotNow : l.dotNext}>
              {n}
            </li>
          ))}
        </ol>
      </div>
    </div>
  );
}

const SQUARE_ROWS: [string, string][] = [
  ["Validate", "Real and synthetic customers"],
  ["Design", "A prototype, drawn by Meridian"],
];

export function SquareFamily() {
  return (
    <div className={l.square}>
      <Band word="Hardware" />
      <div className={l.squareBody}>
        <p className={ds.spec}>Build sheet 001</p>
        <SheetTable rows={SQUARE_ROWS} />
        <p className={ds.titleMd}>
          <mark className={ds.build}>{SAMPLE_RUN.features[0].feature}</mark> stays.
        </p>
      </div>
    </div>
  );
}

/** One corner radius, drawn with its construction circle. */
export function Corner({ token, px }: { token: string; px: number }) {
  const S = 128;
  const o = 10;
  const e = S - o;
  if (token === "pill")
    return (
      <svg className={l.corner} viewBox={`0 0 ${S} ${S}`} aria-hidden>
        <rect x={o} y={44} width={e - o} height={40} rx={20} className={l.cornerShape} />
        <circle cx={o + 20} cy={64} r={20} className={l.cornerCircle} />
        <circle cx={o + 20} cy={64} r={2.5} className={l.cornerDot} />
      </svg>
    );
  if (token === "full")
    return (
      <svg className={l.corner} viewBox={`0 0 ${S} ${S}`} aria-hidden>
        <circle cx={S / 2} cy={S / 2} r={(e - o) / 2} className={l.cornerShape} />
        <circle cx={S / 2} cy={S / 2} r={2.5} className={l.cornerDot} />
        <path d={`M ${S / 2} ${S / 2} H ${e}`} className={l.cornerRadius} />
      </svg>
    );
  const r = px * 2;
  return (
    <svg className={l.corner} viewBox={`0 0 ${S} ${S}`} aria-hidden>
      <path d={`M ${o} ${e} V ${o + r} ${r ? `A ${r} ${r} 0 0 1 ${o + r} ${o}` : ""} H ${e}`} className={l.cornerShape} />
      {r > 0 && (
        <>
          <circle cx={o + r} cy={o + r} r={r} className={l.cornerCircle} />
          <circle cx={o + r} cy={o + r} r={2.5} className={l.cornerDot} />
        </>
      )}
      {r === 0 && <path d={`M ${o} ${o + 18} H ${o + 18} V ${o}`} className={l.cornerRadius} />}
    </svg>
  );
}

export function CornerGrid() {
  return (
    <div className={l.corners}>
      {RADII.map((r) => (
        <div key={r.token} className={l.cornerCell}>
          <Corner token={r.token} px={r.px} />
          <div className={l.cornerText}>
            <code>{r.token}</code>
            <span className={ds.titleMd}>{r.token === "full" ? "50%" : r.token === "pill" ? "999px" : `${r.px}px`}</span>
            <span className={cx(ds.caption, l.cornerFam)}>{r.family === "soft" ? "Soft" : "Square"}</span>
            <span className={cx(ds.bodySm, l.muted)}>{r.use}</span>
          </div>
        </div>
      ))}
    </div>
  );
}

export function Nested() {
  return (
    <div className={l.nest}>
      <Card className={l.nestCard}>
        <Pill className={l.nestPillOut}>xl · 26</Pill>
        <div className={l.nestPanel}>
          <Pill className={l.nestPillIn}>md · 14</Pill>
          <div className={l.nestThumb}>
            <Pill className={l.nestPillThumb}>sm · 8</Pill>
          </div>
          <div className={l.nestText}>
            <span className={ds.titleMd}>SafeGuard Lanyard</span>
            <Tag kind="status">MVP shipped</Tag>
          </div>
        </div>
      </Card>
    </div>
  );
}

/* ---------- 6.7 Depth ---------- */

export function DepthFlat() {
  return (
    <div className={l.dFlat}>
      <div className={l.dFlatTop}>
        <Wordmark size={16} />
        <span className={ds.caption}>How it works · Showcases</span>
      </div>
      <div className={l.dFlatMist}>
        <span className={ds.titleMd}>Showcases</span>
      </div>
    </div>
  );
}

export function DepthHairline() {
  return (
    <div className={l.dHair}>
      <input className={ds.input} defaultValue="A booking tool for indie gyms" readOnly aria-label="Idea" />
      <ul className={l.dList}>
        {VERDICTS3.map((f) => (
          <li key={f.feature}>
            <span>{f.feature}</span>
            <span className={l.muted}>{f.verdict}</span>
          </li>
        ))}
      </ul>
    </div>
  );
}

export function DepthLifted() {
  return (
    <div className={l.dLift}>
      <Ground kind="dawn" grain className={l.heroL} />
      <Ground kind="noon" grain className={l.heroR} />
      <NoonLine />
      <Card lifted compact className={l.dLiftCard}>
        <span className={ds.caption}>Example forecast</span>
        <span className={cx(ds.dMd, l.indigo)}>
          {SAMPLE_RUN.viabilityInDays} <span className={ds.titleMd}>days</span>
        </span>
      </Card>
    </div>
  );
}

export function DepthGlow() {
  return (
    <div className={l.dGlow}>
      <Ground kind="dawn" grain className={l.heroL} />
      <Ground kind="noon" grain className={l.heroR} />
      <NoonLine />
    </div>
  );
}
