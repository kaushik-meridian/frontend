import type { Metadata } from "next";
import { Fragment, type ReactNode } from "react";
import { STAGES } from "../../_brand/content";
import { Button, ds, Ground, IconButton } from "../../_ds/components";
import { Badge, List, ListItem } from "../../_ds/data";
import { Icon, ICON_NAMES } from "../../_ds/icons";
import { LibIcon, MERIDIAN_ICONS, MeridianIcon, splitId, STAGE_CONCEPT, type MeridianIconName } from "../../_ds/icon-lib";
import { SideNav } from "../../_ds/nav";
import { Code, Do, Dont, Note, Rules, Section, Shell, SpecTable, Sub } from "../_bk/bk";
import { CONCEPTS, LIBRARIES, nameFor, type ConceptId, type Library } from "./candidates";
import c from "./icons.module.css";

export const metadata: Metadata = {
  title: "Iconography. Meridian brand guidelines",
};

const cx = (...k: (string | false | undefined)[]) => k.filter(Boolean).join(" ");
const fmt = (n: number) => n.toLocaleString("en-GB");

const PICK = "phosphor";

/* ---------- 7.1 Library candidates ---------- */

/** Every concept in every library variant: 24px on paper, 16px on mist. */
function Matrix() {
  const cols = LIBRARIES.flatMap((lib) => lib.variants.map((v) => ({ lib, v })));
  return (
    <div className={c.matrixWrap}>
      <div className={c.matrix} style={{ gridTemplateColumns: `minmax(0, 2.2fr) repeat(${cols.length * 2}, minmax(0, 1fr))` }}>
        <div className={c.mCorner} />
        {LIBRARIES.map((lib) => (
          <div key={lib.id} className={cx(c.mLib, lib.id === PICK && c.mLibPick)} style={{ gridColumn: `span ${lib.variants.length * 2}` }}>
            <span>{lib.name}</span>
            {lib.id === PICK && <em>Recommended</em>}
          </div>
        ))}

        <div className={c.mCornerNote}>24 on paper · 16 on mist</div>
        {cols.map(({ lib, v }) => (
          <div key={`${lib.id}${v.label}`} className={cx(c.mVar, lib.id === PICK && v.suffix === "" && c.mVarPick)} style={{ gridColumn: "span 2" }}>
            {v.label}
          </div>
        ))}

        {CONCEPTS.map((k) => (
          <Fragment key={k.id}>
            <div className={c.mConcept}>
              {k.label}
              {k.id === "ai" && <small>Comparison only</small>}
            </div>
            {cols.map(({ lib, v }) => {
              const name = nameFor(lib, v, k.id);
              return (
                <Fragment key={`${lib.id}${v.label}`}>
                  <div className={c.mPaper} title={`${lib.set}:${name}`}>
                    <LibIcon set={lib.set} name={name} size={24} />
                  </div>
                  <div className={c.mTint}>
                    <LibIcon set={lib.set} name={name} size={16} />
                  </div>
                </Fragment>
              );
            })}
          </Fragment>
        ))}
      </div>
    </div>
  );
}

const SAMPLE: ConceptId[] = ["idea", "send", "calendar", "chat", "search", "file", "chart", "hardware"];

