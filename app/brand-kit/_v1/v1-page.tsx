
import type { ReactNode } from "react";
import { LINES, PRODUCT, SHOWCASES } from "../../_brand/content";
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
  Mark,
  NoonLine,
  PromptBar,
  SpecTable,
  StageSteps,
  Tag,
  TextInput,
  VerdictList,
  Wordmark,
} from "../../_ds/components";
import { StagePlayground, VerdictPlayground } from "../../_ds/interactive";
import s from "./page.module.css";


const SECTIONS = [
  ["principles", "Principles"],
  ["colour", "Colour"],
  ["type", "Type"],
  ["space", "Space, shape, depth"],
  ["logo", "Logo"],
  ["components", "Components"],
  ["in-use", "In use"],
  ["rules", "Do and don't"],
] as const;

const SHEET_ROWS: [string, string][] = [
  ["Validate", "Demand tested with real and synthetic customers"],
  ["Design", "A hardware prototype, drawn by Meridian"],
  ["Build", "Real units, made with Armature Labs"],
  ["Launch", "Pilot users, a changelog, the next version"],
];

export function V1Page() {
  return (
    <main className={s.page}>
      <Cover />
      <div className={s.layout}>
        <aside className={s.side}>
          <Wordmark />
          <p className={s.sideTitle}>Brand kit</p>
          <nav className={s.sideNav}>
            {SECTIONS.map(([id, name], i) => (
              <a key={id} href={`#${id}`}>
                <span>{String(i + 1).padStart(2, "0")}</span>
                {name}
              </a>
            ))}
          </nav>
          <p className={s.sideNote}>
            Source: <code>DESIGN.md</code>. Tokens: <code>design-tokens.css</code>, <code>meridian.tokens.json</code>.
          </p>
        </aside>
        <div className={s.main}>
          <Principles />
          <Colour />
          <Type />
          <Space />
          <Logo />
          <Components />
          <InUse />
          <Rules />
        </div>
      </div>
    </main>
  );
}

function Section({ id, n, title, lead, children }: { id: string; n: number; title: string; lead: string; children: ReactNode }) {
  return (
    <section id={id} className={s.section}>
      <header className={s.secHead}>
        <span className={s.secNum}>{String(n).padStart(2, "0")}</span>
        <h2 className={ds.dLg}>{title}</h2>
        <p className={`${ds.bodyLg} ${s.lead}`}>{lead}</p>
      </header>
      {children}
    </section>
  );
}

function Specimen({ name, note, children, wide = false, flush = false }: { name: string; note?: string; children: ReactNode; wide?: boolean; flush?: boolean }) {
  return (
    <figure className={`${s.specimen} ${wide ? s.wide : ""}`}>
      <div className={`${s.stage} ${flush ? s.flush : ""}`}>{children}</div>
      <figcaption className={s.specCap}>
        <code>{name}</code>
        {note && <span>{note}</span>}
      </figcaption>
    </figure>
  );
}

/* ---------- Cover ---------- */

function Cover() {
  return (
    <header className={s.cover}>
      <Ground kind="dawn" grain className={s.coverHalf} />
      <Ground kind="noon" grain className={`${s.coverHalf} ${s.coverRight}`} />
      <NoonLine />
      <div className={s.coverTop}>
        <Wordmark />
        <span className={s.coverMeta}>Version 0.1 · 8 December 2026</span>
      </div>
      <h1 className={`${ds.dHero} ${s.coverLine}`}>
        <span className={s.before}>Brand</span>
        <span className={s.after}>kit.</span>
      </h1>
      <div className={s.coverFoot}>
        <p className={ds.bodyLg}>How Meridian looks, everywhere: the website, the product, decks, documents and build sheets.</p>
        <p className={`${ds.bodyLg} ${s.coverFootRight}`}>Every colour has one job and one place.</p>
      </div>
    </header>
  );
}

/* ---------- 01 Principles ---------- */

