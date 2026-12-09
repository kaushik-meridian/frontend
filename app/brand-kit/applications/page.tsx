import type { Metadata } from "next";
import type { ReactNode } from "react";
import { LINES } from "../../_brand/content";
import { ds, Ground, Tag, Wordmark } from "../../_ds/components";
import { Do, Dont, Frame, Note, OnHold, Rules, Section, Shell, SpecTable, Sub } from "../_bk/bk";
import { contrast } from "../_bk/color";
import { hex } from "../colour/design-source";
import a from "./a.module.css";
import { InboxPreview, SampleEmail } from "./email";
import { Crossing, cx, Fit, Key } from "./parts";
import { CardBack, CardFront, Letterhead, ReportCover, ReportPage, Signature } from "./print";
import { ChapterShare, LinkInContext, ShowcaseShare, SiteShare } from "./sharing";
import { BuildSheet, SheetConstruction } from "./sheet";
import { ClosingSlide, ContentSlide, DataSlide, SectionSlide, TitleSlide } from "./slides";
import { Banner, PortraitPost, SquarePost, StoryPost } from "./social";
import m from "./page.module.css";
import { SiteHero, SiteSection } from "./website";

export const metadata: Metadata = {
  title: "Applications. Meridian brand guidelines",
};

/* The page's column is 1024px wide at 1440. Scales are chosen so frames fill it. */
const FULL = 1024;
const HALF = 502;

function Specs({ rows }: { rows: [string, ReactNode][] }) {
  return (
    <dl className={a.specList}>
      {rows.map(([k, v]) => (
        <div key={k}>
          <dt>{k}</dt>
          <dd>{v}</dd>
        </div>
      ))}
    </dl>
  );
}

/* ---------- Small pictures for the rules ---------- */

function Strip({ grounds }: { grounds: ("split" | "dawn" | "noon" | "haze" | "dusk" | "mist" | "indigo" | "sheet" | "paper")[] }) {
  return (
    <div className={m.strip}>
      {grounds.map((g, i) => {
        if (g === "split")
          return (
            <div key={i} className={m.stripSplit}>
              <Ground kind="dawn" />
              <Ground kind="noon" />
            </div>
          );
        if (g === "dawn" || g === "noon" || g === "haze" || g === "dusk") return <Ground key={i} kind={g} className={m.stripBand} />;
        return <div key={i} className={cx(m.stripBand, m[`g_${g}`])} />;
      })}
    </div>
  );
}

function MiniSlide({ children, kind = "dawn" }: { children: ReactNode; kind?: "dawn" | "haze" | "paper" }) {
  if (kind === "paper") return <div className={cx(m.miniSlide, m.g_paper)}>{children}</div>;
  return (
    <Ground kind={kind} className={m.miniSlide}>
      {children}
    </Ground>
  );
}

