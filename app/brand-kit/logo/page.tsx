import type { Metadata } from "next";
import type { CSSProperties, ReactNode } from "react";
import { hex } from "../colour/design-source";
import { ds, Ground, NoonLine } from "../../_ds/components";
import { Chip, Do, Dont, Grid, Note, OnHold, Rules, Section, Shell, SpecTable, Specimen, Sub } from "../_bk/bk";
import { contrast, grade } from "../_bk/color";
import { MarkConstruction } from "./Construction";
import { LockupMeasure } from "./LockupMeasure";
import { Lockup, LogoMark, SmallMark, Stacked, Word, type Tone } from "./mark";
import m from "./mark.module.css";
import { SizeTester } from "./SizeTester";
import c from "./logo.module.css";

export const metadata: Metadata = {
  title: "Logo. Meridian brand guidelines",
};

const cx = (...k: (string | false | undefined)[]) => k.filter(Boolean).join(" ");

export default function Page() {
  return (
    <Shell slug="logo">
      <div className={c.placeholder} role="note">
        <b>Placeholder logo</b>
        <span>
          Not for use. Every mark on this page is a stand-in until a commissioned designer draws the real logo. Keep the
          rules (clear space, minimum sizes, colour versions, misuse); replace the drawing.
        </span>
      </div>
      <TheMark />
      <Lockups />
      <Construction />
      <ClearSpace />
      <Colour />
      <Grounds />
      <Misuse />
      <Partners />
      <AppIcon />
    </Shell>
  );
}

/* ---------- 3.1 The mark ---------- */

function Anatomy({ part }: { part: "circle" | "line" | "overshoot" }) {
  const on = "var(--color-indigo)";
  const off = "var(--color-rule)";
  return (
    <svg viewBox="-6 -2 32 32" className={c.anatomy} aria-hidden>
      <path d="M10 4a10 10 0 1 0 0 20a10 10 0 1 0 0-20Z" fill={part === "circle" ? on : off} />
      <path d="M8 0H12V4.202A10 10 0 0 0 8 4.202Z M8 28H12V23.798A10 10 0 0 1 8 23.798Z" fill={part === "overshoot" ? on : off} />
      <path d="M9 1H11V27H9Z" fill={part === "line" ? on : "var(--color-surface)"} />
    </svg>
  );
}

function TheMark() {
  const sizes = [160, 96, 64, 48, 32, 24];
  return (
    <Section
      chapter="logo"
      id="mark"
      lead="A meridian is the line the sun crosses at noon. The mark is a circle cut by that line, with the line running on past both edges."
    >
      <Note title="Provisional">
        This mark is a placeholder until the logo is drawn by hand. Use it exactly as this chapter specifies, and do not redraw, refine or animate it on
        your own. When the final mark arrives, this chapter is replaced as a whole.
      </Note>

      <div className={c.hero}>
        <Ground kind="dawn" grain className={c.heroHalf} />
        <Ground kind="noon" grain className={cx(c.heroHalf, c.heroRight)} />
        <div className={c.heroMark} aria-hidden>
          <span className={c.clipAm}>
            <LogoMark d={300} />
          </span>
          <span className={c.clipPm}>
            <LogoMark d={300} tone="reverse" />
          </span>
        </div>
        <NoonLine />
        <p className={c.heroTitle}>
          <span>Primary, before the line</span>
          <span className={c.onIndigo}>Reverse, after it</span>
        </p>
        <p className={c.heroFoot}>
          <span>
            One mark, two versions, shown on the v2 noon split. The overshoot runs into the line itself. <OnHold />
          </span>
        </p>
      </div>

      <div className={c.anatomyRow}>
        {(
          [
            ["circle", "The circle", "Flat indigo, Ø D. Never a gradient, never a ring."],
            ["line", "The noon line", "White, 0.10 D wide, on the vertical axis: the meridian."],
            ["overshoot", "The overshoot", "The line runs 0.15 D past each pole, held by a 0.05 D keyline. It is what makes the mark a meridian and not a slot."],
          ] as const
        ).map(([k, t, d]) => (
          <figure key={k} className={c.anatomyItem}>
            <Anatomy part={k} />
            <figcaption>
              <h3 className={ds.titleMd}>{t}</h3>
              <p className={cx(ds.bodySm, c.muted)}>{d}</p>
            </figcaption>
          </figure>
        ))}
      </div>

      <Sub title="One shape at every size" note="The master artwork from 160 px down to 24 px, then the small master for 16 to 23 px, all drawn at true size.">
        <div className={c.ladder}>
          {sizes.map((d) => (
            <figure key={d}>
              <LogoMark d={d} />
              <figcaption>Ø {d}</figcaption>
            </figure>
          ))}
          <figure>
            <SmallMark d={20} />
            <figcaption>Ø 20 small</figcaption>
          </figure>
          <figure>
            <SmallMark d={16} />
            <figcaption>Ø 16 small</figcaption>
          </figure>
        </div>
      </Sub>
    </Section>
  );
}

