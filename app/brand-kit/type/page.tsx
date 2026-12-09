import type { Metadata } from "next";
import { LINES, PRODUCT, SAMPLE_RUN, STAGES } from "../../_brand/content";
import { Button, Card, DateReadout, ds, Ground, NoonLine, SpecTable as SheetTable, Tag, VerdictList, Wordmark } from "../../_ds/components";
import { bk, Code, Do, Dont, Grid, Note, Rules, Section, Shell, SpecTable, Specimen, Sub } from "../_bk/bk";
import { Callout, PinnedFrame } from "./Annotate";
import { FACTS, SCALE, SHEET_ROWS, SURFACES, trackingText, WEIGHTS, WIDTHS, type ScaleRow } from "./data";
import t from "./type.module.css";
import { WidthAxis } from "./WidthAxis";

export const metadata: Metadata = {
  title: "Typography. Meridian brand guidelines",
};

const cx = (...c: (string | false | undefined)[]) => c.filter(Boolean).join(" ");

/** Renders a token's sample in its own style. */
function Sample({ r, className }: { r: ScaleRow; className?: string }) {
  if (r.cls === "button") return <Button>{r.sample}</Button>;
  return <p className={cx(ds[r.cls], className)}>{r.sample}</p>;
}

export default function Page() {
  return (
    <Shell slug="type">
      <Typeface />
      <Width />
      <Scale />
      <Hierarchy />
      <Typesetting />
      <Numerals />
      <Fallbacks />
    </Shell>
  );
}

/* ---------- 5.1 Typeface ---------- */

const GLYPHS = "Aa Bb Cc Dd Ee Ff Gg Hh Ii Jj Kk Ll Mm Nn Oo Pp Qq Rr Ss Tt Uu Vv Ww Xx Yy Zz";
const FIGURES = "0 1 2 3 4 5 6 7 8 9";
const MARKS = "& @ # % ( ) [ ] / ‘ ’ “ ” , . : ; ! ? – — ± € $ £";

function Typeface() {
  return (
    <Section
      chapter="type"
      id="typeface"
      lead="Archivo is a grotesque with a width axis: one family that can be wide and calm for the brand, plain for reading, and narrow for data. Meridian uses no second typeface."
    >
      <Ground kind="dawn" grain className={t.hero}>
        <p className={t.heroWord}>Archivo</p>
        <dl className={t.facts}>
          {FACTS.map(([k, v]) => (
            <div key={k}>
              <dt>{k}</dt>
              <dd>{v}</dd>
            </div>
          ))}
        </dl>
      </Ground>

      <div className={t.block}>
        <Sub title="Character set" note="The Latin set as the site loads it. Display at 125% width and weight 400; this is how every headline is drawn.">
          <div className={t.glyphs}>
            <p className={t.glyphRow}>{GLYPHS}</p>
            <div className={t.glyphFoot}>
              <p className={t.glyphRow}>{FIGURES}</p>
              <p className={cx(t.glyphRow, t.glyphMarks)}>{MARKS}</p>
            </div>
          </div>
        </Sub>
      </div>

      <div className={t.block}>
        <Sub title="Weights in use" note="Three weights, each with a job. Emphasis in display type comes from size and width, never from weight.">
          <Grid cols={3}>
            {WEIGHTS.map((w) => (
              <div key={w.weight} className={t.weight}>
                <span className={t.weightAa} style={{ fontWeight: w.weight }}>
                  Aa
                </span>
                <span className={ds.titleMd}>
                  {w.name} {w.weight}
                </span>
                <p className={cx(ds.bodySm, t.muted)}>{w.use}</p>
                <p className={t.tokens}>
                  {w.tokens.map((tk) => (
                    <code key={tk}>{tk}</code>
                  ))}
                </p>
              </div>
            ))}
          </Grid>
          <Note title="One exception">
            The verdict words inside their pills, <b>defer</b> and <b>kill</b>, are set at 12px and 700. They are the only bold in the
            system, and they never appear anywhere else.
          </Note>
        </Sub>
      </div>

      <div className={t.block}>
        <Sub title="Licence and loading" note="Free to use everywhere Meridian works. On the web it is loaded once, by the app, with its width axis.">
          <Grid cols={2} gap={20}>
            <div className={t.licence}>
              <p className={ds.titleMd}>SIL Open Font License 1.1</p>
              <p className={cx(ds.bodyMd, t.muted)}>
                Archivo may be used, embedded and bundled in anything Meridian makes, commercial work included: the website, the
                product, decks, documents and print. The font files may not be sold on their own. Keep the licence file with any copy of
                the fonts you hand to a partner or a printer.
              </p>
              <p className={cx(ds.bodyMd, t.muted)}>
                The app loads the variable font through <code>next/font/google</code>, which serves it with the site, and exposes it as{" "}
                <code>--font-archivo</code>. Every token reads it through <code>--font-brand</code>.
              </p>
            </div>
            <Code>{`// frontend/app/layout.tsx
import { Archivo } from "next/font/google";

const archivo = Archivo({
  variable: "--font-archivo",
  subsets: ["latin"],
  axes: ["wdth"],      // the width axis, 62 to 125
  display: "swap",
});

// frontend/app/design-tokens.css
--font-brand: var(--font-archivo), ui-sans-serif,
  system-ui, sans-serif;`}</Code>
          </Grid>
        </Sub>
      </div>
    </Section>
  );
}