function Principles() {
  const items = [
    ["The noon line", "Before the line, an idea: paper, ink, early light. After it, a product: flat indigo. One white line per page, and a headline may cross it."],
    ["One job per colour", "Core everywhere. Light only in gradients. Marks only where a decision was made. Orange only where something physical is built."],
    ["Wide and quiet type", "Archivo, one family. Headlines at 125% width and weight 400. Size does the work, never bold."],
    ["Show the product", "Real-looking verdicts, dates and stages on white cards beat any illustration. Every example is labelled as one."],
    ["Light, never dark", "Generous, cool and bright. Nothing dark, metallic or solemn; no small capital labels; nothing borrowed from competitors."],
  ];
  return (
    <Section id="principles" n={1} title="Principles" lead="Five ideas hold the system together. When a choice is unclear, these decide it.">
      <ol className={s.principles}>
        {items.map(([t, d], i) => (
          <li key={t}>
            <span className={s.pNum}>{i + 1}</span>
            <h3 className={ds.dSm}>{t}</h3>
            <p className={`${ds.bodyMd} ${s.muted}`}>{d}</p>
          </li>
        ))}
      </ol>
    </Section>
  );
}

/* ---------- 02 Colour ---------- */

const CORE = [
  { name: "paper", hex: "#F3F5FA", share: 44, v: "--color-paper" },
  { name: "mist", hex: "#E6EBF7", share: 14, v: "--color-mist" },
  { name: "surface", hex: "#FFFFFF", share: 15, v: "--color-surface" },
  { name: "ink", hex: "#0B1026", share: 9, v: "--color-ink", dark: true },
  { name: "indigo", hex: "#2449F5", share: 18, v: "--color-indigo", dark: true },
];

const LIGHTS = [
  ["apricot", "#FAD3BC", "--color-light-apricot"],
  ["peach", "#F7B08A", "--color-light-peach"],
  ["rose", "#FF4F8B", "--color-light-rose"],
  ["lavender", "#D6D2FF", "--color-light-lavender"],
  ["sky", "#86D6F8", "--color-light-sky"],
];

const CONTRAST: [string, string, string, string][] = [
  ["--color-ink", "--color-paper", "Ink on paper", "17.3"],
  ["--color-ink-2", "--color-paper", "Ink 2 on paper", "6.9"],
  ["--color-on-indigo", "--color-indigo", "White on indigo", "6.3"],
  ["--color-indigo", "--color-paper", "Indigo on paper", "5.8"],
  ["--color-ink", "--color-indigo-soft", "Ink on indigo soft", "14.8"],
  ["--color-on-mark", "--color-mark-lime", "Ink on lime", "15.0"],
  ["--color-on-mark", "--color-mark-lilac", "Ink on lilac", "11.3"],
  ["--color-on-band", "--color-band-orange", "Ink on orange", "5.7"],
  ["--color-error", "--color-paper", "Error on paper", "5.3"],
  ["--color-ink-3", "--color-paper", "Ink 3: disabled only", "3.45"],
];

