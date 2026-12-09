import type { CSSProperties, ReactNode } from "react";
import ds from "../../_ds/ds.module.css";
import { MeridianIcon } from "../../_ds/icon-lib";
import { cx } from "../_lib/dom";
import { MotionRoot } from "../_lib/MotionRoot";
import { Footer } from "../_sections/Footer";
import { Header } from "../_sections/Header";
import l from "../landing.module.css";
import { AppLink } from "./AppLink";
import d from "./doc.module.css";
import { Toc } from "./Toc";
import type { DocCta as DocCtaContent, LegalSection } from "./types";

/*
 * The shared layout of the landing's document pages (about, FAQ, contact, legal, blog): the
 * landing's own header and footer around one main column, in the kit's type. Server components;
 * only the header, the footer, the contents list and app links run in the browser.
 */

export function DocShell({ children }: { children: ReactNode }) {
  return (
    <div className={l.landing} data-landing>
      <a className={l.skip} href="#main">
        Skip to content
      </a>
      <MotionRoot>
        <Header />
        <main id="main" className={d.main}>
          {children}
        </main>
        <Footer />
      </MotionRoot>
    </div>
  );
}

const delay = (i: number) => ({ "--i": i }) as CSSProperties;

/** The page's opening on the haze light: a kicker, the title (as the author broke it), then a lead or a date. */
export function Cover({ kicker, title, lead, date }: { kicker: string; title: string | string[]; lead?: string; date?: string }) {
  const lines = Array.isArray(title) ? title : [title];
  return (
    <header className={d.cover}>
      <div className={cx(l.wrap, d.coverInner)}>
        <p className={cx(l.kicker, d.fade)} style={delay(0)}>
          {kicker}
        </p>
        <h1 className={cx(l.lg, d.title)}>
          {lines.map((line, i) => (
            <span key={line} className={l.mask}>
              <span className={cx(l.maskIn, d.line)} style={delay(i)}>
                {line}
              </span>
            </span>
          ))}
        </h1>
        {lead && <p className={cx(d.lead, d.fade)} style={delay(lines.length)} dangerouslySetInnerHTML={{ __html: lead }} />}
        {date && (
          <p className={cx(d.date, d.fade)} style={delay(lines.length)}>
            {date}
          </p>
        )}
      </div>
    </header>
  );
}

/** The old pages' own inline markup: paragraphs, lists, links, strong, code (static, trusted). */
export function Prose({ html, className }: { html: string; className?: string }) {
  return <div className={cx(d.prose, className)} dangerouslySetInnerHTML={{ __html: html }} />;
}

/** A legal document: its numbered sections, with a contents list that follows the reader. */
export function LegalBody({ sections }: { sections: LegalSection[] }) {
  return (
    <div className={cx(l.wrap, d.legal)}>
      <Toc items={sections.map((s) => ({ id: s.id, num: s.num, label: s.heading }))} />
      <div className={d.sections}>
        {sections.map((s) => (
          <section key={s.id} id={s.id} className={d.section} aria-labelledby={`${s.id}-title`}>
            <h2 id={`${s.id}-title`} className={d.h2}>
              <span className={d.num}>{s.num}.</span>
              {s.heading}
            </h2>
            <Prose html={s.html} />
          </section>
        ))}
      </div>
    </div>
  );
}

/** The page's closing call, on the dusk ground like the landing's own close. */
export function DocCta({ cta, id = "page-cta" }: { cta: DocCtaContent; id?: string }) {
  const toApp = cta.href.startsWith("http");
  const label = (
    <>
      {cta.label}
      <MeridianIcon name="arrow-right" size={20} />
    </>
  );
  return (
    <section className={cx(d.cta, ds.dusk)} aria-labelledby={id}>
      <div className={cx(ds.grain, d.ctaGrain)} aria-hidden />
      <div className={cx(l.wrap, d.ctaInner)}>
        <h2 id={id} className={cx(l.lg, d.ctaTitle)}>
          {cta.heading}
        </h2>
        <p className={cx(l.lead, d.ctaText)}>{cta.text}</p>
        {toApp ? (
          <AppLink href={cta.href} className={cx(ds.btn, ds.primary, ds.size56, d.ctaAction)}>
            {label}
          </AppLink>
        ) : (
          <a href={cta.href} className={cx(ds.btn, ds.primary, ds.size56, d.ctaAction)}>
            {label}
          </a>
        )}
      </div>
    </section>
  );
}

/** "9 July 2026": the kit's date style (DESIGN.md, Writing mechanics), in UTC so it never shifts. */
export function formatDate(iso: string) {
  try {
    return new Intl.DateTimeFormat("en-GB", { day: "numeric", month: "long", year: "numeric", timeZone: "UTC" }).format(new Date(iso));
  } catch {
    return "";
  }
}
