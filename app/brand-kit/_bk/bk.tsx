import Link from "next/link";
import type { CSSProperties, ReactNode } from "react";
import { ds, Ground, NoonLine, Wordmark } from "../../_ds/components";
import { CHAPTERS, chapterBySlug, href, type Chapter } from "./chapters";
import s from "./bk.module.css";

/*
 * Shared building blocks for every chapter of the brand guidelines.
 * Use these so all chapters read as one book:
 *   <Shell slug="colour"> ... </Shell>          page frame: side menu, opener, pager
 *   <Section chapter="colour" id="core" lead="…"> one numbered section
 *   <Sub title="…">                              a titled block inside a section
 *   <Grid cols={3}>                              columns for specimens
 *   <Specimen name="…" note="…" ground="white">  a component or sample on a stage
 *   <Frame w={1080} h={1080} scale={0.3} label="…"> an artboard at true size, scaled
 *   <Rules> <Do note="…">…</Do> <Dont note="…">…</Dont> </Rules>
 *   <SpecTable head={[…]} rows={[[…]]} />        plain data tables
 *   <Note> callouts; <Code> code samples; <Prose> running text
 *   <OnHold /> or onHold on Sub, Specimen, Do and Dont: v2 material (noon split, line, sweep) kept but on hold
 */

export { s as bk };

const cx = (...c: (string | false | undefined)[]) => c.filter(Boolean).join(" ");
const two = (n: number) => String(n).padStart(2, "0");

/** Why v2 material is still shown. */
export const ON_HOLD_WHY =
  "From brand v2. On hold until the founders choose the hero and the layout; One Light is the concept now. Kept for reference, not for new work.";

/** Marks v2 material (the noon split, the noon line, the sweep) as on hold. */
export function OnHold({ className }: { className?: string }) {
  return (
    <span className={cx(s.onHold, className)} title={ON_HOLD_WHY}>
      v2, on hold
    </span>
  );
}

export function Shell({ slug, cover, children }: { slug: string; cover?: ReactNode; children: ReactNode }) {
  const chapter = chapterBySlug(slug);
  return (
    <div className={s.book}>
      <Side current={chapter} />
      <main className={s.main}>
        {cover ?? <Opener chapter={chapter} />}
        <div className={s.body}>{children}</div>
        <Pager chapter={chapter} />
      </main>
    </div>
  );
}

function Side({ current }: { current: Chapter }) {
  return (
    <aside className={s.side}>
      <Link href="/brand-kit" className={s.sideBrand}>
        <Wordmark size={19} />
      </Link>
      <p className={s.sideTitle}>Brand guidelines · v3 draft</p>
      <nav className={s.sideNav} aria-label="Chapters">
        {CHAPTERS.map((c) => {
          const on = c.slug === current.slug;
          return (
            <div key={c.slug} className={cx(s.sideItem, on && s.sideOn)}>
              <Link href={href(c.slug)} aria-current={on ? "page" : undefined}>
                <span>{two(c.n)}</span>
                {c.title}
              </Link>
              {on && (
                <ol className={s.sideSections}>
                  {c.sections.map((sec) => (
                    <li key={sec.id}>
                      <a href={`#${sec.id}`}>
                        {sec.title}
                        {sec.onHold && <OnHold />}
                      </a>
                    </li>
                  ))}
                </ol>
              )}
            </div>
          );
        })}
      </nav>
      <nav className={s.sideMore} aria-label="More">
        <Link href="/brand-kit/studies">Hero studies</Link>
        <a href="/meridian-brand-kit-v3.pdf" download>
          Download the PDF
        </a>
        <Link href="/">All design work</Link>
      </nav>
      <p className={s.sideFoot}>
        Source of truth: <code>DESIGN.md</code>
      </p>
    </aside>
  );
}