function Colour() {
  return (
    <Section
      id="colour"
      n={2}
      title="Colour"
      lead="Five groups. Each colour has one job and appears only in its place; if a design needs a colour outside its group, the design is wrong, not the palette."
    >
      <h3 className={`${ds.titleLg} ${s.sub}`}>Core: the brand, everywhere</h3>
      <div className={s.share}>
        {CORE.map((c) => (
          <div key={c.name} className={`${s.shareSeg} ${c.dark ? s.onDark : ""}`} style={{ flexGrow: c.share, background: `var(${c.v})` }}>
            <span className={ds.label}>{c.name}</span>
            <span className={ds.caption}>{c.hex}</span>
          </div>
        ))}
      </div>
      <p className={`${ds.caption} ${s.below}`}>
        Widths show roughly how much of a page each takes. Also in core: ink 2 #4B5372, ink 3 #7C839C, rule #D5DBE8, rule strong #B9C1D4,
        indigo deep #1630C9, indigo soft #DCE3FE, and the noon line in white.
      </p>

      <h3 className={`${ds.titleLg} ${s.sub}`}>Light: only inside these four gradients</h3>
      <div className={s.grads}>
        {[
          ["dawn", "Heroes, the before side, title slides"],
          ["noon", "The after side, indigo fields, section slides"],
          ["haze", "Working sections, document covers"],
          ["dusk", "Closing sections, the last slide"],
        ].map(([k, use]) => (
          <figure key={k} className={s.grad}>
            <Ground kind={k as "dawn"} grain className={s.gradPanel}>
              <span className={`${ds.dSm} ${s.gradName}`}>{k}</span>
            </Ground>
            <figcaption className={ds.caption}>{use}</figcaption>
          </figure>
        ))}
      </div>
      <p className={`${ds.caption} ${s.below} ${s.dots}`}>
        {LIGHTS.map(([n, hex, v]) => (
          <span key={n}>
            <i style={{ background: `var(${v})` }} />
            {n} {hex}
          </span>
        ))}
        <span>Never a button, border, fill or word.</span>
      </p>

      <div className={s.two}>
        <div>
          <h3 className={`${ds.titleLg} ${s.sub}`}>Marks: a decision was made</h3>
          <Card>
            <div className={s.cardHead}>
              <span className={ds.label}>A booking tool for indie gyms</span>
              <Tag>Sample run on an example idea</Tag>
            </div>
            <VerdictPlayground />
            <p className={`${ds.caption} ${s.hint}`}>Click a feature to change its verdict. Lime #D8F25A kept · lilac #CBC2F5 deferred · ink pill cut.</p>
          </Card>
        </div>
        <div>
          <h3 className={`${ds.titleLg} ${s.sub}`}>Band: something physical is built</h3>
          <div className={s.miniSheet}>
            <Band word="Hardware" />
            <div className={s.miniSheetBody}>
              <p className={ds.spec}>Meridian × Armature Labs · Build sheet 001</p>
              <SpecTable rows={SHEET_ROWS.slice(1, 3)} />
            </div>
          </div>
          <p className={`${ds.caption} ${s.below}`}>Orange #FB521A, one band per sheet, ink text only. Sheet #EEF0F3, rules #C7CCD6.</p>

          <h3 className={`${ds.titleLg} ${s.sub}`}>State: the product talking back</h3>
          <div className={s.stateRow}>
            <TextInput label="Your email" value="founder@" state="error" message="That email is missing its domain." />
            <div className={s.selectRow}>
              <span className={ds.label}>Selected idea</span>
              <span className={s.selected}>A booking tool for indie gyms</span>
            </div>
          </div>
        </div>
      </div>

      <h3 className={`${ds.titleLg} ${s.sub}`}>Contrast, measured</h3>
      <div className={s.contrast}>
        {CONTRAST.map(([fg, bg, name, ratio]) => (
          <div key={name} className={s.cChip} style={{ background: `var(${bg})`, color: `var(${fg})` }}>
            <span className={ds.dSm}>Aa</span>
            <span className={s.cRatio}>{ratio}</span>
            <span className={s.cName}>{name}</span>
          </div>
        ))}
      </div>
    </Section>
  );
}

/* ---------- 03 Type ---------- */

const SCALE: [string, string, string, string][] = [
  ["display-hero", "144 / 0.94", ds.dHero, "Build anything."],
  ["display-xl", "112 / 0.96", ds.dXl, "An idea is all you need."],
  ["display-lg", "76 / 0.98", ds.dLg, "Know your idea, before you build."],
  ["display-md", "48 / 1.0", ds.dMd, "Seven stages, one chat."],
  ["display-sm", "32 / 1.05", ds.dSm, "A booking tool for indie gyms"],
  ["title-lg", "24 / 1.25 · 500", ds.titleLg, "Sample run: 4 features, 3 verdicts"],
  ["title-md", "20 / 1.3 · 500", ds.titleMd, "Class booking"],
  ["body-lg", "19 / 1.5", ds.bodyLg, PRODUCT.what],
  ["body-md", "17 / 1.5", ds.bodyMd, PRODUCT.verdicts],
  ["body-sm", "15 / 1.45", ds.bodySm, "31 of the 40 asked for it first."],
  ["label", "14 / 1.3 · 500", ds.label, "Sample run on an example idea"],
  ["caption", "13 / 1.4", ds.caption, LINES.noAccount],
  ["spec", "13 / 1.35 · 85% width", ds.spec, "BUILD SHEET 001 · 2.1 KW · ±0.05 MM".toLowerCase()],
];