/* ---------- 5.2 Width ---------- */

function Width() {
  return (
    <Section
      chapter="type"
      id="width"
      lead="Width is the system's second voice. Archivo runs from 62 to 125; Meridian uses four settings on that axis and nothing in between. Drag the axis, or jump to a setting."
    >
      <WidthAxis stops={WIDTHS} headline={LINES.know} text={`${PRODUCT.what} ${PRODUCT.verdicts}`} />

      <div className={t.block}>
        <Sub title="The four settings" note="The same words at each width. The wider the setting, the more it says “Meridian”; the narrower, the more it says “data”.">
          <div className={t.settings}>
            {WIDTHS.map((s) => (
              <div key={s.width} className={t.setting}>
                <span className={t.settingPct}>{s.width}%</span>
                <div>
                  <p className={t.settingWord} style={{ fontStretch: `${s.width}%` }}>
                    Build anything
                  </p>
                  <div className={t.settingMeta}>
                    <span className={ds.titleMd}>{s.name}</span>
                    <span className={cx(ds.bodySm, t.muted)}>{s.use}</span>
                    <span className={t.tokens}>
                      {s.tokens.map((tk) => (
                        <code key={tk}>{tk}</code>
                      ))}
                    </span>
                  </div>
                </div>
              </div>
            ))}
          </div>
        </Sub>
      </div>
    </Section>
  );
}

/* ---------- 5.3 Scale ---------- */

const GROUPS = [
  { width: 125, title: "Display", note: "Weight 400 at 125% width. Above 1440px the display sizes grow with the viewport (display-hero is about 8vw)." },
  { width: 112, title: "Titles", note: "Weight 500 at 112% width, for titles inside product pieces. Fixed at every screen size." },
  { width: 100, title: "Text", note: "Normal width, for everything people read and press. Fixed at every screen size." },
  { width: 85, title: "Data", note: "Weight 500 at 85% width with tabular figures, for sheets and tables." },
];

function Scale() {
  const ladder = [...new Map(SCALE.filter((r) => r.token !== "numeral").map((r) => [r.size, r])).values()].sort((a, b) => b.size - a.size);
  return (
    <Section
      chapter="type"
      id="scale"
      lead="Fifteen tokens, each with one job. Sizes are for a 1440px screen; everything at 24px and below stays fixed. Every value here is read from DESIGN.md."
    >
      <div className={t.ladder} aria-hidden>
        {ladder.map((r) => [
          <span key={`a${r.size}`} className={t.rungAa} style={{ fontSize: r.size, fontStretch: `${r.width}%`, letterSpacing: `${r.tracking}em` }}>
            Aa
          </span>,
          <span key={`p${r.size}`} className={t.rungPx}>
            {r.size}
          </span>,
        ])}
      </div>

      {GROUPS.map((g) => (
        <div key={g.width} className={t.block}>
          <Sub title={g.title} note={g.note}>
            <div className={t.scale}>
              {SCALE.filter((r) => r.width === g.width).map((r) => (
                <div key={r.token} className={t.scaleRow}>
                  <dl className={t.scaleMeta}>
                    <dt>
                      <code>{r.token}</code>
                    </dt>
                    <dd>
                      {r.size}px, line {r.lineHeight}
                    </dd>
                    <dd>
                      Weight {r.weight}, tracking {trackingText(r)}
                      {r.tabular && ", tabular"}
                    </dd>
                    <dd className={t.scaleVar}>--text-{r.token}</dd>
                  </dl>
                  <div className={t.scaleSample}>
                    {r.token === "numeral" ? (
                      <p className={cx(ds.numeral, t.numeralSample)}>
                        {r.sample}
                        <span className={ds.dSm}>stages</span>
                      </p>
                    ) : (
                      <Sample r={r} />
                    )}
                    <span className={t.scaleUse}>{r.use}</span>
                  </div>
                </div>
              ))}
            </div>
          </Sub>
        </div>
      ))}
    </Section>
  );
}