export default function Page() {
  return (
    <Shell slug="applications">
      {/* 11.1 Website */}
      <Section
        chapter="applications"
        id="website"
        lead="The website is where the system is most itself: the hero at the top, product pieces on soft grounds below, one indigo field at most. Drawn at 1440 by 900, the reference desktop. The hero is still open; it is drawn here on the v2 noon split."
      >
        <Sub title="The first view" onHold note="The v2 hero is the noon split. Before the line, the prompt; after it, a product the prompt could become. The headline crosses the line.">
          <Fit>
            <Frame w={1440} h={900} scale={FULL / 1440} label="Example. Website, first view at 1440">
              <SiteHero pins />
            </Frame>
          </Fit>
          <Key
            items={[
              ["Navigation", "92px tall. Wordmark and links in ink on the dawn side; links and a white Start button on the indigo side."],
              ["The noon line", "2px white with its glow, at exactly half the width. Once per page."],
              ["The headline crosses", "display-hero (144px at 1440). Before the line in ink, after it in white."],
              ["The prompt", "The way in. 66px white pill, “No account needed.” beneath. Always on the dawn side."],
              ["A product piece", "What the idea becomes, on the indigo side: a lifted white card, labelled Example."],
              ["a.m. and p.m.", "Before Meridian and after it. Optional; label size, ink then white."],
            ]}
          />
        </Sub>

        <Sub title="One section" note="Haze ground, a display-lg headline and its lead on one line of the grid, then one row of unequal cards: 7 and 5 columns, the large card spanning two rows.">
          <Fit>
            <Frame w={1440} h={1280} scale={FULL / 1440} label="Example. Website section: Know your idea, before you build">
              <SiteSection />
            </Frame>
          </Fit>
        </Sub>

        <Sub title="Specifications" note="What a page is built from; the full grid is in Layout.">
          <SpecTable
            head={["Part", "Rule", "Tokens"]}
            rows={[
              ["Grid", "12 columns, 20px gaps, 1312px content; a 56px page margin at least, 64px at 1440", <code key="g">spacing.gutter</code>],
              ["Sections", "140px top and bottom; one idea, one headline, at most one row of cards", <code key="s">spacing.section</code>],
              ["Headlines", "Hero in display-hero (8vw); sections in display-lg; card heads in display-sm", <code key="t">typography.display-*</code>],
              ["Cards", "White, 26px corners, card shadow, 34 by 36px inside, 20px apart", <code key="c">rounded.xl</code>],
              ["Grounds", "Dawn and noon, haze, mist, one indigo field, the build sheet, dusk; neighbours never match", "Colour chapter"],
              ["Examples", "Every invented screen, number or run carries an Example tag", <code key="e">tag-example</code>],
            ]}
          />
        </Sub>

        <Sub title="Do and don’t" note="The four mistakes a page makes first.">
          <Rules>
            <Do note="Alternate grounds down the page; neighbours never match.">
              <Strip grounds={["split", "haze", "mist", "indigo", "sheet", "dusk"]} />
            </Do>
            <Dont note="Two indigo fields, or the same ground twice in a row.">
              <Strip grounds={["split", "indigo", "indigo", "haze", "haze", "dusk"]} />
            </Dont>
            <Do note="Show the product on white cards, labelled as an example.">
              <div className={m.miniCard}>
                <span className={m.miniCardTop}>
                  <b>Verdicts</b>
                  <Tag>Example</Tag>
                </span>
                <mark className={ds.build}>Class booking</mark>
                <span className={ds.defer}>
                  <b>defer</b> Diet plans
                </span>
              </div>
            </Do>
            <Dont note="Sparkles, glowing gradients and bold claims for AI.">
              <span className={m.badHype}>Supercharge your startup with AI ✦</span>
            </Dont>
          </Rules>
        </Sub>
      </Section>

      {/* 11.2 Slides */}
      <Section
        chapter="applications"
        id="slides"
        lead="Decks are 1920 by 1080 with 80px margins. One display line per slide, product pieces exactly as on the site, and a ground for each kind of slide: dawn to open, noon for a new section, haze or paper to work, dusk to close."
      >
        <Sub title="The five slides" note="Title, section, content, data and closing. Every other slide in a deck is one of these.">
          <div className={a.stackFrames}>
            <Fit>
              <Frame w={1920} h={1080} scale={FULL / 1920} label="Example. Title slide, dawn">
                <TitleSlide />
              </Frame>
            </Fit>
            <Fit cols="1fr 1fr">
              <Frame w={1920} h={1080} scale={HALF / 1920} label="Section slide, noon">
                <SectionSlide />
              </Frame>
              <Frame w={1920} h={1080} scale={HALF / 1920} label="Example. Content slide, haze">
                <ContentSlide />
              </Frame>
            </Fit>
            <Fit cols="1fr 1fr">
              <Frame w={1920} h={1080} scale={HALF / 1920} label="Example. Data slide, paper">
                <DataSlide />
              </Frame>
              <Frame w={1920} h={1080} scale={HALF / 1920} label="Closing slide, dusk">
                <ClosingSlide />
              </Frame>
            </Fit>
          </div>
        </Sub>

        <Sub title="Specifications" note="Sizes are for a 1920 slide; they hold in any slide tool that can embed Archivo.">
          <SpecTable
            head={["Slide", "Ground", "Type", "Holds"]}
            rows={[
              ["Title", "Dawn, with grain", "display-hero, one line of display-sm under a hairline", "The talk’s one sentence, the date"],
              ["Section", "Noon, white type", "numeral for the number, display-xl for the line", "A number and a sentence"],
              ["Content", "Haze", "display-lg headline, display-sm text", "One idea and one product piece"],
              ["Data", "Paper", "numeral at 160%, labelled directly", "One number and one chart, labelled Example if invented"],
              ["Closing", "Dusk, with grain", "display-hero, the prompt bar at 145%", "The line, the prompt, the address"],
              ["Every slide", "80px margins", "Wordmark 28px top left, slide number top right", "No footer, no logo wall"],
            ]}
          />
        </Sub>

        <Sub title="Do and don’t" note="">
          <Rules>
            <Do note="One line, said large.">
              <MiniSlide>
                <span className={m.miniLine}>{LINES.anIdea}</span>
              </MiniSlide>
            </Do>
            <Dont note="A title and a column of bullets.">
              <MiniSlide kind="paper">
                <span className={m.miniBullets}>
                  <b>Our solution</b>
                  <i />
                  <i />
                  <i />
                  <i />
                </span>
              </MiniSlide>
            </Dont>
            <Do note="Product pieces as they are on the site.">
              <MiniSlide kind="haze">
                <span className={m.miniPiece}>
                  <mark className={ds.build}>Class booking</mark>
                  <span className={ds.kill}>
                    <b>kill</b> <s>Supplements</s>
                  </span>
                </span>
              </MiniSlide>
            </Do>
            <Dont note="Bold capitals, or a second typeface.">
              <MiniSlide kind="paper">
                <span className={m.miniCaps}>Our vision</span>
              </MiniSlide>
            </Dont>
          </Rules>
        </Sub>
      </Section>

      {/* 11.3 Social */}
      <Section
        chapter="applications"
        id="social"
        lead="Social is the website in miniature: the brand line (drawn on the v2 noon split, on hold), product pieces for what Meridian does, the build sheet for things that get made. Numbers are real or labelled as examples."
      >
        <Sub title="Profile banner" onHold note="1584 by 396. The profile photo covers the lower left, so the headline starts at the middle and the left third stays quiet.">
          <Fit>
            <Frame w={1584} h={396} scale={FULL / 1584} label="Profile banner, with the photo’s place drawn in">
              <Banner guides />
            </Frame>
          </Fit>
        </Sub>

        <Sub title="Posts and stories" note="Square for the brand line, portrait for a product moment, story for a showcase. The same three grounds, the same type.">
          <Fit cols="auto auto auto" align="end">
            <Frame
              w={1080}
              h={1080}
              scale={416 / 1080}
              label={
                <>
                  Square post <OnHold />
                </>
              }
            >
              <SquarePost />
            </Frame>
            <Frame w={1080} h={1350} scale={416 / 1350} label="Example. Portrait post">
              <PortraitPost />
            </Frame>
            <Frame w={1080} h={1920} scale={416 / 1920} label="Story">
              <StoryPost />
            </Frame>
          </Fit>
        </Sub>

        <Sub title="Specifications" note="">
          <SpecTable
            head={["Format", "Size", "Use", "Keep clear"]}
            rows={[
              ["Square post", "1080 × 1080", <>The brand line on the noon split <OnHold /></>, "64px on every side"],
              ["Portrait post", "1080 × 1350", "A product moment: verdicts, a date, the stages", "72px; the Example tag top right"],
              ["Story", "1080 × 1920", "A showcase as a build sheet; a launch", "The top and bottom 240px, where the app draws its own controls"],
              ["Profile banner", "1584 × 396", "The brand line, always", "The lower left third, under the profile photo"],
            ]}
          />
        </Sub>

        <Sub title="Do and don’t" note="">
          <Rules>
            <Do note="Label invented numbers where they stand.">
              <span className={m.miniNum}>
                <span className={ds.dMd}>96 days</span>
                <Tag>Example forecast</Tag>
              </span>
            </Do>
            <Dont note="Invented praise, customers or growth.">
              <span className={m.miniQuote}>“Meridian 10x’d our revenue in a week.”</span>
            </Dont>
            <Do note="Let the headline cross the noon line." onHold>
              <div className={m.miniSplit}>
                <Ground kind="dawn" />
                <Ground kind="noon" />
                <i className={m.miniLineV} />
                <Crossing before="Build" after="anything." className={m.miniCross} />
              </div>
            </Do>
            <Dont note="Light colours as type, or lime on a headline.">
              <span className={m.miniPaint}>
                Build <mark className={ds.build}>anything.</mark>
              </span>
            </Dont>
          </Rules>
        </Sub>
      </Section>

      {/* 11.4 Email */}
      <Section
        chapter="applications"
        id="email"
        lead="Email is the product writing to a founder. One column, 600px wide, live text over a flat indigo fallback, and the same verdicts the founder will see when they open the run."
      >
        <Fit cols={`${600 * 0.8}px 1fr`} gap={48}>
          <Frame w={600} h={1236} scale={0.8} label="Example. Your sample run is ready">
            <SampleEmail />
          </Frame>
          <div className={m.emailSide}>
            <div>
              <h3 className={a.miniTitle}>In the inbox</h3>
              <InboxPreview />
              <p className={cx(ds.caption, m.below)}>The subject says what happened; the preheader adds the most useful line of the email.</p>
            </div>
            <div>
              <h3 className={a.miniTitle}>Specifications</h3>
              <Specs
                rows={[
                  ["Width", "600px, one column, 40px sides; the hero inset 20px with 22px corners"],
                  ["Type", "Archivo from Google Fonts, falling back to the system sans at the same sizes. Headline display-md, wide where the client supports it"],
                  ["Body", "body-md in ink; secondary lines caption in ink 2"],
                  ["Hero", "The noon gradient as an image, over a flat indigo background colour, so white type holds when images are off"],
                  ["Button", "One primary, 48px indigo pill, built as a table cell so it survives every client"],
                  ["Subject", "Sentence case, under 50 characters, no emoji, no capitals for urgency"],
                  ["Footer", "Why they got it, settings and unsubscribe, in caption"],
                ]}
              />
            </div>
          </div>
        </Fit>
      </Section>

      {/* 11.5 Documents */}
      <Section
        chapter="applications"
        id="documents"
        lead="Reports, briefs and one-pagers: paper, display type for the title only, hairline tables, and indigo for numbers that matter. Haze dresses the cover; the inside pages stay plain."
      >
        <Fit cols="1fr 1fr">
          <Frame w={794} h={1123} scale={HALF / 794} label="Example. A4 report, cover">
            <ReportCover />
          </Frame>
          <Frame w={794} h={1123} scale={HALF / 794} label="Example. A4 report, inside page">
            <ReportPage />
          </Frame>
        </Fit>
        <div className={a.gapTop}>
          <SpecTable
            head={["Part", "Rule"]}
            rows={[
              ["Page", "A4 (210 × 297 mm), drawn at 96 dpi as 794 × 1123; 72px (19 mm) margins"],
              ["Cover", "Haze with grain; wordmark and document type at the top; the title in display-lg at the foot; a hairline table of who, for whom and when"],
              ["Inside", "A 136px margin column for the section number and notes; text in body-sm (11 pt) at 1.6; the running head and page number in caption"],
              ["Numbers", "One pulled figure per page in indigo; tables with an ink rule under the head and hairlines between rows"],
              ["Marks", "Verdicts keep their marks in tables: lime for build, lilac for defer, ink for kill"],
              ["Print", "Colours shift on paper; proof indigo and the gradients before a run. No Pantone match is set yet"],
            ]}
          />
        </div>
      </Section>

      {/* 11.6 Stationery */}
      <Section
        chapter="applications"
        id="stationery"
        lead="Few pieces, made well. The business card front is drawn on the v2 noon split, before on one side of the line and after on the other, with the person on the back. Names stay placeholders until they are real."
      >
        <Sub title="Business card" note="85 × 55 mm, drawn at 96 dpi and shown at 156%. Full bleed front; uncoated stock keeps the paper colour honest.">
          <Fit cols="1fr 1fr">
            <Frame
              w={321}
              h={208}
              scale={HALF / 321}
              label={
                <>
                  Front <OnHold />
                </>
              }
            >
              <CardFront />
            </Frame>
            <Frame w={321} h={208} scale={HALF / 321} label="Example. Back, with placeholders">
              <CardBack />
            </Frame>
          </Fit>
        </Sub>

        <Sub title="Letterhead and signature" note="A4 letterhead with a dawn wash that fades before the text begins; an email signature in the same order.">
          <Fit cols="1fr 1fr">
            <Frame w={794} h={1123} scale={HALF / 794} label="Example. A4 letterhead">
              <Letterhead />
            </Frame>
            <div className={m.statSide}>
              <Frame w={560} h={168} scale={HALF / 560} label="Example. Email signature">
                <Signature />
              </Frame>
              <Specs
                rows={[
                  ["Card front", <>The noon split, full bleed; the wordmark small on the dawn side <OnHold /></>],
                  ["Card back", "Paper; the mark, the name in 125% width, role, then contact under a hairline"],
                  ["Letterhead", "Wordmark top left, address top right in caption; letter text body-sm at 1.6, 520px wide"],
                  ["Footer", "Registered office and company number, in caption, above a hairline"],
                  ["Signature", "Mark, name, role and the address; no images of text, no quotes"],
                  ["Placeholders", "“Your Name” and “Your role” until a real person is set"],
                ]}
              />
            </div>
          </Fit>
        </Sub>
      </Section>

      {/* 11.7 Build sheets */}
      <Section
        chapter="applications"
        id="hardware"
        lead="When Meridian helps make something physical, the page turns into a drafting sheet: a strict hairline grid, one orange band, a text column and an ink drawing. This is the only place orange appears."
      >
        <Fit>
          <Frame w={1440} h={900} scale={FULL / 1440} label="Build sheet 001: Meridian and Armature Labs (coming partnership)">
            <BuildSheet />
          </Frame>
        </Fit>
        <div className={a.gapTop}>
          <Fit cols="1fr 1fr" gap={32}>
            <Frame w={1440} h={900} scale={HALF / 1440} label="Construction">
              <SheetConstruction />
            </Frame>
            <Specs
              rows={[
                ["Grid", "Every cell edge is a sheet-rule hairline; no radius anywhere"],
                ["Band", "120px of orange on the left, the word in display-md ink, set vertically, with the arrow"],
                ["Header", "Three cells: the partnership, the subject, the sheet number"],
                ["Text", "520px: a tag, a display-lg headline, a line of body, then the two-column spec table"],
                ["Drawing", "Ink on sheet, 1.3px outlines, callouts ending in a dot; see Illustration"],
                ["Partner", "Their name in plain Archivo and “partner’s logo here” until they supply it"],
              ]}
            />
          </Fit>
        </div>
        <Sub title="Do and don’t" note="">
          <Rules>
            <Do note={`Ink on orange: ${contrast(hex("ink"), hex("band-orange")).toFixed(1)} to 1.`}>
              <span className={m.miniBand}>Hardware</span>
            </Do>
            <Dont note={`White on orange: ${contrast(hex("surface"), hex("band-orange")).toFixed(1)} to 1, never.`}>
              <span className={cx(m.miniBand, m.miniBandBad)}>Hardware</span>
            </Dont>
            <Do note="One band per sheet, on the left.">
              <span className={m.miniSheet}>
                <i />
              </span>
            </Do>
            <Dont note="Orange on anything else: a button, a link, a chart.">
              <span className={m.miniOrangeButton}>Start building</span>
            </Dont>
          </Rules>
        </Sub>
      </Section>

      {/* 11.8 Sharing images */}
      <Section
        chapter="applications"
        id="sharing"
        lead="The picture a link carries when it is shared: 1200 by 630. Each one is a page’s opener in small, so a link looks like the place it leads to."
      >
        <Fit>
          <Frame
            w={1200}
            h={630}
            scale={FULL / 1200}
            label={
              <>
                The site: getmeridian.tech <OnHold />
              </>
            }
          >
            <SiteShare />
          </Frame>
        </Fit>
        <div className={a.gapTop}>
          <Fit cols="1fr 1fr">
            <Frame w={1200} h={630} scale={HALF / 1200} label="A showcase (real: SafeGuard Lanyard)">
              <ShowcaseShare />
            </Frame>
            <Frame w={1200} h={630} scale={HALF / 1200} label="A chapter of these guidelines">
              <ChapterShare />
            </Frame>
          </Fit>
        </div>
        <div className={a.gapTop}>
          <Fit cols="1fr 1fr" gap={32}>
            <div>
              <h3 className={a.miniTitle}>Where it shows</h3>
              <LinkInContext />
            </div>
            <div>
              <h3 className={a.miniTitle}>Specifications</h3>
              <Specs
                rows={[
                  ["Size", "1200 × 630, exported at 2× for sharp screens"],
                  ["Crop", "Some apps crop to a square from the centre: keep the line and the headline there"],
                  ["Type", "One display line, 76 to 112px, and at most one supporting line"],
                  ["Grounds", <>The site: the noon split <OnHold />. Showcases: their build sheet or a haze card. Chapters: their own ground</>],
                  ["Text", "The page title and description travel with the image; write both in sentence case"],
                ]}
              />
            </div>
          </Fit>
        </div>
        <Note title="Examples">
          Every artboard in this chapter is built from the same React components and tokens as the site. Sample runs, forecasts, names and
          letters are invented and labelled; the showcase and the lines are real. Armature Labs is a coming partnership, and its name stands in
          for its logo.
        </Note>
        <p className={cx(ds.caption, m.foot)}>
          <Wordmark size={14} /> Applications, version 1.0
        </p>
      </Section>
    </Shell>
  );
}