function LibraryCard({ lib }: { lib: Library }) {
  const { perStyle, styles } = lib.count(lib.set);
  const pick = lib.id === PICK;
  return (
    <article className={cx(c.lib, pick && c.libPick)}>
      <Ground kind="haze" className={c.libStage}>
        {lib.variants.map((v) => (
          <div key={v.label} className={c.libRow}>
            <span className={c.libRowName}>{v.label}</span>
            <span className={c.libIcons}>
              {SAMPLE.map((k) => (
                <LibIcon key={k} set={lib.set} name={nameFor(lib, v, k)} size={24} />
              ))}
            </span>
          </div>
        ))}
      </Ground>

      <div className={c.libMain}>
        <div className={c.libTitle}>
          <h3 className={ds.titleLg}>{lib.name}</h3>
          {pick && <span className={c.pickTag}>Recommended</span>}
        </div>
        <p className={c.feel}>{lib.feel}</p>
        <dl className={c.facts}>
          <dt>Licence</dt>
          <dd>
            <b>{lib.licence}</b> {lib.terms}
          </dd>
          <dt>Icons</dt>
          <dd>
            <b>{fmt(perStyle)}</b>
            {styles > 1 ? ` per style, ${fmt(perStyle * styles)} in all` : " in one style"}
          </dd>
          <dt>Styles</dt>
          <dd>{lib.styles}</dd>
          <dt>Stroke</dt>
          <dd>{lib.stroke}</dd>
        </dl>
      </div>

      <div className={c.libVerdict}>
        <p className={c.vHead}>For a premium AI brand</p>
        <ul className={c.vList}>
          {lib.pros.map((p) => (
            <li key={p} className={c.vPro}>
              <MeridianIcon name="plus" size={16} />
              {p}
            </li>
          ))}
          {lib.cons.map((p) => (
            <li key={p} className={c.vCon}>
              <MeridianIcon name="minus" size={16} />
              {p}
            </li>
          ))}
        </ul>
      </div>
    </article>
  );
}

function Recommendation() {
  return (
    <div className={c.pick}>
      <div className={c.pickMain}>
        <span className={c.pickLabel}>Recommended library</span>
        <h3 className={cx(ds.dMd, c.pickName)}>Phosphor</h3>
        <p className={cx(ds.bodyLg, c.pickLead)}>Regular weight for every interface icon. Light at 32px and above. Bold, fill and duotone stay out.</p>
        <div className={c.pickSpecimen}>
          {(["idea", "build", "defer", "kill", "forecast", "chat", "hardware", "search"] as MeridianIconName[]).map((n) => (
            <MeridianIcon key={n} name={n} size={32} weight="light" />
          ))}
        </div>
      </div>
      <ol className={c.pickWhy}>
        <li>
          <b>It matches the type.</b> At 20px its stroke is 1.25px; Archivo&rsquo;s regular stem at 15px is 1.3px. Icon and word carry the same
          weight, so neither shouts.
        </li>
        <li>
          <b>One drawing, six weights.</b> Light at display sizes keeps the line fine on slides and empty states without a second library.
        </li>
        <li>
          <b>Nothing missing.</b> All 19 concepts and all 53 of the retired icons have a direct match, and the licence is MIT.
        </li>
        <li className={c.runner}>
          <b>Runner-up: Solar, linear.</b> The most polished drawing of the five and the best marketing style (bold duotone). It loses on
          attribution (CC BY), on a few near matches, and on inner detail that turns to texture at 16px. Choose it if the brand should feel
          softer and more decorative.
        </li>
      </ol>
    </div>
  );
}

/* ---------- 7.2 Recommended set in use ---------- */

function Fig({ span, paper = false, flush = false, caption, children }: { span: 5 | 6 | 7 | 12; paper?: boolean; flush?: boolean; caption: ReactNode; children: ReactNode }) {
  return (
    <figure className={cx(c.fig, c[`span${span}`])}>
      <div className={cx(c.figStage, paper && c.figPaper, flush && c.figFlush)}>{children}</div>
      <figcaption className={c.figCap}>{caption}</figcaption>
    </figure>
  );
}

const NAV: { id: string; label: string; icon: MeridianIconName; count?: number }[] = [
  { id: "home", label: "Home", icon: "home" },
  { id: "ideas", label: "Ideas", icon: "folder", count: 3 },
  { id: "verdicts", label: "Verdicts", icon: "verdict" },
  { id: "forecasts", label: "Forecasts", icon: "forecast" },
  { id: "hardware", label: "Hardware", icon: "hardware" },
];