/* ---------- 5.4 Hierarchy ---------- */

const SITE_W = 1440;
const SITE_H = 780;
const SLIDE_W = 1920;
const SLIDE_H = 1080;
const ART = 832;

function Hierarchy() {
  return (
    <Section
      chapter="type"
      id="hierarchy"
      lead="Three real compositions and the tokens they use. Each has one display line; everything else steps down quickly, so the eye knows where to start."
    >
      <Sub title="A website section" note="1440 wide. One headline, one lead, one action, then one row of reading. Margins 64px, section top 140px.">
        <PinnedFrame
          w={SITE_W}
          h={SITE_H}
          width={ART}
          label="How it works, a section of the website"
          pins={[
            { token: "display-lg", x: 64, y: 177 },
            { token: "body-lg", x: 64, y: 257 },
            { token: "button", x: 64, y: 335 },
            { token: "label", x: 64, y: 484, ly: 433 },
            { token: "title-md", x: 64, y: 516, ly: 513 },
            { token: "body-sm", x: 64, y: 548, ly: 593 },
            { token: "caption", x: 64, y: 689 },
          ]}
        >
          <Ground kind="haze" grain className={t.fill} />
          <div className={t.site}>
            <h3 className={ds.dLg} style={{ top: 140 }}>
              Seven stages, one chat.
            </h3>
            <p className={ds.bodyLg} style={{ top: 243 }}>
              Astra carries your idea through each of them.
            </p>
            <div style={{ top: 311 }}>
              <Button>Start building</Button>
            </div>
            <ol className={t.siteStages} style={{ top: 455 }}>
              {STAGES.slice(0, 4).map((st) => (
                <li key={st.n}>
                  <span className={ds.label}>Stage {st.n}</span>
                  <span className={ds.titleMd}>{st.name}</span>
                  <span className={ds.bodySm}>{st.line}</span>
                </li>
              ))}
            </ol>
            <p className={ds.caption} style={{ top: 680 }}>
              Stages 5 to 7 follow in the same chat: {STAGES.slice(4)
                .map((st) => st.name)
                .join(", ")}
              .
            </p>
          </div>
        </PinnedFrame>
      </Sub>

      <div className={t.block}>
        <Sub title="A product card" note="At true size. The idea is the only display line; features take title-md, reasons body-sm, and the evidence sits in a caption.">
          <div className={t.cardStage}>
            <Card className={t.card}>
              <div className={t.cardHead}>
                <Callout token="label" reach={66}>
                  <span className={ds.label}>Verdicts</span>
                </Callout>
                <Callout token="caption" side="right" reach={66}>
                  <Tag>Sample run on an example idea</Tag>
                </Callout>
              </div>
              <Callout token="display-sm" top={17} reach={66} block className={t.cardIdea}>
                <p className={ds.dSm}>{SAMPLE_RUN.idea}</p>
              </Callout>
              <Callout token="body-sm" top={11} reach={66} block className={t.cardAsked}>
                <p className={cx(ds.bodySm, t.muted)}>Asked: {SAMPLE_RUN.asked}</p>
              </Callout>
              <div className={t.cardList}>
                <Callout token="title-md" top={30} reach={66} block>
                  <div className={t.cardListR}>
                    <Callout token="body-sm" side="right" top={30} reach={66} block>
                      <VerdictList />
                    </Callout>
                  </div>
                </Callout>
              </div>
              <Callout token="caption" top={26} reach={66} block className={t.cardFootWrap}>
                <p className={cx(ds.caption, t.cardFoot)}>Scored by expected commercial value, before any code is written.</p>
              </Callout>
            </Card>
          </div>
        </Sub>
      </div>

      <div className={t.block}>
        <Sub title="A slide" note="1920 by 1080, 80px margins. Display-xl carries the slide; the supporting line drops straight to title-lg.">
          <PinnedFrame
            w={SLIDE_W}
            h={SLIDE_H}
            width={ART}
            label="A deck slide on dawn"
            pins={[
              { token: "display-xl", x: 80, y: 384 },
              { token: "title-lg", x: 80, y: 646 },
              { token: "caption", x: 80, y: 991 },
            ]}
          >
            <Ground kind="dawn" grain className={t.fill} />
            <div className={t.slide}>
              <div className={t.slideTop}>
                <Wordmark size={30} />
                <Tag>Example slide</Tag>
              </div>
              <h3 className={ds.dXl} style={{ top: 330 }}>
                An idea is
                <br />
                all you need.
              </h3>
              <p className={cx(ds.titleLg, t.slideSub)} style={{ top: 631 }}>
                {LINES.sevenStages}
              </p>
              <div className={t.slideFoot}>
                <span className={ds.caption}>getmeridian.tech</span>
                <span className={ds.spec}>02</span>
              </div>
            </div>
          </PinnedFrame>
        </Sub>
      </div>
    </Section>
  );
}

