import type { Metadata } from "next";
import Link from "next/link";
import { ds, Ground } from "../_ds/components";
import { bk, Grid, Note, Section, Shell, SpecTable } from "./_bk/bk";
import { CHAPTERS, href } from "./_bk/chapters";
import o from "./overview.module.css";

export const metadata: Metadata = {
  title: "Brand guidelines. Meridian",
};

const PRINCIPLES: [string, string][] = [
  ["One light", "Every brand moment is a room of coloured light with one opening, and the opening is where something happens: you type, Astra speaks, a date appears. Concept still open: the hero story is chosen by the founders."],
  ["Warm light, deep indigo", "Warm Haze paper and Oculus indigo ink everywhere. Light colours only as light. Rim Light pink once per view, at about 2%. Marks only on decisions; orange only for hardware."],
  ["Wide and quiet type", "One family, Archivo. Headlines at 125% width and weight 400. Size does the work, never bold."],
  ["Show the product", "Real verdicts, dates and stages on white cards beat any illustration. Every example is labelled as one."],
  ["Light, never dark", "Generous and bright. Nothing dark, metallic or solemn, no small capital labels, nothing borrowed from competitors."],
];

function Cover() {
  return (
    <header className={o.cover}>
      <Ground kind="dawn" grain className={o.field} style={{ position: "absolute", inset: 0 }} />
      <div className={o.top}>
        <span className={o.word}>Meridian</span>
        <span className={o.meta}>Brand guidelines · Version 3, draft · December 2026</span>
      </div>
      <h1 className={`${ds.dXl} ${o.title}`}>
        Brand
        <br />
        system.
      </h1>
      <div className={o.foot}>
        <p className={ds.bodyLg}>
          How Meridian looks, sounds and moves on every surface it makes: the website, the product, decks, documents, social and
          the build sheets of the things it helps make.
        </p>
        <Link href="/brand-kit/studies" className={o.studies}>
          Hero studies and the two kept sections →
        </Link>
      </div>
    </header>
  );
}

export default function Page() {
  const chapters = CHAPTERS.slice(1);
  return (
    <Shell slug="" cover={<Cover />}>
      <Section chapter="" id="contents" lead="Twelve chapters, from what Meridian believes to the tokens engineers use. Read them in order once; after that, jump to what you need.">
        <div className={o.toc}>
          {chapters.map((c) => (
            <Link key={c.slug} href={href(c.slug)} className={o.card}>
              {c.ground === "paper" || c.ground === "sheet" ? (
                <div className={`${o.cardTop} ${c.ground === "sheet" ? o.sheet : o.paper}`}>
                  <span className={ds.dLg}>{String(c.n).padStart(2, "0")}</span>
                </div>
              ) : (
                <Ground kind={c.ground} className={`${o.cardTop} ${c.ground === "noon" ? o.onIndigo : ""}`}>
                  <span className={ds.dLg}>{String(c.n).padStart(2, "0")}</span>
                </Ground>
              )}
              <div className={o.cardBody}>
                <span className={ds.titleLg}>{c.title}</span>
                <span className={`${ds.bodySm} ${o.muted}`}>{c.lead}</span>
                <span className={`${ds.caption} ${o.count}`}>{c.sections.length} sections</span>
              </div>
            </Link>
          ))}
        </div>
      </Section>

      <Section chapter="" id="principles" lead="Five ideas hold the system together. When a choice is unclear, they decide it.">
        <ol className={o.principles}>
          {PRINCIPLES.map(([t, d], i) => (
            <li key={t}>
              <span className={o.pNum}>{i + 1}</span>
              <h3 className={ds.dSm}>{t}</h3>
              <p className={`${ds.bodyMd} ${o.muted}`}>{d}</p>
            </li>
          ))}
        </ol>
      </Section>

      <Section chapter="" id="how-to-use" lead="One source of truth, three layers, and the same rules for people and for agents.">
        <Grid cols={3}>
          {[
            ["1", "DESIGN.md", "The written system at the workspace root: every value, rule and component. Change values here first."],
            ["2", "Tokens", "Exported from DESIGN.md: design-tokens.css for the frontend (Tailwind v4 and CSS variables), meridian.tokens.json for design tools."],
            ["3", "Components", "React components in app/_ds, built only from tokens. The website, the product and slides use the same pieces."],
          ].map(([n, t, d]) => (
            <div key={n} className={o.layer}>
              <span className={o.layerNum}>{n}</span>
              <span className={ds.titleLg}>{t}</span>
              <span className={`${ds.bodySm} ${o.muted}`}>{d}</span>
            </div>
          ))}
        </Grid>
        <div style={{ marginTop: 48 }}>
          <SpecTable
            head={["Who", "Start with", "Then"]}
            rows={[
              ["Designers", "Foundation, Colour, Typography, Layout", "Components and Applications"],
              ["Engineers", "Tokens and Components", "Layout, Motion"],
              ["Marketing and content", "Voice and Applications", "Logo, Colour"],
              ["Partners and press", "Logo (partnership lockups) and Voice", "Applications"],
              ["AI agents", "DESIGN.md, then Tokens", "Every chapter's do and don't"],
            ]}
          />
        </div>
        <Note title="Status">
          Version 3, draft. The palette is new (One Light, from the colour research); the logo is a placeholder until a commissioned designer draws it; phone layouts and dark product surfaces are not yet designed. What is
          shown as an example is labelled as one.
        </Note>
      </Section>
      <p className={`${ds.caption} ${bk.cap}`} style={{ marginTop: 64 }}>
        Meridian brand guidelines. Source: DESIGN.md at the workspace root.
      </p>
    </Shell>
  );
}