/* ---------- 3.2 Lockups ---------- */

function Lockups() {
  return (
    <Section
      chapter="logo"
      id="lockups"
      lead="Four arrangements of one artwork. The horizontal lockup is the default; reach for the others only when the space asks for them."
    >
      <Specimen name="Horizontal lockup" note="The default. Navigation, documents, slides, email, partner pages." height={340}>
        <Lockup size={76} />
      </Specimen>

      <Grid cols={3} style={{ gridTemplateColumns: "1.15fr 0.85fr 1fr", marginTop: 20 }}>
        <Specimen name="Stacked" note="Square and centred spaces: covers, splash screens, merchandise." height={300}>
          <Stacked size={40} />
        </Specimen>
        <Specimen name="Mark only" note="Where the name is already there: app icon, avatar, slide corner." height={300}>
          <LogoMark d={104} />
        </Specimen>
        <Specimen name="Wordmark only" note="Below the lockup’s minimum, in running footers and in lists of names." height={300}>
          <Word size={46} />
        </Specimen>
      </Grid>

      <Sub title="Which lockup, where" note="Type size is the size the word is set at; the mark follows it. Sizes are for a 1440 px screen or the page size given.">
        <SpecTable
          head={["Surface", "Lockup", "Type size", "Version"]}
          rows={[
            ["Website navigation", "Horizontal", "21 px", "Primary on light grounds, reverse on indigo"],
            ["Product sidebar", "Horizontal", "18 px", "Primary"],
            ["Slides, 1920 × 1080", "Horizontal, top left", "28 px", "Primary on dawn and haze, reverse on indigo"],
            ["Document cover, A4", "Stacked, centred", "14 mm", "Primary"],
            ["Email header, 600 px", "Horizontal", "20 px", "Primary"],
            ["Social avatar", "Mark only, in the app icon tile", "Tile 400 px", "Reverse"],
            ["Browser tab", "Small master, in the tile", "16 px", "Reverse"],
            ["Build sheet header", "Horizontal, with the partner", "Spec row height", "Ink one-colour"],
          ]}
        />
      </Sub>
    </Section>
  );
}

/* ---------- 3.3 Construction ---------- */