/* ---------- 5.5 Typesetting ---------- */

const PARA = `${PRODUCT.what} ${PRODUCT.customers} ${PRODUCT.verdicts} ${PRODUCT.date}`;

function TrackingChart() {
  const W = 960;
  const H = 300;
  const sizes = [...new Set(SCALE.map((r) => r.size))].sort((p, q) => p - q);
  const step = (W - 120) / (sizes.length - 1);
  const x = (size: number) => 80 + sizes.indexOf(size) * step;
  const y = (em: number) => 34 + ((0.02 - em) / 0.085) * (H - 96);
  const line = SCALE.filter((r) => r.token !== "spec").sort((p, q) => p.size - q.size);
  const path = line.map((r, i) => `${i ? "L" : "M"}${x(r.size)} ${y(r.tracking)}`).join("");
  const spec = SCALE.find((r) => r.token === "spec");
  const groups = [
    { name: "Text: 0", from: 13, to: 19 },
    { name: "Titles", from: 20, to: 24 },
    { name: "Display and numeral", from: 32, to: 168 },
  ];
  return (
    <svg className={t.chart} viewBox={`0 0 ${W} ${H}`} role="img" aria-label="Tracking by size: the larger the type, the tighter it is set">
      {[0.02, 0, -0.02, -0.04, -0.06].map((v) => (
        <g key={v}>
          <line className={v === 0 ? t.chartZero : t.chartGrid} x1={64} x2={W - 24} y1={y(v)} y2={y(v)} />
          <text className={t.chartAxis} x={52} y={y(v) + 4} textAnchor="end">
            {v === 0 ? "0" : `${v > 0 ? "+" : ""}${v}em`}
          </text>
        </g>
      ))}
      {sizes.map((v) => (
        <text key={v} className={t.chartAxis} x={x(v)} y={H - 34} textAnchor="middle">
          {v}
        </text>
      ))}
      <text className={t.chartAxis} x={W - 24} y={H - 12} textAnchor="end">
        Size in px
      </text>
      {groups.map((g) => (
        <g key={g.name}>
          <line className={t.chartBracket} x1={x(g.from) - 10} x2={x(g.to) + 10} y1={H - 22} y2={H - 22} />
          <text className={t.chartLabel} x={x(g.from) - 10} y={H - 6}>
            {g.name}
          </text>
        </g>
      ))}
      <path className={t.chartLine} d={path} />
      {line.map((r) => (
        <circle key={r.token} className={t.chartDot} cx={x(r.size)} cy={y(r.tracking)} r={4.5} />
      ))}
      {line
        .filter((r) => r.tracking < -0.03)
        .map((r) => (
          <text key={r.token} className={t.chartValue} x={x(r.size)} y={y(r.tracking) - 14} textAnchor="middle">
            {r.tracking}
          </text>
        ))}
      {spec && (
        <>
          <circle className={t.chartSpec} cx={x(spec.size)} cy={y(spec.tracking)} r={4.5} />
          <text className={t.chartValue} x={x(spec.size) + 12} y={y(spec.tracking) - 8}>
            spec, +{spec.tracking}em at 85% width
          </text>
        </>
      )}
    </svg>
  );
}