function InUse() {
  return (
    <div className={c.useGrid}>
      <Fig
        span={12}
        caption={
          <>
            <b>Buttons.</b> Real <code>Button</code> and <code>IconButton</code> components with Phosphor regular at 20px. The arrow follows the label;
            every other icon leads it. Icon-only buttons are round and named for screen readers.
          </>
        }
      >
        <div className={c.btnBlock}>
          <div className={c.btnRow}>
            <Button iconAfter={<MeridianIcon name="arrow-right" size={20} />}>Start a run</Button>
            <Button variant="secondary" icon={<MeridianIcon name="share" size={20} />}>
              Share report
            </Button>
            <Button variant="quiet" icon={<MeridianIcon name="link" size={20} />}>
              Copy link
            </Button>
            <IconButton label="Edit" icon={<MeridianIcon name="edit" size={20} />} />
            <IconButton label="More" variant="quiet" icon={<MeridianIcon name="more" size={20} />} />
          </div>
          <dl className={c.anno}>
            <dt>Icon in a 48 button</dt>
            <dd>20</dd>
            <dt>Icon to label</dt>
            <dd>8</dd>
            <dt>Weight</dt>
            <dd>Regular</dd>
            <dt>Arrows</dt>
            <dd>After the label</dd>
          </dl>
        </div>
      </Fig>

      <Fig
        span={5}
        paper
        caption={
          <>
            <b>Navigation.</b> 20px, ink 2 at rest. The current item turns ink, and its icon takes the one accent on the screen.
          </>
        }
      >
        <SideNav
          value="verdicts"
          items={NAV.map((n) => ({ id: n.id, label: n.label, count: n.count, icon: <MeridianIcon name={n.icon} size={20} /> }))}
          footer={
            <div className={c.navFoot}>
              <span>
                <MeridianIcon name="settings" size={20} />
                Settings
              </span>
              <span>
                <MeridianIcon name="help" size={20} />
                Help
              </span>
            </div>
          }
          className={c.nav}
        />
      </Fig>

      <Fig
        span={7}
        caption={
          <>
            <b>Lists.</b> A 20px icon names the kind of thing; the verdict icons ride inside their marks in ink. Sample run on an example idea.
          </>
        }
      >
        <List className={c.list}>
          {(
            [
              ["verdict", "Verdict report", "4 features, 1 to build", <Badge key="b" tone="build">
                <MeridianIcon name="build" size={16} />
                Build
              </Badge>],
              ["chat", "Interviews with gym owners", "40 asked, real and synthetic", <Badge key="d" tone="defer">
                <MeridianIcon name="defer" size={16} />
                Defer
              </Badge>],
              ["forecast", "Revenue Viability Date", "Example forecast: 96 days", <Badge key="k" tone="kill">
                <MeridianIcon name="kill" size={16} />
                Kill
              </Badge>],
              ["file", "Positioning brief", "Shared with 2 people", <span key="m" className={c.listMore}>
                <MeridianIcon name="more" size={20} label="More" />
              </span>],
            ] as [MeridianIconName, string, string, ReactNode][]
          ).map(([icon, title, meta, trailing]) => (
            <ListItem key={title} lead={<span className={c.tile}><MeridianIcon name={icon} size={20} /></span>} title={title} meta={meta} trailing={trailing} />
          ))}
        </List>
      </Fig>

      <Fig
        span={12}
        paper
        caption={
          <>
            <b>Stages.</b> Each of the seven stages keeps an icon, always beside its name. The current stage is the accent.
          </>
        }
      >
        <div className={c.stages}>
          {STAGES.map((st) => (
            <span key={st.n} className={cx(c.stage, st.n === 4 && c.stageNow)}>
              <MeridianIcon name={STAGE_CONCEPT[st.short]} size={20} />
              {st.name}
            </span>
          ))}
        </div>
      </Fig>
    </div>
  );
}