function Construction() {
  const navD = 21 * 0.95;
  const at = (u: number) => `${((navD / 20) * u).toFixed(1)} px`;
  return (
    <Section
      chapter="logo"
      id="construction"
      lead="The mark is built on a 20-unit grid, so it can be redrawn exactly at any size. D, the circle’s diameter, is the unit for everything else in this chapter."
    >
      <Sub title="The mark" note="Drawn at 16 px to the unit. Grid lines every unit, heavier every five; dashed lines are the axes.">
        <Specimen pad={false}>
          <MarkConstruction />
        </Specimen>
        <div className={c.tableGap}>
          <SpecTable
            head={["Part", "Units", "Of D", "At the nav size (21 px type)"]}
            rows={[
              ["Circle diameter", "20", "1", at(20)],
              ["Noon line width", "2", "0.10", at(2)],
              ["Overshoot past each pole", "3", "0.15", at(3)],
              ["Keyline around the line, outside the circle", "1", "0.05", at(1)],
              ["Artwork, width × height", "20 × 28", "1 × 1.4", `${at(20)} × ${at(28)}`],
            ]}
          />
        </div>
        <p className={cx(ds.bodySm, c.aside)}>
          At the website’s navigation size a unit is 0.9975 px, almost exactly one pixel, so the line lands on two whole pixels. The mark is one path with an even-odd cut, which
          is why it works in a single colour: the line becomes an opening, and the ground shows through.
        </p>
      </Sub>

      <Sub title="The lockup" note="Set at 104 px type. Blue lines are the capitals and the baseline; grey lines are the circle. The word’s width is measured live in Archivo.">
        <Specimen pad={false}>
          <LockupMeasure />
        </Specimen>
        <div className={c.tableGap}>
          <SpecTable
            head={["Element", "Specification"]}
            rows={[
              ["Word", "“Meridian” in Archivo, width axis 125, weight 600, tracking −0.03 em, capital M then lower case"],
              ["Mark in the horizontal lockup", "Ø 0.95 × type size; its centre sits on the middle of the capitals"],
              ["Mark to word", "½ D, from the circle’s edge to the M"],
              ["Mark in the stacked lockup", "Ø 1.9 × type size, centred over the word, ½ D from circle to capitals"],
              ["Cap height", "0.686 em in Archivo (0.72 D): the circle overhangs it equally above and below"],
            ]}
          />
        </div>
      </Sub>
    </Section>
  );
}

/* ---------- 3.4 Clear space and minimum size ---------- */

function ClearSpace() {
  return (
    <Section
      chapter="logo"
      id="clear-space"
      lead="Give the logo room equal to D on every side, measured from the tips of the line, and never set it smaller than it can be read."
    >
      <Grid cols={2} style={{ gridTemplateColumns: "1.5fr 1fr" }}>
        <Specimen name="Clear space: D on every side" note="Nothing enters the hatched area: no type, edge or image detail." height={380}>
          <div className={c.clear}>
            <span className={c.clearZone} aria-hidden>
              <i className={c.unitT} />
              <i className={c.unitB} />
              <i className={c.unitL} />
              <i className={c.unitR} />
            </span>
            <Lockup />
          </div>
        </Specimen>
        <Specimen name="Mark only" note="The same D around the mark alone." height={380}>
          <div className={cx(c.clear, c.clearMark)}>
            <span className={c.clearZone} aria-hidden>
              <i className={c.unitT} />
              <i className={c.unitB} />
              <i className={c.unitL} />
              <i className={c.unitR} />
            </span>
            <LogoMark d="0.95em" inline />
          </div>
        </Specimen>
      </Grid>

      <Sub title="Minimum size" note="Drag to try a size. Both pieces are drawn at true size on this screen.">
        <SizeTester />
        <div className={c.tableGap}>
          <SpecTable
            head={["Medium", "Lockup", "Mark only", "Below that"]}
            rows={[
              ["Screen", "Type 16 px, about 100 px wide", "Ø 16 px (small master from 16 to 23 px)", "The word alone, at least 12 px"],
              ["Print", "25 mm wide", "Ø 5 mm", "The word alone, cap height at least 1.5 mm"],
              ["Engraving, embroidery", "40 mm wide, one colour", "Ø 10 mm, one colour", "Not used"],
            ]}
          />
        </div>
      </Sub>
    </Section>
  );
}

/* ---------- 3.5 Colour versions ---------- */