function Typesetting() {
  return (
    <Section
      chapter="type"
      id="typesetting"
      lead="The few rules that make the type look set by hand: a comfortable measure, tighter tracking as type grows, sentence case, real punctuation, and headlines broken where the sense breaks."
    >
      <Sub title="Line length" note="Reading text runs 50 to 80 characters a line; about 65 is right. At body-md that is a 34em column.">
        <div className={t.measure}>
          <figure className={t.measureBox}>
            <div className={t.measureRule}>
              <span>34em, about 65 characters</span>
            </div>
            <p className={cx(ds.bodyMd, t.measureGood)}>{PARA}</p>
            <figcaption className={bk.ruleCap}>
              <b className={bk.yes}>Do</b>
              <span>A column the eye can return from without searching for the next line.</span>
            </figcaption>
          </figure>
          <figure className={t.measureBox}>
            <p className={ds.bodyMd}>{PARA}</p>
            <figcaption className={bk.ruleCap}>
              <b className={bk.no}>Don’t</b>
              <span>Reading text across the whole width: well over 100 characters a line, and the eye loses its place.</span>
            </figcaption>
          </figure>
        </div>
      </Sub>

      <div className={t.block}>
        <Sub title="Tracking by size" note="The bigger the type, the tighter it is set: 0 for reading sizes, down to -0.06em for the numeral. Data is opened up a touch.">
          <div className={t.chartBox}>
            <TrackingChart />
          </div>
          <div className={t.after}>
            <Rules cols={2}>
              <Do note="display-md at its token, -0.04em: the word holds together as a shape.">
                <span className={ds.dMd}>One loop.</span>
              </Do>
              <Dont note="The same size with no tracking: wide type at display sizes falls apart into letters.">
                <span className={ds.dMd} style={{ letterSpacing: 0 }}>
                  One loop.
                </span>
              </Dont>
            </Rules>
          </div>
        </Sub>
      </div>

      <div className={t.block}>
        <Sub title="Sentence case" note="Everywhere: headlines, buttons, navigation, tags and table heads. Capitals only where English needs them.">
          <Rules cols={4}>
            <Do note="Buttons say what happens, in sentence case.">
              <Button>Start building</Button>
            </Do>
            <Dont note="Title Case reads as a template.">
              <Button>Start Building</Button>
            </Dont>
            <Do note="Labels at 14px and 500, in sentence case.">
              <span className={t.navDemo}>
                <span className={ds.label}>How it works</span>
                <span className={ds.label}>Showcases</span>
              </span>
            </Do>
            <Dont note="Never small, spaced-out capitals.">
              <span className={t.navDemo}>
                <span className={t.capsBad}>How it works</span>
                <span className={t.capsBad}>Showcases</span>
              </span>
            </Dont>
          </Rules>
        </Sub>
      </div>

      <div className={t.block}>
        <Sub title="Quotes and apostrophes" note="Curly quotes and apostrophes, always: ‘ ’ “ ”. Straight marks are typewriter leftovers and look broken at display sizes.">
          <Rules cols={2}>
            <Do note="Curly marks that sit with the letters.">
              <span className={ds.dSm}>“It’s cut before it costs you a weekend.”</span>
            </Do>
            <Dont note="Straight marks, the same words.">
              <span className={ds.dSm}>&quot;It&apos;s cut before it costs you a weekend.&quot;</span>
            </Dont>
          </Rules>
        </Sub>
      </div>

      <div className={t.block}>
        <Sub title="Line breaks in headlines" note="Break where the sense breaks, usually at the comma. Never leave one word alone on the last line; set the break by hand.">
          <Rules cols={2}>
            <Do note="Two phrases, two lines.">
              <span className={cx(ds.dSm, t.left)}>
                Know your idea,
                <br />
                before you build.
              </span>
            </Do>
            <Dont note="Broken by the box, not by the sense, with a word left alone.">
              <span className={cx(ds.dSm, t.left)}>
                Know your
                <br />
                idea, before you
                <br />
                build.
              </span>
            </Dont>
          </Rules>
        </Sub>
      </div>

      <div className={t.block}>
        <Sub title="The headline that crosses the noon line" onHold note="In v2, once per page, a headline may cross the line: the words before it in ink on dawn, the words after it in white on indigo. The line falls between words.">
          <div className={t.cross}>
            <Ground kind="dawn" grain className={t.crossHalf} />
            <Ground kind="noon" grain className={cx(t.crossHalf, t.crossRight)} />
            <NoonLine />
            <p className={cx(ds.dLg, t.crossLine)}>
              <span className={t.crossBefore}>Build</span>
              <span className={t.crossAfter}>anything.</span>
            </p>
            <span className={cx(ds.caption, t.crossCapL)}>Before the line: ink on dawn</span>
            <span className={cx(ds.caption, t.crossCapR)}>After the line: white on indigo</span>
          </div>
          <div className={t.after}>
            <Rules cols={2}>
              <Dont note="The line cuts through a word.">
                <span className={t.miniSplit}>
                  <Ground kind="dawn" className={t.crossHalf} />
                  <Ground kind="noon" className={cx(t.crossHalf, t.crossRight)} />
                  <NoonLine />
                  <span className={cx(ds.dSm, t.miniLine, t.miniCut)}>
                    <span className={t.crossBefore}>Build any</span>
                    <span className={t.crossAfter}>thing.</span>
                  </span>
                </span>
              </Dont>
              <Dont note="The words after the line stay in ink on indigo.">
                <span className={t.miniSplit}>
                  <Ground kind="dawn" className={t.crossHalf} />
                  <Ground kind="noon" className={cx(t.crossHalf, t.crossRight)} />
                  <NoonLine />
                  <span className={cx(ds.dSm, t.miniLine)}>
                    <span className={t.crossBefore}>Build</span>
                    <span className={cx(t.crossAfter, t.inkAfter)}>anything.</span>
                  </span>
                </span>
              </Dont>
            </Rules>
          </div>
        </Sub>
      </div>
    </Section>
  );
}