/** Weights at true size beside 15 and 17px text. */
function WeightRow() {
  const weights = [
    { label: "Light", suffix: "-light", stroke: "0.94", verdict: "Too thin: the icon fades beside the word" },
    { label: "Regular", suffix: "", stroke: "1.25", verdict: "Matches the stem. The pair reads as one line", pick: true },
    { label: "Bold", suffix: "-bold", stroke: "1.88", verdict: "Heavier than the text: the icon leads" },
  ];
  return (
    <div className={c.weights}>
      {weights.map((w) => (
        <figure key={w.label} className={cx(c.weight, w.pick && c.weightPick)}>
          <div className={c.weightStage}>
            <span className={c.wSm}>
              <LibIcon set="ph" name={`calendar-blank${w.suffix}`} size={20} />
              Due Friday
            </span>
            <span className={c.wMd}>
              <LibIcon set="ph" name={`chat-circle${w.suffix}`} size={20} />
              Ask Astra about pricing
            </span>
          </div>
          <figcaption className={c.weightCap}>
            <b>
              {w.label} at 20 · {w.stroke}px
            </b>
            <span>{w.verdict}</span>
          </figcaption>
        </figure>
      ))}
    </div>
  );
}

/** The pair at four times: the icon's stroke against Archivo's stem. */
function Magnified() {
  return (
    <figure className={c.mag}>
      <div className={c.magStage}>
        <span className={c.magPair}>
          <LibIcon set="ph" name="calendar-blank" size={80} />
          <span className={c.magWord}>Due</span>
        </span>
        <dl className={c.magSpec}>
          <dt>Icon stroke</dt>
          <dd>1.25 px</dd>
          <dt>Archivo 400 stem at 15px</dt>
          <dd>1.32 px</dd>
          <dt>Archivo 400 stem at 17px</dt>
          <dd>1.50 px</dd>
        </dl>
      </div>
      <figcaption className={c.figCap}>
        <b>At four times.</b> Phosphor regular at 20px beside 15px Archivo, scaled up together. Stems measured from the font: 0.088 em (l) to 0.095
        em (H) at weight 400.
      </figcaption>
    </figure>
  );
}

function ColourRow({ names, tone }: { names: MeridianIconName[]; tone: "ink" | "ink2" | "accent" | "many" | "marks" | "duo" }) {
  return (
    <div className={cx(c.cRow, c[`c_${tone}`])}>
      {names.map((n, i) =>
        tone === "duo" ? (
          <span key={n} className={c.cDuo}>
            <LibIcon set="ph" name={`${splitId(MERIDIAN_ICONS[n]).name}-duotone`} size={28} />
          </span>
        ) : (
          <span key={n} className={c.cItem} data-i={i}>
            <MeridianIcon name={n} size={24} />
          </span>
        ),
      )}
    </div>
  );
}

/* ---------- 7.3 Retired ---------- */

function Retired() {
  return (
    <div className={c.retired}>
      <div className={c.retiredHead}>
        <span className={c.retiredTag}>Retired</span>
        <span>Each old icon, left, beside its Phosphor replacement in MERIDIAN_ICONS. Every name carries over, so a call site changes Icon to MeridianIcon and nothing else.</span>
      </div>
      <ul className={c.retiredGrid}>
        {ICON_NAMES.map((n) => (
          <li key={n}>
            <span className={c.old}>
              <Icon name={n} size={16} />
            </span>
            <span className={c.to} aria-hidden>
              →
            </span>
            <span className={c.new}>
              <MeridianIcon name={n} size={16} />
            </span>
            <code>{n}</code>
          </li>
        ))}
      </ul>
    </div>
  );
}

/* ---------- Page ---------- */