const VERSIONS: { tone: Tone; name: string; use: string; stage: string; parts: [string, string, string][]; check: [string, string, string] | null }[] = [
  {
    tone: "primary",
    name: "Primary",
    use: "On paper, white, mist and the light grounds. The version to reach for first.",
    stage: c.vPaper,
    parts: [
      ["Circle", "indigo", hex("indigo")],
      ["Line", "line", hex("line")],
      ["Word", "ink", hex("ink")],
    ],
    check: ["Circle on paper", hex("indigo"), hex("paper")],
  },
  {
    tone: "reverse",
    name: "Reverse",
    use: "On indigo and on the noon ground. The circle turns white and the line turns indigo.",
    stage: c.vIndigo,
    parts: [
      ["Circle", "surface", hex("surface")],
      ["Line", "indigo", hex("indigo")],
      ["Word", "on-indigo", hex("on-indigo")],
    ],
    check: ["White on indigo", hex("on-indigo"), hex("indigo")],
  },
  {
    tone: "ink",
    name: "Ink, one colour",
    use: "One-colour print, forms, stamps and engraving. The line is an opening; the ground shows through.",
    stage: c.vWhite,
    parts: [
      ["Circle", "ink", hex("ink")],
      ["Line", "cut", "the ground"],
      ["Word", "ink", hex("ink")],
    ],
    check: ["Ink on white", hex("ink"), hex("surface")],
  },
  {
    tone: "white",
    name: "White, one colour",
    use: "Over photographs and dark materials, where indigo would be lost. Line cut through.",
    stage: c.vPhoto,
    parts: [
      ["Circle", "on-indigo", hex("on-indigo")],
      ["Line", "cut", "the ground"],
      ["Word", "on-indigo", hex("on-indigo")],
    ],
    check: null,
  },
];

function Colour() {
  return (
    <Section
      chapter="logo"
      id="colour"
      lead="Two colours at most, and only these four combinations. Every version is the same artwork; only the fills change."
    >
      <div className={c.versions}>
        {VERSIONS.map((v) => {
          const ratio = v.check ? contrast(v.check[1], v.check[2]) : null;
          return (
            <figure key={v.tone} className={c.version}>
              <div className={cx(c.vStage, v.stage)}>
                <Lockup size={44} tone={v.tone} />
                {v.tone === "white" && <span className={c.vTag}>Image stand-in</span>}
              </div>
              <figcaption className={c.vCap}>
                <div className={c.vHead}>
                  <h3 className={ds.titleMd}>{v.name}</h3>
                  <span className={c.vRatio}>
                    {v.check && ratio !== null ? (
                      <>
                        {v.check[0]} {ratio.toFixed(1)} to 1 <b>{grade(ratio) === "fail" ? "fail" : grade(ratio)}</b>
                      </>
                    ) : (
                      "Check the picture: 3 to 1 under the mark"
                    )}
                  </span>
                </div>
                <p className={cx(ds.bodySm, c.muted)}>{v.use}</p>
                <div className={c.vParts}>
                  {v.parts.map(([p, token, value]) => (
                    <div key={p} className={c.vPart}>
                      <span className={c.vPartName}>{p}</span>
                      {token === "cut" ? (
                        <span className={c.vCut}>
                          <i />
                          <span>
                            <code>cut</code>
                            <span>{value}</span>
                          </span>
                        </span>
                      ) : (
                        <Chip token={token} value={value} size={22} />
                      )}
                    </div>
                  ))}
                </div>
              </figcaption>
            </figure>
          );
        })}
      </div>
      <p className={cx(ds.bodySm, c.aside)}>
        The mark is a graphic, so it needs 3 to 1 against its ground; the word is type, and needs 4.5 to 1. Contrast above is computed from the token values.
        There is no indigo-on-indigo, ink-on-indigo or light-colour version.
      </p>
    </Section>
  );
}

/* ---------- 3.6 On grounds and images ---------- */