function Type() {
  return (
    <Section id="type" n={3} title="Type" lead="Archivo, one family, loaded with its width axis. Width is the second voice: wide for the brand, normal for reading, narrow for data.">
      <div className={s.widths}>
        {[
          [125, "Headlines, numerals, the wordmark"],
          [112, "Titles inside product pieces"],
          [100, "Reading text"],
          [85, "Build sheets, tables, data"],
        ].map(([w, use]) => (
          <div key={w} className={s.widthRow}>
            <span className={s.widthWord} style={{ fontStretch: `${w}%` }}>
              Meridian
            </span>
            <span className={ds.caption}>
              {w}% · {use}
            </span>
          </div>
        ))}
      </div>
      <div className={s.scale}>
        {SCALE.map(([token, size, cls, text]) => (
          <div key={token} className={s.scaleRow}>
            <div className={s.scaleMeta}>
              <code>{token}</code>
              <span className={ds.caption}>{size}</span>
            </div>
            <div className={`${cls} ${s.scaleSample}`}>{text}</div>
          </div>
        ))}
      </div>
    </Section>
  );
}

/* ---------- 04 Space, shape, depth ---------- */

const SPACING: [string, number][] = [
  ["xxs", 4],
  ["xs", 8],
  ["sm", 12],
  ["md", 16],
  ["lg", 24],
  ["xl", 32],
  ["xxl", 48],
  ["xxxl", 64],
  ["gutter", 56],
  ["section", 140],
];

const RADII: [string, string, string][] = [
  ["none", "0", "Sheets, the band, marks, slides"],
  ["xs", "4px", "Table tags, chart bars"],
  ["sm", "8px", "Inner panels"],
  ["md", "14px", "Inputs, menus"],
  ["lg", "22px", "Chat, compact cards"],
  ["xl", "26px", "Product cards"],
  ["pill", "999px", "Buttons, prompt, tags"],
];

function Space() {
  return (
    <Section id="space" n={4} title="Space, shape, depth" lead="A 4px base, generous sections, two families of shape, and depth that comes from light rather than hard shadows.">
      <div className={s.two}>
        <div>
          <h3 className={`${ds.titleLg} ${s.sub}`}>Spacing</h3>
          <div className={s.spacing}>
            {SPACING.map(([n, v]) => (
              <div key={n} className={s.spaceRow}>
                <code>{n}</code>
                <span className={s.spaceBar} style={{ width: v * 2 }} />
                <span className={ds.caption}>{v}px</span>
              </div>
            ))}
          </div>
          <p className={`${ds.caption} ${s.below}`}>Sections 140px apart; page gutter 56px; content at most 1312px; 20px between cards.</p>
        </div>
        <div>
          <h3 className={`${ds.titleLg} ${s.sub}`}>Shape</h3>
          <div className={s.radii}>
            {RADII.map(([n, v, use]) => (
              <div key={n} className={s.radius}>
                <span className={s.radiusBox} style={{ borderRadius: `var(--radius-${n})` }} />
                <code>{n}</code>
                <span className={ds.caption}>{v}</span>
                <span className={ds.caption}>{use}</span>
              </div>
            ))}
          </div>
          <p className={`${ds.caption} ${s.below}`}>Soft for everything a person touches; square for the physical world.</p>
        </div>
      </div>

      <h3 className={`${ds.titleLg} ${s.sub}`}>Depth</h3>
      <Ground kind="haze" className={s.depth}>
        <div className={s.depthTile} style={{ boxShadow: "none" }}>
          <span className={ds.label}>Flat</span>
          <span className={ds.caption}>Sections, sheets</span>
        </div>
        <div className={s.depthTile} style={{ boxShadow: "inset 0 0 0 1px var(--color-rule)" }}>
          <span className={ds.label}>Hairline</span>
          <span className={ds.caption}>Inputs, lists</span>
        </div>
        <Card compact className={s.depthTile}>
          <span className={ds.label}>Card</span>
          <span className={ds.caption}>Product pieces on paper</span>
        </Card>
        <Card compact lifted className={s.depthTile}>
          <span className={ds.label}>Lifted</span>
          <span className={ds.caption}>On indigo or over the line</span>
        </Card>
      </Ground>
    </Section>
  );
}

