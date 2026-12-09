import type { Metadata } from "next";
import { SAMPLE_RUN } from "../../_brand/content";
import { Button, Card, ds, Ground, PromptBar } from "../../_ds/components";
import { Do, Dont, Frame, Grid, Note, Rules, Section, Shell, Specimen, SpecTable, Sub } from "../_bk/bk";
import { BREAKPOINTS, DEPTH, GRID, SPACE, type Level } from "./data";
import { GridOverlay } from "./GridOverlay";
import l from "./layout.module.css";
import {
  BreakpointDrawings,
  ButtonRedline,
  CardRedline,
  CornerGrid,
  cx,
  DeckSlide,
  DepthFlat,
  DepthGlow,
  DepthHairline,
  DepthLifted,
  GridFacts,
  GridPage,
  GridRuler,
  InputRedline,
  MeasuredSection,
  MiniSplit,
  MiniStrip,
  Nested,
  PageStrip,
  PromptRedline,
  SheetGrid,
  SlideGrid,
  SoftFamily,
  SpanChart,
  SplitHero,
  SplitSlide,
  SplitSquare,
  SquareFamily,
  Staircase,
} from "./pieces";

export const metadata: Metadata = {
  title: "Layout. Meridian brand guidelines",
};

/** The content column is 1024px wide at 1440, so a 1440 composition shows at this scale. */
const PAGE = 1024 / GRID.reference;
const HALF = (1024 - 20) / 2;
const DECK = (1024 - 4 * 20) / 5;

const SPLIT_RULES: [string, string][] = [
  ["Half and half", "The line sits at exactly 50%, on every format: a screen, a slide, a post."],
  ["Before, then after", "Dawn on the left: paper and early light, the idea. Noon on the right: flat indigo, the product."],
  ["56 from the line", "Content on each side keeps the gutter from the line. A product piece may sit over it, lifted."],
  ["The headline crosses", "Split between words: the words before the line in ink, the words after it in white."],
  ["Once", "One line per page or slide. The nav runs across it: ink on the left, white on the right."],
];

const DECK_SLIDES: { kind: "title" | "section" | "content" | "data" | "close"; name: string; ground: string }[] = [
  { kind: "title", name: "Title", ground: "Dawn" },
  { kind: "section", name: "Section", ground: "Noon" },
  { kind: "content", name: "Content", ground: "Haze" },
  { kind: "data", name: "Data", ground: "Paper" },
  { kind: "close", name: "Close", ground: "Dusk" },
];

function DepthPiece({ id }: { id: Level["id"] }) {
  if (id === "flat") return <DepthFlat />;
  if (id === "hairline") return <DepthHairline />;
  if (id === "lifted") return <DepthLifted />;
  if (id === "glow") return <DepthGlow />;
  if (id === "prompt") return <PromptBar note={false} />;
  const f = SAMPLE_RUN.features[0];
  return (
    <Card compact className={l.depthCard}>
      <span className={ds.caption}>Verdict</span>
      <span className={ds.titleMd}>
        <mark className={ds.build}>{f.feature}</mark>
      </span>
      <span className={cx(ds.bodySm, l.muted)}>{f.reason}</span>
    </Card>
  );
}

const DEPTH_STAGE: Record<Level["id"], { ground: "white" | "paper" | "dawn"; pad: boolean }> = {
  flat: { ground: "white", pad: false },
  hairline: { ground: "white", pad: true },
  card: { ground: "paper", pad: true },
  lifted: { ground: "white", pad: false },
  prompt: { ground: "dawn", pad: true },
  glow: { ground: "white", pad: false },
};