function Grounds() {
  return (
    <Section
      chapter="logo"
      id="grounds"
      lead="Primary on every light ground, reverse on indigo, ink on the build sheet. Over a picture, find its calmest part before placing anything."
    >
      <Grid cols={3}>
        <Specimen ground="dawn" name="Dawn" note="Primary" height={230}>
          <Lockup size={30} />
        </Specimen>
        <Specimen ground="noon" name="Noon" note="Reverse" height={230}>
          <Lockup size={30} tone="reverse" />
        </Specimen>
        <Specimen ground="haze" name="Haze" note="Primary" height={230}>
          <Lockup size={30} />
        </Specimen>
        <Specimen ground="dusk" name="Dusk" note="Primary" height={230}>
          <Lockup size={30} />
        </Specimen>
        <Specimen ground="mist" name="Mist" note="Primary" height={230}>
          <Lockup size={30} />
        </Specimen>
        <Specimen ground="sheet" name="Build sheet" note="Ink, one colour" height={230}>
          <div className={c.sheetLines} aria-hidden />
          <Lockup size={30} tone="ink" />
        </Specimen>
      </Grid>

      <Sub title="Over images" note="The picture here is a stand-in made from gradients; use a real photograph. Place the logo in the calm corner, in white, with clear space intact.">
        <figure className={c.photoBig}>
          <div className={c.photo}>
            <span className={c.photoLogo}>
              <Lockup size={34} tone="white" />
            </span>
            <span className={c.photoTag}>Image stand-in</span>
          </div>
        </figure>
        <div className={c.tableGap}>
          <Rules cols={4}>
            <Do note="White, one colour, over the calm dark corner.">
              <div className={cx(c.photo, c.photoSmall)}>
                <span className={c.photoLogoSmall}>
                  <Lockup size={17} tone="white" />
                </span>
              </div>
            </Do>
            <Dont note="Over the busiest part of the picture.">
              <div className={cx(c.photo, c.photoSmall)}>
                <span className={c.photoBusy}>
                  <Lockup size={17} tone="white" />
                </span>
              </div>
            </Dont>
            <Dont note="Primary over a mid-tone, where indigo sinks.">
              <div className={cx(c.photo, c.photoSmall)}>
                <span className={c.photoLogoSmall}>
                  <Lockup size={17} />
                </span>
              </div>
            </Dont>
            <Dont note="A box or plate behind the logo to rescue it.">
              <div className={cx(c.photo, c.photoSmall)}>
                <span className={cx(c.photoBusy, c.plate)}>
                  <Lockup size={17} />
                </span>
              </div>
            </Dont>
          </Rules>
        </div>
      </Sub>
    </Section>
  );
}

/* ---------- 3.7 Misuse ---------- */

function Sparkle() {
  return (
    <svg viewBox="0 0 10 10" className={c.sparkle} aria-hidden>
      <path d="M5 0C5.4 3.6 6.4 4.6 10 5C6.4 5.4 5.4 6.4 5 10C4.6 6.4 3.6 5.4 0 5C3.6 4.6 4.6 3.6 5 0Z" />
    </svg>
  );
}

function L(p: { style?: CSSProperties; className?: string; tone?: Tone }) {
  return <Lockup size={24} {...p} />;
}