/* ---------- 05 Logo ---------- */

function Logo() {
  return (
    <Section id="logo" n={5} title="Logo" lead="Provisional. A indigo circle cut by the noon line, and the name set wide. The final mark still needs proper drawing.">
      <div className={s.logos}>
        <div className={s.logoTile} style={{ background: "var(--color-paper)" }}>
          <Wordmark size={44} />
        </div>
        <Ground kind="noon" className={s.logoTile}>
          <Wordmark size={44} onIndigo />
        </Ground>
        <Ground kind="dawn" className={s.logoTile}>
          <Wordmark size={44} />
        </Ground>
        <div className={`${s.logoTile} ${s.clear}`}>
          <span className={s.clearBox}>
            <Mark size={96} />
          </span>
          <span className={ds.caption}>Clear space: the height of the mark on every side.</span>
        </div>
      </div>
    </Section>
  );
}

/* ---------- 06 Components ---------- */

function Components() {
  return (
    <Section
      id="components"
      n={6}
      title="Components"
      lead="Live React components in app/_ds, built only from the tokens. The same pieces serve the website, the product and slides."
    >
      <div className={s.grid}>
        <Specimen name="button-primary · button-secondary · button-destructive" note="One primary per view. Pressed turns indigo deep.">
          <div className={s.row}>
            <Button>Start building</Button>
            <Button variant="primaryActive">Pressed</Button>
            <Button variant="secondary">How it works</Button>
            <Button variant="destructive">Delete idea</Button>
          </div>
        </Specimen>
        <Specimen name="button-on-indigo" note="On indigo, the action turns white." flush>
          <Ground kind="noon" className={s.pad}>
            <div className={s.row}>
              <Button variant="onIndigo">Start building</Button>
              <Button variant="secondaryOnIndigo">Showcases</Button>
            </div>
          </Ground>
        </Specimen>
        <Specimen name="prompt-bar · send-button" note="The most important component: the way in." wide flush>
          <Ground kind="dawn" grain className={s.padLg}>
            <PromptBar />
          </Ground>
        </Specimen>
        <Specimen name="text-input · -focus · -error">
          <div className={s.stack}>
            <TextInput label="Idea name" placeholder="Give it a working name" />
            <TextInput label="Who pays" value="Gym owners" state="focus" />
            <TextInput label="Your email" value="founder@" state="error" message="That email is missing its domain." />
          </div>
        </Specimen>
        <Specimen name="tag-example · tag-status" note="Examples are always labelled; statuses are real.">
          <div className={s.stack}>
            <div className={s.row}>
              <Tag>Example</Tag>
              <Tag>Sample run on an example idea</Tag>
              <Tag>Example forecast</Tag>
            </div>
            <div className={s.row}>
              {SHOWCASES.map((sc) => (
                <Tag key={sc.name} kind="status">
                  {sc.name}: {sc.status}
                </Tag>
              ))}
            </div>
          </div>
        </Specimen>
        <Specimen name="stage-step" note="Click a stage. Done in ink, current in indigo with a lime mark.">
          <StagePlayground />
        </Specimen>
        <Specimen name="date-readout" note="One numeral beats a chart.">
          <Card>
            <span className={ds.label}>Example forecast</span>
            <div style={{ marginTop: 14 }}>
              <DateReadout />
            </div>
          </Card>
        </Specimen>
        <Specimen name="chat-astra · chat-founder" note="Example conversation." wide>
          <div className={s.chatDemo}>
            <Chat>
              <Bubble from="founder">A booking tool for indie gyms.</Bubble>
              <Bubble from="astra">Before anything is built: who pays, and how do they book today? I will put it to 40 gym owners, real and synthetic.</Bubble>
              <Bubble from="founder">Go.</Bubble>
              <Bubble from="astra">Class booking is a build. Diet plans can wait. The supplements marketplace is cut.</Bubble>
            </Chat>
          </div>
        </Specimen>
        <Specimen name="build-sheet · band-orange · spec-table · drawing" note="Only for the hardware story." wide flush>
          <BuildSheet />
        </Specimen>
      </div>
    </Section>
  );
}