function Opener({ chapter }: { chapter: Chapter }) {
  const g = chapter.ground;
  const onIndigo = g === "noon";
  const inner = (
    <>
      <span className={s.openNum}>{two(chapter.n)}</span>
      <h1 className={cx(ds.dXl, s.openTitle)}>{chapter.title}</h1>
      <p className={cx(ds.bodyLg, s.openLead)}>{chapter.lead}</p>
      <ol className={s.openToc}>
        {chapter.sections.map((sec, i) => (
          <li key={sec.id}>
            <a href={`#${sec.id}`}>
              <span>
                {chapter.n}.{i + 1}
              </span>
              {sec.title}
              {sec.onHold && <OnHold />}
            </a>
          </li>
        ))}
      </ol>
    </>
  );
  if (g === "paper" || g === "sheet")
    return <header className={cx(s.opener, g === "sheet" ? s.openSheet : s.openPaper)}>{inner}</header>;
  return (
    <Ground kind={g} grain className={cx(s.opener, onIndigo && s.openOnIndigo)}>
      {inner}
    </Ground>
  );
}

function Pager({ chapter }: { chapter: Chapter }) {
  const i = CHAPTERS.indexOf(chapter);
  const prev = CHAPTERS[i - 1];
  const next = CHAPTERS[i + 1];
  return (
    <nav className={s.pager} aria-label="Chapters">
      {prev ? (
        <Link href={href(prev.slug)} className={s.pageLink}>
          <span className={ds.caption}>Previous · {two(prev.n)}</span>
          <span className={ds.dSm}>{prev.title}</span>
        </Link>
      ) : (
        <span />
      )}
      {next && (
        <Link href={href(next.slug)} className={cx(s.pageLink, s.pageNext)}>
          <span className={ds.caption}>Next · {two(next.n)}</span>
          <span className={ds.dSm}>{next.title}</span>
        </Link>
      )}
    </nav>
  );
}

export function Section({
  chapter,
  id,
  lead,
  children,
}: {
  chapter: string;
  id: string;
  lead?: ReactNode;
  children: ReactNode;
}) {
  const c = chapterBySlug(chapter);
  const i = c.sections.findIndex((x) => x.id === id);
  if (i < 0) throw new Error(`Unknown section ${chapter}#${id}`);
  return (
    <section id={id} className={s.section}>
      <header className={s.secHead}>
        <span className={s.secNum}>
          {c.n}.{i + 1}
        </span>
        <h2 className={ds.dMd}>
          {c.sections[i].title}
          {c.sections[i].onHold && <OnHold />}
        </h2>
        {lead && <div className={cx(ds.bodyLg, s.secLead)}>{lead}</div>}
        {c.sections[i].onHold && <p className={cx(ds.bodySm, s.onHoldWhy)}>{ON_HOLD_WHY}</p>}
      </header>
      {children}
    </section>
  );
}

export function Sub({ title, note, onHold, children }: { title: string; note?: ReactNode; onHold?: boolean; children: ReactNode }) {
  return (
    <div className={s.sub}>
      <div className={s.subHead}>
        <h3 className={ds.titleLg}>
          {title}
          {onHold && <OnHold />}
        </h3>
        {note && <p className={cx(ds.bodySm, s.subNote)}>{note}</p>}
      </div>
      {children}
    </div>
  );
}

export function Grid({ cols = 2, gap, children, style }: { cols?: number; gap?: number; children: ReactNode; style?: CSSProperties }) {
  return (
    <div className={s.grid} style={{ gridTemplateColumns: `repeat(${cols}, minmax(0, 1fr))`, gap, ...style }}>
      {children}
    </div>
  );
}

type StageGround = "white" | "paper" | "mist" | "sheet" | "indigo" | "dawn" | "noon" | "haze" | "dusk" | "none";