function Misuse() {
  const items: [ReactNode, string, "white" | "paper" | "indigo" | undefined][] = [
    [<L key="a" style={{ transform: "scaleX(1.45)" }} />, "Stretched or squashed. Scale it as one piece.", undefined],
    [
      <span key="b" className={m.lockup} style={{ fontSize: 24 }}>
        <LogoMark d="0.95em" inline fill="var(--color-light-peach)" />
        <span className={m.word}>Meridian</span>
      </span>,
      "Recoloured with a light colour. Light lives in gradients only.",
      undefined,
    ],
    [<L key="c" style={{ transform: "rotate(-14deg)" }} />, "Rotated or set on a slant.", undefined],
    [<L key="d" className={c.outlined} />, "Outlined. The mark is always solid.", undefined],
    [<L key="e" className={c.shadowed} />, "Shadowed, glowing or embossed.", undefined],
    [<L key="f" />, "Primary on indigo. Use the reverse version.", "indigo"],
    [<L key="g" className={c.rearranged} />, "Rearranged: the mark after the word.", undefined],
    [
      <span key="h" className={m.lockup} style={{ fontSize: 24 }}>
        <LogoMark d="0.95em" inline />
        <span className={cx(m.word, c.otherFont)}>Meridian</span>
      </span>,
      "The word in any other typeface.",
      undefined,
    ],
    [
      <span key="i" className={m.lockup} style={{ fontSize: 24 }}>
        <LogoMark d="2.1em" inline />
        <span className={m.word}>Meridian</span>
      </span>,
      "The mark resized against the word.",
      undefined,
    ],
    [
      <span key="j" className={m.lockup} style={{ fontSize: 24 }}>
        <svg width="0" height="0" aria-hidden className={c.defs}>
          <defs>
            <linearGradient id="misuse-grad" x1="0" y1="0" x2="1" y2="1">
              <stop offset="0" stopColor="var(--color-indigo)" />
              <stop offset="1" stopColor="var(--color-light-sky)" />
            </linearGradient>
          </defs>
        </svg>
        <LogoMark d="0.95em" inline fill="url(#misuse-grad)" />
        <span className={m.word}>Meridian</span>
      </span>,
      "A gradient inside the mark. Indigo is always flat.",
      undefined,
    ],
    [
      <span key="k" className={c.withSparkle}>
        <Sparkle />
        <L />
      </span>,
      "Sparkles, stars or orbits added. Meridian does not use them.",
      undefined,
    ],
    [<L key="l" className={c.capsBold} />, "The word in capitals, bold or narrow.", undefined],
  ];
  return (
    <Section chapter="logo" id="misuse" lead="The logo is only ever the artwork in this chapter, in one of its four colour versions. Here are twelve ways it goes wrong.">
      <Rules cols={4}>
        {items.map(([node, note, ground], i) => (
          <Dont key={i} note={note} ground={ground}>
            {node}
          </Dont>
        ))}
      </Rules>
    </Section>
  );
}

/* ---------- 3.8 Partnership lockups ---------- */

function Times({ className }: { className?: string }) {
  return (
    <svg viewBox="0 0 10 10" className={cx(c.times, className)} aria-hidden>
      <path d="M1 1L9 9M9 1L1 9" />
    </svg>
  );
}

function PartnerLockup({ size = 40, tone = "primary", measured = false }: { size?: number; tone?: Tone; measured?: boolean }) {
  return (
    <span className={cx(c.partner, measured && c.partnerMeasured)} style={{ fontSize: size }}>
      <Lockup tone={tone} />
      <span className={c.pGap}>{measured && <b>D</b>}</span>
      <Times />
      <span className={c.pGap}>{measured && <b>D</b>}</span>
      <span className={c.pSlot}>
        <span className={c.pName}>Armature Labs</span>
        {measured && <span className={c.pSlotNote}>Partner’s logo here, no taller than D</span>}
      </span>
    </span>
  );
}