function BuildSheet({ small = false }: { small?: boolean }) {
  return (
    <div className={`${s.sheet} ${small ? s.sheetSmall : ""}`}>
      <Band />
      <div className={s.sheetBody}>
        <div className={`${ds.spec} ${s.sheetTop}`}>
          <span>Meridian × Armature Labs</span>
          <span>Hardware, from idea to unit</span>
          <span>Build sheet 001</span>
        </div>
        <div className={s.sheetGrid}>
          <div className={s.sheetText}>
            <Tag>Coming with Armature Labs</Tag>
            <h3 className={ds.dMd}>Ideas you can hold.</h3>
            <p className={`${ds.bodySm} ${s.muted}`}>
              Meridian already designs hardware prototypes. With Armature Labs, the physical product gets built, too.
            </p>
            <SpecTable rows={SHEET_ROWS} />
          </div>
          <div className={s.sheetDrawing}>
            <p className={ds.spec}>SafeGuard Lanyard, exploded · a real product built with Meridian, drawn for this page</p>
            <Drawing />
          </div>
        </div>
      </div>
    </div>
  );
}

/* ---------- 07 In use ---------- */

function InUse() {
  return (
    <Section
      id="in-use"
      n={7}
      title="In use"
      lead="The same pieces, put together. A product screen, the website's first view, two slides and a build sheet: one system across every surface."
    >
      <h3 className={`${ds.titleLg} ${s.sub}`}>Product: a run in progress</h3>
      <div className={s.app}>
        <aside className={s.appSide}>
          <Wordmark size={18} />
          <div className={s.appIdea}>
            <span className={ds.caption}>Current idea</span>
            <span className={ds.titleMd}>A booking tool for indie gyms</span>
          </div>
          <StageSteps current={3} />
          <div className={s.appSideFoot}>
            <Tag>Example</Tag>
          </div>
        </aside>
        <div className={s.appMain}>
          <div className={s.appBar}>
            <h4 className={ds.dSm}>Build positioning</h4>
            <div className={s.row}>
              <Tag>Sample run on an example idea</Tag>
              <Button variant="secondary">Share</Button>
            </div>
          </div>
          <div className={s.appBody}>
            <div className={s.appChat}>
              <Chat>
                <Bubble from="founder">A booking tool for indie gyms.</Bubble>
                <Bubble from="astra">I asked 40 gym owners, real and synthetic. 31 asked for class booking first.</Bubble>
                <Bubble from="astra">Here is what goes into the first version, and what waits.</Bubble>
              </Chat>
              <PromptBar note={false} />
            </div>
            <div className={s.appCards}>
              <Card compact>
                <span className={ds.label}>Verdicts</span>
                <VerdictList />
              </Card>
              <Card compact>
                <span className={ds.label}>Example forecast</span>
                <div style={{ marginTop: 10 }}>
                  <DateReadout compact />
                </div>
              </Card>
            </div>
          </div>
        </div>
      </div>

      <h3 className={`${ds.titleLg} ${s.sub}`}>Website: the first view</h3>
      <div className={s.hero}>
        <Ground kind="dawn" grain className={s.coverHalf} />
        <Ground kind="noon" grain className={`${s.coverHalf} ${s.coverRight}`} />
        <NoonLine />
        <div className={s.heroNav}>
          <Wordmark />
          <div className={s.heroNavRight}>
            <span>Showcases</span>
            <Button variant="onIndigo">Start</Button>
          </div>
        </div>
        <h4 className={`${ds.dXl} ${s.heroLine}`}>
          <span className={s.before}>Build</span>
          <span className={s.after}>anything.</span>
        </h4>
        <div className={s.heroAm}>
          <PromptBar />
        </div>
        <div className={s.heroPm}>
          <p className={ds.bodyLg}>{LINES.validate}</p>
        </div>
      </div>

      <h3 className={`${ds.titleLg} ${s.sub}`}>Slides</h3>
      <div className={s.slides}>
        <Ground kind="dawn" grain className={s.slide}>
          <Wordmark size={16} />
          <h4 className={`${ds.dMd} ${s.slideLine}`}>{LINES.anIdea}</h4>
          <span className={ds.caption}>Title slide · dawn</span>
        </Ground>
        <Ground kind="noon" grain className={s.slide}>
          <Wordmark size={16} onIndigo />
          <h4 className={`${ds.dMd} ${s.slideLine}`}>Seven stages, one chat.</h4>
          <span className={s.onIndigoCap}>Section slide · noon</span>
        </Ground>
        <Ground kind="haze" className={s.slide}>
          <span className={ds.label}>Know before you build</span>
          <Card compact className={s.slideCard}>
            <VerdictList rows={[...PRODUCT_ROWS]} />
          </Card>
          <span className={ds.caption}>Content slide · product pieces as on the site</span>
        </Ground>
      </div>

      <h3 className={`${ds.titleLg} ${s.sub}`}>Hardware: a build sheet</h3>
      <BuildSheet />
    </Section>
  );
}

