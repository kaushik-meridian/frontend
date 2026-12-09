import type { Metadata } from "next";
import { SAMPLE_RUN } from "../../_brand/content";
import { Button, Card, ds, Ground, StageSteps, Tag, VerdictMark } from "../../_ds/components";
import { VerdictPlayground } from "../../_ds/interactive";
import { Do, Dont, Grid, Note, Rules, Section, Shell, Specimen, Sub } from "../_bk/bk";
import { CHART, MIX_STACK, ratio, ratioText } from "./data";
import {
  BandValues,
  BarChart,
  BuildSheet,
  ContrastMatrix,
  CorePanels,
  Gradients,
  GroupLegend,
  MarkAnatomy,
  PlaceMatrix,
  Proportions,
  Ramp,
  Ratio,
  ScalesInUse,
  SpecTables,
  StackBar,
  StateBoard,
  SupportRow,
  SystemMap,
  VisionFilters,
  VisionRow,
  VizStrip,
} from "./pieces";
import c from "./colour.module.css";
import { Directions, Findings, Moments, Proportion } from "./v3";

export const metadata: Metadata = {
  title: "Colour. Meridian brand guidelines",
};

const CH = "colour";

export default function Page() {
  return (
    <Shell slug={CH}>
      <VisionFilters />

      <Section
        chapter={CH}
        id="why"
        lead="The palette was rebuilt from colour psychology, not taste: what the evidence says about calm, energy and trust, what colours mean in India and the US, and how premium palettes balance warm against cool."
      >
        <Sub title="What the research says" note="Six findings and what each one changes. Full notes and sources: design/research/colour-psychology.md.">
          <Findings />
        </Sub>
        <Sub title="Three directions, one applied" note="The same page in each. A is applied across these guidelines; B and C stay on file in case the founders want to go further.">
          <Directions />
        </Sub>
        <Sub title="Proportion" note="How much of any view each colour may take. Rim Light is a light, not a fill: about 2%.">
          <Proportion />
        </Sub>
      </Section>

      <Section
        chapter={CH}
        id="system"
        lead="Meridian’s palette is not a list of colours but five groups, each with one job and one place. Learn the groups and every choice follows."
      >
        <Sub
          title="One page, taken apart"
          onHold
          note="A Meridian page uses all five groups at once, each where it belongs. The numbers match the groups below. Drawn on the v2 noon split; the hero is still open."
        >
          <SystemMap />
          <GroupLegend />
        </Sub>
        <Sub title="Where each group may appear" note="Read across: a group may appear only where it is marked. When a design needs a colour outside its group, the design is wrong, not the palette.">
          <PlaceMatrix />
        </Sub>
      </Section>

      <Section
        chapter={CH}
        id="core"
        lead="Paper, ink and one flat indigo carry the brand everywhere. Surface and mist give the page its layers; the white line is a rare accent. Its v2 split is shown on hold."
      >
        <Sub title="The six core colours" note="Shown doing their jobs. Ratios are for the type each one carries.">
          <CorePanels />
        </Sub>
        <Sub title="Supporting colours" note="Quieter roles inside the core group: secondary text, hairlines, pressed states and selections.">
          <SupportRow />
        </Sub>
      </Section>

      <Section
        chapter={CH}
        id="scales"
        lead="Eleven steps of indigo and of neutral, built in OKLCH so the steps stay even. Use the named roles first; reach for a step only for states, charts and dense product UI."
      >
        <Sub title="Indigo" note="Step 700 is Oculus, the brand indigo; 500 is the bright step for chart lines. Each step shows its value and its contrast on white.">
          <Ramp scale="indigo" />
        </Sub>
        <Sub title="Neutral" note="Warm: from Haze at 50 through a muted rose to deep indigo at 950, so greys never turn cold against the paper. The named roles sit close to these steps.">
          <Ramp scale="neutral" />
        </Sub>
        <Sub title="Steps at work" note="Hover, selection, pressed and disabled states, and sequential data, all from the two scales.">
          <ScalesInUse />
        </Sub>
      </Section>

      <Section
        chapter={CH}
        id="light"
        lead="Six colours of light, used only as light: soft in the corners of the four grounds, and crisp in a few light moments. They never fill a button, a card, a border or a word."
      >
        <Sub title="Light moments" note="Light is rare. It appears only as a crisp box or opening of light that holds one thing worth reading: a number, a verdict. Never as a wash behind a whole page, never behind body text.">
          <Moments />
        </Sub>
        <Sub title="The four grounds" note="Soft light in the corners of paper or indigo, for heroes, slides, covers and cards. Read from the brand’s own recipe file.">
          <Gradients />
        </Sub>
        <Sub title="Light is atmosphere, never paint" note="The four mistakes that turn light into decoration.">
          <Rules cols={4}>
            <Do note="Dawn behind the content; indigo for the action.">
              <Ground kind="dawn" grain className={c.ruleFill}>
                <span className={c.lift}>
                  <Button>Start building</Button>
                </span>
              </Ground>
            </Do>
            <Dont note="A light colour as a button fill.">
              <span className={c.badBtn} style={{ background: "var(--color-light-apricot)", color: "var(--color-ink)" }}>
                Start building
              </span>
            </Dont>
            <Dont note="A light colour as text or a border.">
              <span className={ds.dSm} style={{ color: "var(--color-light-lavender)" }}>
                Build anything.
              </span>
            </Dont>
            <Dont note="A gradient inside a product card.">
              <Ground kind="dusk" grain className={c.badCard}>
                <span className={c.badCardInner}>
                  <span className={ds.titleMd}>Class booking</span>
                  <span className={ds.caption}>31 of the 40 asked for it first.</span>
                </span>
              </Ground>
            </Dont>
          </Rules>
        </Sub>
      </Section>

      <Section
        chapter={CH}
        id="marks"
        lead="Lime and lilac mean one thing: a decision was made. They appear inside product pieces, where Astra kept or deferred a feature, and nowhere else."
      >
        <Sub title="In context" note="Click a feature to change its verdict. The stages carry the same lime on the current step.">
          <Specimen ground="none" pad={false}>
            <Ground kind="haze" grain className={c.marksStage}>
              <div className={c.marksGrid}>
                <Card>
                  <div className={c.cardHead}>
                    <span className={ds.label}>{SAMPLE_RUN.idea}</span>
                    <Tag>Sample run on an example idea</Tag>
                  </div>
                  <VerdictPlayground />
                </Card>
                <Card>
                  <div className={c.cardHead}>
                    <span className={ds.label}>Stages</span>
                    <Tag>Example</Tag>
                  </div>
                  <StageSteps current={3} />
                </Card>
              </div>
            </Ground>
          </Specimen>
        </Sub>
        <Sub title="Anatomy of the three verdicts" note="Lime and lilac are always read with ink. Kill uses no mark at all.">
          <MarkAnatomy />
        </Sub>
        <Sub title="Marks mean decided" note="Used anywhere else, they stop meaning anything.">
          <Rules cols={4}>
            <Do note="Lime behind a feature that was kept.">
              <span className={ds.titleMd}>
                <VerdictMark verdict="build">Class booking</VerdictMark> stays.
              </span>
            </Do>
            <Dont note="Lime as a highlight in a headline.">
              <span className={ds.dSm}>
                Build <mark className={ds.build}>anything.</mark>
              </span>
            </Dont>
            <Dont note="Lilac or lime as a section ground.">
              <div className={c.badGround} style={{ background: "var(--color-mark-lilac)" }}>
                <span className={ds.titleMd}>How it works</span>
              </div>
            </Dont>
            <Dont note="Lime on chrome: nav, tags, links.">
              <span className={c.badNav}>
                <span>How it works</span>
                <span style={{ background: "var(--color-mark-lime)" }}>Showcases</span>
              </span>
            </Dont>
          </Rules>
        </Sub>
      </Section>

      <Section
        chapter={CH}
        id="band"
        lead="One orange, from a ruled drafting sheet, for the hardware story only: Meridian designing prototypes and, with Armature Labs, building them."
      >
        <Sub title="In context" note="The build sheet: ruled sheet ground, one band, ink type on it, a strict table and a line drawing.">
          <Specimen ground="sheet" pad={false}>
            <BuildSheet />
          </Specimen>
        </Sub>
        <Sub title="The band’s three colours">
          <BandValues />
        </Sub>
        <Sub title="One band, ink on it, hardware only">
          <Rules cols={4}>
            <Do note={`Ink on orange: ${ratioText("on-band", "band-orange")}.`} ground="sheet">
              <div className={c.bandRule} style={{ color: "var(--color-on-band)" }}>
                <span className={ds.dSm}>Hardware</span>
              </div>
            </Do>
            <Dont note={`White on orange: ${ratioText("surface", "band-orange")}, below 4.5.`} ground="sheet">
              <div className={c.bandRule} style={{ color: "var(--color-surface)" }}>
                <span className={ds.dSm}>Hardware</span>
              </div>
            </Dont>
            <Dont note="Orange as a call to action on the website.">
              <span className={c.badBtn} style={{ background: "var(--color-band-orange)", color: "var(--color-on-band)" }}>
                Start building
              </span>
            </Dont>
            <Dont note="Two bands, or a band that is not on a sheet." ground="sheet">
              <div className={c.twoBands}>
                <i />
                <i />
              </div>
            </Dont>
          </Rules>
        </Sub>
      </Section>

      <Section
        chapter={CH}
        id="states"
        lead="Inside the app, colour reports what happened. Error red for mistakes and destructive actions, indigo soft for information and selection, and the two marks for success and waiting. There is no green and no yellow."
      >
        <Sub title="The product talking back" note="Every state in place. Each one also says what happened in words.">
          <Specimen ground="paper" pad={false}>
            <StateBoard />
          </Specimen>
        </Sub>
        <Sub title="State pairs, measured">
          <table className={c.pairs}>
            <thead>
              <tr>
                <th>State</th>
                <th>Ground</th>
                <th>Type</th>
                <th>Contrast</th>
                <th>Where</th>
              </tr>
            </thead>
            <tbody>
              {(
                [
                  ["Error", "paper", "error", "Messages under fields"],
                  ["Destructive", "error", "on-error", "Delete and discard buttons, app only"],
                  ["Info", "indigo-soft", "ink", "Notes from Astra, info banners"],
                  ["Selection", "indigo-soft", "indigo-deep", "Selected rows, status tags"],
                  ["Success", "mark-lime", "on-mark", "A kept feature, a booking confirmed"],
                  ["Waiting", "mark-lilac", "on-mark", "A deferred feature"],
                ] as const
              ).map(([name, bg, fg, where]) => (
                <tr key={name}>
                  <td>
                    <b>{name}</b>
                  </td>
                  <td>
                    <span className={c.pairChip}>
                      <i style={{ background: `var(--color-${bg})` }} />
                      <code>{bg}</code>
                    </span>
                  </td>
                  <td>
                    <span className={c.pairChip}>
                      <i style={{ background: `var(--color-${fg})` }} />
                      <code>{fg}</code>
                    </span>
                  </td>
                  <td>
                    <Ratio fg={fg} bg={bg} />
                  </td>
                  <td className={c.muted}>{where}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </Sub>
      </Section>

      <Section
        chapter={CH}
        id="data"
        lead="Charts are their own place, with five colours of their own. Each holds at least 3 to 1 on white, so bars and lines read without their labels."
      >
        <Sub title="Five series" note="Use them in this order. The first or focal series is always indigo.">
          <VizStrip />
        </Sub>
        <Sub title="In a chart" note="Label directly, keep gridlines quiet, and let lime mark a verdict, never a series.">
          <Grid cols={2}>
            <Specimen name="Two series, one verdict" note="Lime marks the kept feature">
              <div className={c.chartBox}>
                <div className={c.chartHead}>
                  <span className={ds.titleMd}>{CHART.title}</span>
                  <Tag>Example</Tag>
                </div>
                <ul className={c.chartKey}>
                  {CHART.series.map((s) => (
                    <li key={s.token}>
                      <i style={{ background: `var(--color-${s.token})` }} />
                      {s.name}
                    </li>
                  ))}
                  <li>
                    <i className={c.keyLime} />
                    Kept
                  </li>
                </ul>
                <BarChart />
              </div>
            </Specimen>
            <Specimen name="Five parts of a whole" note="Series in order, values on the bar">
              <div className={c.chartBox}>
                <div className={c.chartHead}>
                  <span className={ds.titleMd}>{MIX_STACK.title}</span>
                  <Tag>Example</Tag>
                </div>
                <StackBar />
              </div>
            </Specimen>
          </Grid>
        </Sub>
      </Section>

      <Section
        chapter={CH}
        id="proportion"
        lead="How much of each colour a surface shows. Paper and its light lead, indigo is a field or an action, ink is type, and the marks are a few words at most."
      >
        <Proportions />
        <div style={{ marginTop: 56 }}>
          <Rules cols={3}>
            <Do note="Paper leads; one indigo field.">
              <div className={c.propRule}>
                <i style={{ flexGrow: 5, background: "var(--color-paper)" }} />
                <i style={{ flexGrow: 2, background: "var(--color-indigo)" }} />
                <i style={{ flexGrow: 2, background: "var(--color-surface)" }} />
                <i style={{ flexGrow: 1, background: "var(--color-ink)" }} />
              </div>
            </Do>
            <Dont note="Indigo flooding the page: one indigo field per page at most.">
              <div className={c.propRule}>
                <i style={{ flexGrow: 8, background: "var(--color-indigo)" }} />
                <i style={{ flexGrow: 1, background: "var(--color-paper)" }} />
                <i style={{ flexGrow: 1, background: "var(--color-ink)" }} />
              </div>
            </Dont>
            <Dont note="Marks used as areas.">
              <div className={c.propRule}>
                <i style={{ flexGrow: 4, background: "var(--color-paper)" }} />
                <i style={{ flexGrow: 3, background: "var(--color-mark-lime)" }} />
                <i style={{ flexGrow: 2, background: "var(--color-mark-lilac)" }} />
                <i style={{ flexGrow: 1, background: "var(--color-ink)" }} />
              </div>
            </Dont>
          </Rules>
        </div>
      </Section>

      <Section
        chapter={CH}
        id="accessibility"
        lead={`Every text colour measured on every ground with the WCAG 2 formula. Reading text needs AA (4.5 to 1); type at 24px and up needs 3 to 1. Ink on paper is ${ratio("ink", "paper").toFixed(2)} to 1.`}
      >
        <Sub title="The contrast matrix" note="Each cell is the real pair. A dot marks the pairs the system uses; the rest are measured so nobody has to guess.">
          <ContrastMatrix />
          <div className={c.matrixKey}>
            <span>
              <b>AAA</b> 7 to 1 and up
            </span>
            <span>
              <b>AA</b> 4.5 to 1, any text
            </span>
            <span>
              <b>AA large</b> 3 to 1, 24px and up only
            </span>
            <span>
              <b>fail</b> never for type
            </span>
            <span>
              <i className={c.keyDot} /> used in the system
            </span>
          </div>
        </Sub>
        <Sub
          title="Colour blindness"
          note="About 1 in 12 men and 1 in 200 women see red and green differently. The same pieces, simulated: verdicts still read by shape and word, chart series by order and label."
        >
          <VisionRow />
        </Sub>
        <Sub title="Never by colour alone">
          <ul className={c.checks}>
            <li>
              <b>Verdicts</b> carry a shape and a word: a highlighter for build, a pill and “defer”, an ink pill, “kill” and a strike.
            </li>
            <li>
              <b>Errors</b> carry a message in words under the field, not only a red border.
            </li>
            <li>
              <b>Charts</b> label series directly and keep indigo first, so order tells them apart when hue does not.
            </li>
            <li>
              <b>Links</b> in running text are underlined, not only indigo.
            </li>
            <li>
              <b>Ink 3</b> ({ratioText("ink-3", "paper")} on paper) is for disabled text and numbers 24px and larger only.
            </li>
            <li>
              <b>Focus</b> is a 2px indigo ring with a white gap, visible on paper, surface and mist.
            </li>
          </ul>
        </Sub>
      </Section>

      <Section
        chapter={CH}
        id="specs"
        lead="Every colour in every notation, computed from the values in DESIGN.md. Use HEX and RGB on screen, OKLCH when building new steps."
      >
        <SpecTables />
        <Note title="Print">
          CMYK values are a straight conversion for reference only; colours on paper must be matched from a printed proof. No Pantone matches
          have been made yet, so none are listed.
        </Note>
      </Section>
    </Shell>
  );
}