export function Specimen({
  name,
  note,
  ground = "white",
  span,
  pad = true,
  height,
  onHold,
  children,
}: {
  name?: ReactNode;
  note?: ReactNode;
  ground?: StageGround;
  span?: number;
  pad?: boolean;
  height?: number;
  onHold?: boolean;
  children: ReactNode;
}) {
  const gradient = ground === "dawn" || ground === "noon" || ground === "haze" || ground === "dusk";
  const stageClass = cx(s.stage, !pad && s.flush, !gradient && s[`g_${ground}`]);
  const style: CSSProperties = { minHeight: height };
  return (
    <figure className={s.specimen} style={span ? { gridColumn: `span ${span}` } : undefined}>
      {gradient ? (
        <Ground kind={ground} grain className={stageClass} style={style}>
          {children}
        </Ground>
      ) : (
        <div className={stageClass} style={style}>
          {children}
        </div>
      )}
      {(name || note || onHold) && (
        <figcaption className={s.cap}>
          {name && <code>{name}</code>}
          {note && <span>{note}</span>}
          {onHold && <OnHold />}
        </figcaption>
      )}
    </figure>
  );
}

/** An artboard drawn at its true size (w × h px) and scaled down for the page. */
export function Frame({
  w,
  h,
  scale,
  label,
  children,
  className,
  style,
}: {
  w: number;
  h: number;
  scale: number;
  label?: ReactNode;
  children: ReactNode;
  className?: string;
  style?: CSSProperties;
}) {
  return (
    <figure className={s.frame}>
      <div className={s.frameBox} style={{ width: w * scale, height: h * scale }}>
        <div className={cx(s.frameInner, className)} style={{ width: w, height: h, transform: `scale(${scale})`, ...style }}>
          {children}
        </div>
      </div>
      {label && (
        <figcaption className={s.cap}>
          <span>{label}</span>
          <span>
            {w} × {h}
          </span>
        </figcaption>
      )}
    </figure>
  );
}

export function Rules({ cols = 4, children }: { cols?: number; children: ReactNode }) {
  return (
    <div className={s.rules} style={{ gridTemplateColumns: `repeat(${cols}, minmax(0, 1fr))` }}>
      {children}
    </div>
  );
}

type RuleProps = { note: ReactNode; children: ReactNode; ground?: StageGround; onHold?: boolean };

function RuleCard({ kind, note, children, ground, onHold }: RuleProps & { kind: "do" | "dont" }) {
  return (
    <figure className={s.rule}>
      <div className={cx(s.ruleStage, ground && s[`g_${ground}`])}>{children}</div>
      <figcaption className={s.ruleCap}>
        <b className={kind === "do" ? s.yes : s.no}>{kind === "do" ? "Do" : "Don’t"}</b>
        <span>
          {note}
          {onHold && <OnHold />}
        </span>
      </figcaption>
    </figure>
  );
}

export const Do = (p: RuleProps) => <RuleCard kind="do" {...p} />;
export const Dont = (p: RuleProps) => <RuleCard kind="dont" {...p} />;

export function SpecTable({ head, rows, compact = false }: { head?: ReactNode[]; rows: ReactNode[][]; compact?: boolean }) {
  return (
    <table className={cx(s.table, compact && s.tableCompact)}>
      {head && (
        <thead>
          <tr>
            {head.map((h, i) => (
              <th key={i}>{h}</th>
            ))}
          </tr>
        </thead>
      )}
      <tbody>
        {rows.map((r, i) => (
          <tr key={i}>
            {r.map((c, j) => (
              <td key={j}>{c}</td>
            ))}
          </tr>
        ))}
      </tbody>
    </table>
  );
}

export function Note({ title, children }: { title?: string; children: ReactNode }) {
  return (
    <aside className={s.note}>
      {title && <b>{title}</b>}
      <div>{children}</div>
    </aside>
  );
}

export function Code({ children }: { children: string }) {
  return (
    <pre className={s.code}>
      <code>{children}</code>
    </pre>
  );
}

export function Prose({ children }: { children: ReactNode }) {
  return <div className={s.prose}>{children}</div>;
}

/** A colour chip with its token and value; for specification tables, not as decoration. */
export function Chip({ token, value, size = 28 }: { token: string; value?: string; size?: number }) {
  return (
    <span className={s.chip}>
      <i style={{ width: size, height: size, background: `var(--color-${token})` }} />
      <span>
        <code>{token}</code>
        {value && <span className={s.chipValue}>{value}</span>}
      </span>
    </span>
  );
}

export { NoonLine };