function Partners() {
  return (
    <Section
      chapter="logo"
      id="partners"
      lead="When Meridian works with a partner, the two names sit side by side as equals, joined by a multiplication sign. Meridian comes first on Meridian’s own materials."
    >
      <Specimen name="Meridian × partner" note="Measured. The partner’s name is set in plain Archivo only to hold the place; their own logo goes here." height={360}>
        <PartnerLockup size={46} measured />
      </Specimen>

      <div className={c.tableGap}>
        <SpecTable
          head={["Rule", "Specification"]}
          rows={[
            ["Order", "Meridian, then the partner. On the partner’s materials, follow their order."],
            ["Joiner", "A multiplication sign, ½ D square, 0.05 D stroke, in ink (white on indigo). Never “&”, “+”, “with” or a slash."],
            ["Spacing", "D from the end of the word to the sign, and D from the sign to the partner."],
            ["Partner’s size", "Their logo is no taller than D and looks no heavier than the word. Match optical size, not width."],
            ["Alignment", "Both logos centre on the same horizontal line: the middle of Meridian’s capitals."],
            ["Partner’s artwork", "Always their own supplied file, in their colours or one colour. Never redrawn, imitated or set in Archivo for real use."],
            ["Wording", "Before it launches: “Coming with Armature Labs”. Say no more than the partner has agreed to say."],
          ]}
        />
      </div>

      <Sub title="In use" note="The build sheet header: the one place the partnership appears today. Ink, one colour, in the sheet’s ruled grid.">
        <div className={c.sheetHead}>
          <span className={c.sheetCell}>
            <PartnerLockup size={17} tone="ink" />
          </span>
          <span className={cx(ds.spec, c.sheetCell)}>Hardware, from idea to unit</span>
          <span className={cx(ds.spec, c.sheetCell)}>Build sheet 001</span>
          <span className={cx(c.sheetCell, c.sheetTag)}>
            <span className={c.exampleTag}>Example</span>
            <span className={ds.spec}>Coming with Armature Labs</span>
          </span>
        </div>
      </Sub>

      <div className={c.tableGap}>
        <Rules cols={4}>
          <Do note="Equal partners, D apart, one centre line.">
            <PartnerLockup size={13} />
          </Do>
          <Dont note="The partner set larger, or Meridian shrunk to fit.">
            <span className={c.partner} style={{ fontSize: 13 }}>
              <Lockup />
              <span className={c.pGap} />
              <Times />
              <span className={c.pGap} />
              <span className={c.pName} style={{ fontSize: "2em" }}>
                Armature Labs
              </span>
            </span>
          </Dont>
          <Dont note="An ampersand, a plus or the word “with” as the joiner.">
            <span className={c.partner} style={{ fontSize: 15 }}>
              <Lockup />
              <span className={c.pAmp}>&amp;</span>
              <span className={c.pName}>Armature Labs</span>
            </span>
          </Dont>
          <Dont note="One logo merged into the other, or Meridian recoloured to match.">
            <span className={m.lockup} style={{ fontSize: 22 }}>
              <LogoMark d="0.95em" inline fill="var(--color-band-orange)" />
              <span className={m.word}>Meridian Labs</span>
            </span>
          </Dont>
        </Rules>
      </div>
    </Section>
  );
}

/* ---------- 3.9 App icon and favicon ---------- */

function Icon({ size, scale = 1 }: { size: number; scale?: number }) {
  const px = size * scale;
  const small = size <= 32;
  return (
    <span className={c.icon} style={{ width: px, height: px, borderRadius: px * 0.2237 }}>
      {small ? <SmallMark d={px * 0.625} tone="reverse" /> : <LogoMark d={(px * 20) / 48} tone="reverse" />}
    </span>
  );
}

function IconConstruction() {
  const grid: ReactNode[] = [];
  for (let u = 1; u < 48; u++) {
    grid.push(<line key={`v${u}`} x1={u} y1={0} x2={u} y2={48} className={u % 2 ? c.igMinor : c.igMajor} />);
    grid.push(<line key={`h${u}`} x1={0} y1={u} x2={48} y2={u} className={u % 2 ? c.igMinor : c.igMajor} />);
  }
  const safe = (48 * 66) / 108 / 2;
  return (
    <svg viewBox="-1 -1 50 50" className={c.iconBuild} role="img" aria-label="App icon construction on a 48-unit tile">
      <defs>
        <clipPath id="icon-tile">
          <rect x="0" y="0" width="48" height="48" rx={48 * 0.2237} />
        </clipPath>
      </defs>
      <rect x="0" y="0" width="48" height="48" rx={48 * 0.2237} className={c.igTile} />
      <g clipPath="url(#icon-tile)">{grid}</g>
      <circle cx="24" cy="24" r={safe} className={c.igSafe} />
      <line x1="24" y1="-1" x2="24" y2="49" className={c.igAxis} />
      <line x1="-1" y1="24" x2="49" y2="24" className={c.igAxis} />
      <g transform="translate(14 10)">
        <path d="M8 0H12V4.202A10 10 0 0 1 12 23.798V28H8V23.798A10 10 0 0 1 8 4.202Z M9 1H11V27H9Z" fillRule="evenodd" className={c.igMark} />
        <path d="M9 1H11V27H9Z" className={c.igLine} />
      </g>
      <rect x="0" y="0" width="48" height="48" rx={48 * 0.2237} className={c.igEdge} />
    </svg>
  );
}