const PRODUCT_ROWS = [
  { feature: "Class booking", verdict: "build" as const, reason: "31 of 40 asked first." },
  { feature: "Diet plans", verdict: "defer" as const, reason: "3 of 40 raised it." },
  { feature: "Supplements", verdict: "kill" as const, reason: "Crowded shelf." },
];

/* ---------- 08 Do and don't ---------- */

function Rules() {
  return (
    <Section id="rules" n={8} title="Do and don't" lead="The four mistakes that would break the system fastest.">
      <div className={s.rules}>
        <Rule
          title="Light is atmosphere"
          good={<Ground kind="dawn" className={s.ruleStage}><Button>Start building</Button></Ground>}
          bad={
            <div className={s.ruleStage} style={{ background: "var(--color-paper)" }}>
              <span className={ds.btn} style={{ background: "var(--color-light-apricot)", color: "var(--color-ink)" }}>
                Start building
              </span>
            </div>
          }
          goodNote="Apricot behind, indigo for the action."
          badNote="An apricot button."
        />
        <Rule
          title="Marks mean a decision"
          good={<div className={s.ruleStage}><span className={ds.titleMd}><mark className={ds.build}>Class booking</mark> stays.</span></div>}
          bad={<div className={s.ruleStage}><span className={ds.dSm}>Build <mark className={ds.build}>anything.</mark></span></div>}
          goodNote="Lime on a feature that was kept."
          badNote="Lime as headline decoration."
        />
        <Rule
          title="Ink on orange"
          good={<div className={s.ruleStage} style={{ background: "var(--color-band-orange)", color: "var(--color-on-band)" }}><span className={ds.dSm}>Hardware</span></div>}
          bad={<div className={s.ruleStage} style={{ background: "var(--color-band-orange)", color: "var(--color-surface)" }}><span className={ds.dSm}>Hardware</span></div>}
          goodNote="5.7 to 1."
          badNote="White on orange: 3.3 to 1."
        />
        <Rule
          title="Wide and light, not bold"
          good={<div className={s.ruleStage}><span className={ds.dSm}>An idea is all you need.</span></div>}
          bad={<div className={s.ruleStage}><span className={ds.dSm} style={{ fontStretch: "75%", fontWeight: 800, textTransform: "uppercase", letterSpacing: "0.04em", fontSize: 22 }}>An idea is all you need.</span></div>}
          goodNote="125% width, weight 400."
          badNote="Narrow, bold, capitals."
        />
      </div>
    </Section>
  );
}

function Rule({ title, good, bad, goodNote, badNote }: { title: string; good: ReactNode; bad: ReactNode; goodNote: string; badNote: string }) {
  return (
    <div className={s.rule}>
      <h3 className={ds.titleMd}>{title}</h3>
      <div className={s.rulePair}>
        <figure>
          {good}
          <figcaption className={ds.caption}>
            <b className={s.yes}>Do</b> {goodNote}
          </figcaption>
        </figure>
        <figure>
          {bad}
          <figcaption className={ds.caption}>
            <b className={s.no}>Don&apos;t</b> {badNote}
          </figcaption>
        </figure>
      </div>
    </div>
  );
}