/* ---------- 5.6 Numerals ---------- */

const FIGS: [string, number][] = [
  ["Gym owners asked", 40],
  ["Asked for class booking first", 31],
  ["Brought up diet plans", 3],
  ["Days to the example date", SAMPLE_RUN.viabilityInDays],
];

function FigTable({ bad = false }: { bad?: boolean }) {
  return (
    <span className={cx(t.figs, bad && t.figsBad)}>
      {FIGS.map(([k, v]) => (
        <span key={k} className={t.figRow}>
          <span>{k}</span>
          <b>{v}</b>
        </span>
      ))}
      <span className={t.figTag}>Sample run on an example idea</span>
    </span>
  );
}

function Numerals() {
  return (
    <Section
      chapter="type"
      id="numerals"
      lead="Numbers are a hero in their own right: one large numeral beats a chart. In tables they line up, in narrow type, so a column reads at a glance."
    >
      <Sub title="One number as the hero" note="The numeral token: 168px, 125% width, -0.06em. One per view, with its unit beside it at display-sm.">
        <Grid cols={2}>
          <Specimen name="numeral" note="The Revenue Viability Date, as in the product." ground="mist">
            <Card className={t.dateCard}>
              <div className={t.dateHead}>
                <span className={ds.label}>Revenue Viability Date</span>
                <Tag>Example forecast</Tag>
              </div>
              <DateReadout />
            </Card>
          </Specimen>
          <Specimen name="numeral · display-sm" note="A count, with its unit in ink." ground="white">
            <div className={t.bigCount}>
              <p className={cx(ds.numeral, t.indigo)}>{STAGES.length}</p>
              <p className={ds.dSm}>stages, one chat</p>
            </div>
          </Specimen>
        </Grid>
      </Sub>

      <div className={t.block}>
        <Sub title="Figures in columns" note="Archivo’s figures are tabular: every digit is the same width. Set columns of numbers flush right so units sit over units, and declare tabular-nums anyway, so a fallback font lines up too.">
          <Rules cols={2}>
            <Do note="Figures flush right and tabular: units over units, tens over tens.">
              <FigTable />
            </Do>
            <Dont note="Figures run on after the words: there is no column to read down.">
              <FigTable bad />
            </Dont>
          </Rules>
        </Sub>
      </div>

      <div className={t.block}>
        <Sub title="85% width for tables" note="Spec tables, build sheets and data use the spec token: 85% width, 500, tabular. It fits a third more in a column and still reads.">
          <Grid cols={2}>
            <Specimen name="spec" note="The build sheet table, as drawn." ground="sheet">
              <div className={t.tableBox}>
                <SheetTable rows={SHEET_ROWS} />
              </div>
            </Specimen>
            <Specimen name="body-sm at 100%" note="The same table in reading type: longer lines, more wrapping, softer columns." ground="sheet">
              <div className={t.tableBox}>
                <table className={t.wideTable}>
                  <thead>
                    <tr>
                      <th>Stage</th>
                      <th>Output</th>
                    </tr>
                  </thead>
                  <tbody>
                    {SHEET_ROWS.map(([a, b]) => (
                      <tr key={a}>
                        <td>{a}</td>
                        <td>{b}</td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            </Specimen>
          </Grid>
        </Sub>
      </div>
    </Section>
  );
}

/* ---------- 5.7 Fallbacks ---------- */

const NAMED: Record<number, string> = {
  125: "expanded (125%)",
  112: "semi-expanded (112.5%)",
  100: "normal (100%)",
  85: "semi-condensed (87.5%)",
};

function Fallbacks() {
  return (
    <Section
      chapter="type"
      id="fallbacks"
      lead="Archivo should be there almost everywhere. Where it cannot be, the system sans takes over at the same sizes, weights and line heights, and nothing else changes."
    >
      <Sub title="The stack" note="One stack, defined once as a token. Nothing in the system names a font directly.">
        <Code>{`font-family: var(--font-brand);
/* = var(--font-archivo), ui-sans-serif, system-ui, sans-serif */`}</Code>
      </Sub>

      <div className={t.block}>
        <Sub title="The same words, two fonts" note="System fonts have no width axis as wide as 125%, so headlines lose their width and their shapes. Sizes, weights and line heights hold. Use the fallback only when Archivo truly cannot load.">
          <Grid cols={2}>
            <Specimen name="Archivo" note="As designed." ground="white">
              <div className={t.fallback}>
                <p className={ds.dMd}>{LINES.know}</p>
                <p className={cx(ds.bodyMd, t.muted)}>{PRODUCT.what}</p>
              </div>
            </Specimen>
            <Specimen name="ui-sans-serif, system-ui" note="The fallback on this machine." ground="white">
              <div className={cx(t.fallback, t.system)}>
                <p className={ds.dMd}>{LINES.know}</p>
                <p className={cx(ds.bodyMd, t.muted)}>{PRODUCT.what}</p>
              </div>
            </Specimen>
          </Grid>
        </Sub>
      </div>

      <div className={t.block}>
        <Sub title="By surface" note="Where Archivo comes from on each surface, and what happens when it is missing.">
          <SpecTable head={["Surface", "Archivo from", "If it is missing"]} rows={SURFACES.map(([a, b, c]) => [<b key={a}>{a}</b>, b, c])} />
        </Sub>
      </div>

      <div className={t.block}>
        <Sub title="Without a width axis" note="Some tools offer only fixed styles. Pick the nearest named width for each setting; never stretch type with a transform.">
          <SpecTable
            head={["Setting", "Tokens", "Nearest named width"]}
            rows={WIDTHS.map((s) => [
              <b key={s.width}>
                {s.width}%, {s.name.toLowerCase()}
              </b>,
              <span key="t" className={t.tokens}>
                {s.tokens.map((tk) => (
                  <code key={tk}>{tk}</code>
                ))}
              </span>,
              NAMED[s.width],
            ])}
          />
        </Sub>
      </div>
    </Section>
  );
}