function AppIcon() {
  const trueSizes = [180, 128, 64, 48, 32, 16];
  return (
    <Section
      chapter="logo"
      id="app-icon"
      lead="The mark, reversed out of a flat indigo tile. One master at 1024 px for 48 px and up; a small master for 32 px and below."
    >
      <Grid cols={2} style={{ gridTemplateColumns: "1fr 1fr" }}>
        <Specimen name="Construction" note="48-unit tile. Dashed circle: the 66/108 safe zone platforms keep when they mask an icon." height={520}>
          <IconConstruction />
        </Specimen>
        <Specimen name="Master, 1024 × 1024" note="Shown at 40%. Flat indigo; no gradient, grain or shine inside the tile." ground="paper" height={520}>
          <Icon size={1024} scale={0.4} />
        </Specimen>
      </Grid>

      <div className={c.tableGap}>
        <SpecTable
          head={["Part", "Specification"]}
          rows={[
            ["Tile", "48 units square, flat indigo. Corners about 22.4% of the side where we draw them; platforms apply their own mask to square artwork"],
            ["Mark", "Reverse, Ø 20 units, centred: 10 units above and below the artwork, 14 at each side"],
            ["Small master", "32 px and below: no overshoot, Ø 0.625 of the tile, line 0.2 D, snapped to whole pixels at 16 and 32"],
            ["Safe zone", "Everything sits inside a circle 66/108 of the tile, so circular and squircle masks never cut the mark"],
          ]}
        />
      </div>

      <Sub title="At true size" note="Every size drawn at its real pixel size. 48 px and up use the master; 32 and 16 use the small master.">
        <div className={c.iconRow}>
          {trueSizes.map((s) => (
            <figure key={s}>
              <Icon size={s} />
              <figcaption>{s}</figcaption>
            </figure>
          ))}
        </div>
      </Sub>

      <Sub title="Favicon, in place" note="The browser tab is the smallest place the brand lives. The tile keeps it recognisable at 16 px on any tab colour.">
        <div className={c.browser}>
        <div className={c.tabs}>
          <div className={cx(c.tab, c.tabOn)}>
            <Icon size={16} />
            <span>Logo. Meridian brand guidelines</span>
            <i aria-hidden>×</i>
          </div>
          <div className={c.tab}>
            <Icon size={16} />
            <span>Meridian</span>
            <i aria-hidden>×</i>
          </div>
          <div className={cx(c.tab, c.tabOther)}>
            <span className={c.tabBlank} />
            <span>New tab</span>
            <i aria-hidden>×</i>
          </div>
        </div>
        <div className={c.bar}>
          <span className={c.url}>getmeridian.tech</span>
        </div>
        </div>
        <div className={c.tableGap}>
          <SpecTable
            head={["File", "Size", "Notes"]}
            rows={[
              [<code key="a">app/favicon.ico</code>, "16, 32 and 48 px in one file", "Small master at 16 and 32, master at 48"],
              [<code key="b">app/icon.svg</code>, "Scalable", "The tile and master mark as vectors; modern browsers prefer it"],
              [<code key="c">app/apple-icon.png</code>, "180 × 180", "Square, no transparency, no rounded corners: iOS applies the mask"],
              ["Web app manifest", "192 and 512 px, plus a 512 px maskable", "Maskable: the mark inside the central 80%"],
              ["Android adaptive icon", "108 dp layers", "Indigo background layer; the mark as the foreground, inside the 66 dp safe zone"],
            ]}
          />
        </div>
      </Sub>
    </Section>
  );
}
