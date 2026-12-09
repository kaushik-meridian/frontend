import type { Metadata } from "next";
import Link from "next/link";
import { CHAPTERS, href } from "./brand-kit/_bk/chapters";
import { ds, Ground } from "./_ds/components";
import { MOODS } from "./moods/_shared/moods";
import styles from "./page.module.css";

export const metadata: Metadata = { title: "Meridian · Design work" };

const two = (n: number) => String(n).padStart(2, "0");

/* The index of every page in the design work, newest first. */
export default function Home() {
  const chapters = CHAPTERS.slice(1);
  return (
    <main className={styles.page}>
      <Ground kind="dawn" grain className={styles.head}>
        <span className={styles.word}>Meridian</span>
        <h1 className={`${ds.dXl} ${styles.title}`}>Design work</h1>
        <p className={styles.lead}>
          The brand guidelines, the landing-page sections and every exploration that led to them. Start with the guidelines.
        </p>
        <div className={styles.actions}>
          <Link href="/brand-kit" className={styles.primary}>
            Open the brand guidelines
          </Link>
          <a href="/meridian-brand-kit-v3.pdf" className={styles.secondary} download>
            Download the PDF
          </a>
        </div>
      </Ground>

      <section className={styles.block}>
        <header className={styles.blockHead}>
          <h2 className={ds.dSm}>Brand guidelines</h2>
          <p>Version 3, draft. Twelve chapters, from what Meridian believes to the tokens engineers use.</p>
        </header>
        <ol className={styles.chapters}>
          <li>
            <Link href="/brand-kit" className={styles.chapter}>
              <span className={styles.num}>00</span>
              <span>Overview</span>
            </Link>
          </li>
          {chapters.map((c) => (
            <li key={c.slug}>
              <Link href={href(c.slug)} className={styles.chapter}>
                <span className={styles.num}>{two(c.n)}</span>
                <span>{c.title}</span>
              </Link>
            </li>
          ))}
        </ol>
      </section>

      <section className={styles.block}>
        <header className={styles.blockHead}>
          <h2 className={ds.dSm}>Landing page</h2>
          <p>Material for the landing page. The hero is the founders&rsquo; to design.</p>
        </header>
        <div className={styles.cards}>
          <Link href="/brand-kit/studies" className={styles.card}>
            <b>Hero studies</b>
            <span>Five stories a first screen could tell. C and E are kept as reusable sections.</span>
          </Link>
          <Link href="/brand-kit/colour#light" className={styles.card}>
            <b>Light moments</b>
            <span>StatInLight and VerdictInLight: the only places crisp light appears.</span>
          </Link>
          <Link href="/light-lab" className={styles.card}>
            <b>Light lab</b>
            <span>Every light recipe drawn live, for tuning.</span>
          </Link>
        </div>
      </section>

      <section className={styles.block}>
        <header className={styles.blockHead}>
          <h2 className={ds.dSm}>Earlier explorations</h2>
          <p>Kept for reference. They use older palettes and are superseded by the guidelines.</p>
        </header>
        <ol className={styles.list}>
          {MOODS.map((mood) => (
            <li key={mood.id} className={styles.row}>
              <Link href={`/moods/${mood.id}`} className={styles.link}>
                <span className={styles.num}>Mood {mood.id}</span>
                <span className={styles.name}>{mood.name}</span>
                <span className={styles.answers}>{mood.answers}</span>
              </Link>
            </li>
          ))}
          <li className={styles.row}>
            <Link href="/brand" className={styles.link}>
              <span className={styles.num}>v2</span>
              <span className={styles.name}>Noon palette</span>
              <span className={styles.answers}>The palette before v3</span>
            </Link>
          </li>
          <li className={styles.row}>
            <Link href="/mix" className={styles.link}>
              <span className={styles.num}>Mix</span>
              <span className={styles.name}>Mix and match</span>
              <span className={styles.answers}>Four palettes on four looks</span>
            </Link>
          </li>
        </ol>
      </section>
    </main>
  );
}