export default function Page() {
  return (
    <Shell slug="layout">
      {/* ---------- 6.1 Grid ---------- */}
      <Section
        chapter="layout"
        id="grid"
        lead="Twelve columns, 20px gaps, at most 1312px of content. The grid is drawn here over a real section of the website; switch it off to see the page on its own."
      >
        <GridOverlay caption="Example section at 1440 by 1260, shown at 71%. Everything sits on the twelve columns.">
          <Frame w={GRID.reference} h={1260} scale={PAGE}>
            <GridPage />
          </Frame>
          <GridRuler />
        </GridOverlay>
        <GridFacts />
        <Note title="Margins">
          DESIGN.md sets the page gutter at {GRID.minMargin}px and the content at {GRID.content}px at most. Both hold: {GRID.minMargin} is the least
          a margin may be, and at 1440 the content has already reached {GRID.content}, so the margin comes to {GRID.margin}. Below{" "}
          {GRID.content + 2 * GRID.minMargin}px the margin stays at {GRID.minMargin} and the columns narrow.
        </Note>

        <Sub title="Spans" note="Spans are chosen for what they hold. A section is one idea, one headline and at most one row of cards.">
          <SpanChart />
        </Sub>

        <Sub title="Slides and build sheets" note="Two fixed grids of their own. Slides keep 80px on every side; a build sheet is a strict row of ruled cells.">
          <Grid cols={2}>
            <Frame w={1920} h={1080} scale={HALF / 1920} label="Slide: 80px margins, the title on the lower left">
              <SlideGrid />
            </Frame>
            <Frame w={1440} h={1080 * (1440 / 1920)} scale={HALF / 1440} label="Build sheet: 120 band, 520 text column, the drawing">
              <SheetGrid />
            </Frame>
          </Grid>
        </Sub>
      </Section>

      {/* ---------- 6.2 Breakpoints ---------- */}
      <Section
        chapter="layout"
        id="breakpoints"
        lead="Five widths. Desktop at 1440 is the reference; above 1600 the content stops growing and the grounds keep going to the edges."
      >
        <BreakpointDrawings />
        <div className={l.mt48}>
          <SpecTable
            head={["Name", "From", "Columns", "Gutter", "Margin", "What changes"]}
            rows={BREAKPOINTS.map((b) => [
              <b key="n">{b.name}</b>,
              b.min === 0 ? "0" : `${b.min}px`,
              b.cols,
              `${b.gutter}px`,
              b.margin === null ? `Auto; content ${GRID.content}px` : `${b.margin}px`,
              b.change,
            ])}
          />
        </div>
        <Note title="Phone">
          Phone layouts are not designed yet. The four columns above are the plan, not a rule; until they are drawn, nothing ships below 768px
          without review.
        </Note>
      </Section>

      {/* ---------- 6.3 Spacing ---------- */}
      <Section
        chapter="layout"
        id="spacing"
        lead="A 4px base and ten named steps. The small steps live inside components; the large ones separate ideas. Nothing is spaced by eye."
      >
        <Specimen name="spacing" note="Drawn at true size, smallest to largest" height={260}>
          <Staircase steps={SPACE} />
        </Specimen>
        <div className={l.mt48}>
          <SpecTable
            head={["Token", "Value", "Base units", "Where it is used"]}
            rows={SPACE.map((s) => [<code key="t">{s.token}</code>, `${s.px}px`, `${s.units} × 4`, s.use])}
          />
        </div>

        <Sub title="Inside components" note="Each redline is drawn from the same token that spaces the piece, so the hatched areas are the real padding.">
          <Grid cols={2}>
            <Specimen name="button-primary" note={`48 tall; ${SPACE.find((s) => s.token === "lg")?.px} on each side`} height={220}>
              <ButtonRedline />
            </Specimen>
            <Specimen name="text-input" note="8 from its label; 16 inside" height={220}>
              <InputRedline />
            </Specimen>
            <Specimen name="prompt-bar" note="24 at the left; 8 round the send button; 12 between them" span={2} height={220}>
              <PromptRedline />
            </Specimen>
            <Specimen name="product-card-compact" note="24 all round, in the app and on slides">
              <CardRedline />
            </Specimen>
            <Specimen name="product-card" note="34 by 36 on the website: the one inset off the 4px base">
              <CardRedline website />
            </Specimen>
          </Grid>
        </Sub>

        <Sub title="A section, measured" note="140 above and below every website section; 24 from a headline to its lead; 48 to the cards; 20 between cards.">
          <Frame w={GRID.reference} h={1000} scale={PAGE} label="Example section at 1440, measured">
            <MeasuredSection />
          </Frame>
        </Sub>
      </Section>

      {/* ---------- 6.4 The noon split ---------- */}
      <Section
        chapter="layout"
        id="noon-split"
        lead="The v2 composition. Before on the left, after on the right, and a white line between them at exactly half: an idea becoming a product."
      >
        <Frame w={GRID.reference} h={900} scale={PAGE} label="Example: the website's first view, measured">
          <SplitHero />
        </Frame>
        <div>
          <ol className={l.ruleList}>
            {SPLIT_RULES.map(([t, d]) => (
              <li key={t}>
                <span className={ds.titleMd}>{t}</span>
                <span className={cx(ds.bodySm, l.muted)}>{d}</span>
              </li>
            ))}
          </ol>
        </div>

        <Sub title="On every format" note="The same split on a slide and on a square post. A two-line headline crosses row by row, so each line still reads left to right.">
          <div className={l.formats}>
            <Frame w={1920} h={1080} scale={0.3} label="Slide">
              <SplitSlide />
            </Frame>
            <Frame w={1080} h={1080} scale={0.3} label="Social post">
              <SplitSquare />
            </Frame>
          </div>
        </Sub>

        <Sub title="Do and don't" note="The split only works when it is exact.">
          <Rules cols={3}>
            <Do note="Half and half, dawn before noon, the headline across the line.">
              <MiniSplit />
            </Do>
            <Dont note="An off-centre split. The line is always at half.">
              <MiniSplit split={68} />
            </Dont>
            <Dont note="A second line. One per page or slide.">
              <MiniSplit extraLine={80} />
            </Dont>
            <Dont note="Sides swapped. The story runs left to right: idea, then product.">
              <MiniSplit swap />
            </Dont>
            <Dont note="Body text across the line. Only the headline crosses it.">
              <MiniSplit bodyCrosses />
            </Dont>
            <Dont note="A tilted or curved line. It is upright and straight: noon.">
              <MiniSplit tilt />
            </Dont>
          </Rules>
        </Sub>
      </Section>

      {/* ---------- 6.5 Page rhythm ---------- */}
      <Section
        chapter="layout"
        id="rhythm"
        lead="A page runs through the day. It alternates its grounds so no two neighbours match, uses the indigo field once, and ends at dusk."
      >
        <PageStrip />

        <Sub title="Do and don't" note="Read the page as a strip before reading it as sections.">
          <Rules cols={4}>
            <Do note="Neighbours differ; one indigo field; dusk to close.">
              <MiniStrip bands={["split", "haze", "mist", "indigo", "dusk"]} />
            </Do>
            <Dont note="Two neighbours on one ground: the sections run together.">
              <MiniStrip bands={["split", "haze", "haze", "dusk"]} />
            </Dont>
            <Dont note="Two indigo fields: the field stops meaning anything.">
              <MiniStrip bands={["split", "indigo", "paper", "indigo", "dusk"]} />
            </Dont>
            <Dont note="A dark section. Meridian is light; there is no dark mode for marketing.">
              <MiniStrip bands={["split", "haze", "ink", "dusk"]} />
            </Dont>
          </Rules>
        </Sub>

        <Sub title="A deck" note="Slides keep the same day: dawn to open, noon for sections, haze and paper to work, dusk to close.">
          <div className={l.deckRow}>
            {DECK_SLIDES.map((d, i) => (
              <figure key={d.kind} className={l.deckItem}>
                <Frame w={1920} h={1080} scale={DECK / 1920}>
                  <DeckSlide kind={d.kind} />
                </Frame>
                <figcaption>
                  <span className={ds.label}>
                    {i + 1}. {d.name}
                  </span>
                  <span className={ds.caption}>{d.ground}</span>
                </figcaption>
              </figure>
            ))}
          </div>
        </Sub>
      </Section>

      {/* ---------- 6.6 Shape ---------- */}
      <Section
        chapter="layout"
        id="shape"
        lead="Two families of shape. Soft, with pills and large radii, for everything a person touches; square for the physical world: sheets, the band, drawings and slides."
      >
        <div className={l.families}>
          <Specimen name="Soft" note="Pills and large radii: buttons, the prompt, cards, chat, inputs" height={340}>
            <SoftFamily />
          </Specimen>
          <Specimen name="Square" note="No radius: the build sheet, the band, the highlighter" ground="paper" pad={false} height={340}>
            <SquareFamily />
          </Specimen>
        </div>

        <Sub title="Every radius" note="Each corner drawn at twice its size, with its construction circle.">
          <CornerGrid />
        </Sub>

        <Sub title="Nesting" note="Corners get smaller as pieces nest: a card at xl holds a panel at md, which holds a thumbnail at sm.">
          <Specimen ground="paper" height={280}>
            <Nested />
          </Specimen>
        </Sub>

        <Sub title="Do and don't">
          <Rules cols={4}>
            <Do note="Pills for every button; cards at xl." ground="paper">
              <div className={l.ruleRow}>
                <Button>Start building</Button>
                <span className={l.ruleMiniCard} />
              </div>
            </Do>
            <Dont note="A square button. Square belongs to the physical world.">
              <span className={cx(ds.btn, ds.primary, l.ruleSquareBtn)}>Start building</span>
            </Dont>
            <Dont note="A rounded build sheet or band.">
              <span className={l.ruleRoundSheet}>
                <i />
              </span>
            </Dont>
            <Dont note="An inner corner larger than the one around it.">
              <span className={l.ruleBadNest}>
                <i />
              </span>
            </Dont>
          </Rules>
        </Sub>
      </Section>

      {/* ---------- 6.7 Depth ---------- */}
      <Section
        chapter="layout"
        id="depth"
        lead="Depth comes from light: white pieces on soft ground, with low, wide, soft shadows. Six levels, each with one job."
      >
        <Grid cols={3}>
          {DEPTH.map((d) => (
            <Specimen key={d.id} name={d.name} note={d.use} ground={DEPTH_STAGE[d.id].ground} pad={DEPTH_STAGE[d.id].pad} height={250}>
              <DepthPiece id={d.id} />
            </Specimen>
          ))}
        </Grid>
        <div className={l.mt48}>
          <SpecTable head={["Level", "Shadow", "Use"]} rows={DEPTH.map((d) => [<b key="n">{d.name}</b>, d.recipe, d.use])} />
        </div>

        <Sub title="Do and don't" note="No hard drop shadows, no glass, no inner glows on buttons.">
          <Rules cols={4}>
            <Do note="White on soft ground, with a low, wide shadow." ground="paper">
              <Card compact className={l.ruleDepthCard}>
                <span className={ds.titleMd}>
                  <mark className={ds.build}>Class booking</mark>
                </span>
              </Card>
            </Do>
            <Dont note="A hard drop shadow." ground="paper">
              <span className={l.ruleHard}>
                <span className={ds.titleMd}>Class booking</span>
              </span>
            </Dont>
            <Dont note="Glass: blurred, see-through panels.">
              <Ground kind="dawn" className={l.ruleGlassStage}>
                <span className={l.ruleGlass}>
                  <span className={ds.titleMd}>Class booking</span>
                </span>
              </Ground>
            </Dont>
            <Dont note="Inner glows and bevels on buttons.">
              <span className={cx(ds.btn, ds.primary, l.ruleGlowBtn)}>Start building</span>
            </Dont>
          </Rules>
        </Sub>
      </Section>
    </Shell>
  );
}