export default function Page() {
  return (
    <Shell slug="icons">
      <Section
        chapter="icons"
        id="candidates"
        lead="Five free libraries, each drawing the same nineteen Meridian ideas exactly as shipped. We recommend Phosphor in its regular weight; the owner makes the call."
      >
        <Sub
          title="Side by side"
          note="Read across a row to compare one idea; read down a column to judge a family. Hover an icon for its name in the library."
        >
          <Matrix />
        </Sub>

        <Sub title="The five libraries" note="Shown at 24px on the haze ground. Counts are taken from the installed packages, not the libraries' marketing.">
          <div className={c.libs}>
            {LIBRARIES.map((lib) => (
              <LibraryCard key={lib.id} lib={lib} />
            ))}
          </div>
        </Sub>

        <Sub title="Recommendation" note="A recommendation, not a decision. Every library above is installed and one map away from live.">
          <Recommendation />
        </Sub>
      </Section>

      <Section
        chapter="icons"
        id="recommended"
        lead="Phosphor regular at 20px in the interface and 24px beside body text. Icons take the colour of their words, with one accent at most."
      >
        <Sub title="Buttons, navigation and lists" note="The kit's own components with the new icons passed in. Nothing in the components changed.">
          <InUse />
        </Sub>

        <Sub
          title="Weight beside Archivo"
          note="Phosphor sets weight by style, not by number, so the size picks the stroke. Regular at 20px is the pair for 15 to 17px text."
        >
          <WeightRow />
          <div className={c.weightSpec}>
            <Magnified />
            <SpecTable
              head={["Text", "Archivo stem", "Icon", "Stroke"]}
              rows={[
                ["Caption 13 / 400", "1.1 px", "16, regular", "1.0 px"],
                ["Label 14 / 500", "1.5 px", "20, regular", "1.25 px"],
                [<b key="b">Body small 15 / 400</b>, "1.3 px", <b key="i">20, regular</b>, "1.25 px"],
                ["Button 15 / 600", "1.8 px", "20, regular", "1.25 px"],
                [<b key="b">Body 17 / 400</b>, "1.5 px", <b key="i">20 inline, 24 leading</b>, "1.25, 1.5 px"],
                ["Display 32 and up", "Not paired", "32 to 48, light", "1.5 to 2.25 px"],
              ]}
            />
          </div>
          <Note title="Buttons">
            The button label is weight 600, so its stem (1.8px) is heavier than a regular icon. Keep regular: bold at 20px matches the label
            but makes every button look loud. The icon is the quieter partner.
          </Note>
        </Sub>

        <Sub title="Colour" note="Icons are ink or ink 2, the colour of the words beside them. One accent at most per view.">
          <Rules cols={3}>
            <Do note="Ink, beside ink text. The icon is part of the label.">
              <ColourRow tone="ink" names={["idea", "calendar", "chat", "file"]} />
            </Do>
            <Do note="Ink 2 for icons at rest, metadata and placeholders.">
              <ColourRow tone="ink2" names={["idea", "calendar", "chat", "file"]} />
            </Do>
            <Do note="One accent per view: the current item, white on indigo, or the icon inside the primary button.">
              <ColourRow tone="accent" names={["home", "verdict", "forecast", "settings"]} />
            </Do>
            <Dont note="A colour per icon. Colour is for state, not for telling icons apart.">
              <ColourRow tone="many" names={["home", "verdict", "forecast", "settings"]} />
            </Dont>
            <Dont note="Mark or band colours on icons. Lime, lilac and orange belong to verdicts and builds.">
              <ColourRow tone="marks" names={["check", "defer", "hardware"]} />
            </Dont>
            <Dont note="Duotone fills, or icons in tinted circles as decoration.">
              <ColourRow tone="duo" names={["idea", "chat", "chart"]} />
            </Dont>
          </Rules>
        </Sub>

        <Sub title="In code" note="One component for brand use. The library sits behind a single map, so a different choice is a one-file change.">
          <Code>{`import { MeridianIcon, LibIcon } from "@/app/_ds/icon-lib";

<MeridianIcon name="search" size={20} />           // Phosphor regular, currentColor
<MeridianIcon name="send" size={20} label="Send" /> // icon-only button: give it a name
<MeridianIcon name="idea" size={48} weight="light" />  // display sizes
<LibIcon set="solar" name="lightbulb-linear" />    // any icon from a candidate set

// app/_ds/icon-lib.tsx: the swap point
export const MERIDIAN_ICONS = {
  idea: "ph:lightbulb",
  build: "ph:hammer",
  defer: "ph:hourglass-medium",
  kill: "ph:x-circle",
  …
};`}</Code>
        </Sub>
      </Section>

      <Section
        chapter="icons"
        id="retired"
        lead="The 53 hand-drawn icons from v1.0 stay in app/_ds/icons.tsx until the owner signs off the swap, so existing pages keep rendering. Nothing new should use them."
      >
        <Retired />
      </Section>
    </Shell>
  );
}
