import Image from "next/image";
import Link from "next/link";
import { MOODS, getMood, type MoodId } from "./moods";
import styles from "./Provenance.module.css";

/**
 * Sits under a mood's first screen and shows where it came from: the idea in
 * one sentence, the client's own pins that define it, and the component that
 * was reworked for it. Colours come from four custom properties that the mood
 * sets on any ancestor: --prov-bg, --prov-ink, --prov-soft and --prov-rule.
 */
export function Provenance({ mood: id }: { mood: MoodId }) {
  const mood = getMood(id);
  return (
    <section className={styles.wrap} aria-labelledby={`mood-${id}-name`}>
      <div className={styles.head}>
        <p className={styles.kicker}>
          Mood {id} of {MOODS.length}. {mood.answers}.
        </p>
        <h2 id={`mood-${id}-name`} className={`display ${styles.name}`}>
          {mood.name}
        </h2>
        <p className={styles.sentence}>{mood.sentence}</p>
      </div>

      <div className={styles.block}>
        <h3 className={styles.label}>From your board</h3>
        <ol className={styles.strip}>
          {mood.refs.map((ref) => (
            <li key={ref.n} className={styles.item}>
              <figure className={styles.figure}>
                <Image
                  className={styles.image}
                  src={`/refs/${ref.n}.jpg`}
                  width={ref.w}
                  height={ref.h}
                  alt={`Pin ${ref.n}. ${ref.took}`}
                  unoptimized
                />
                <figcaption className={styles.caption}>
                  <span className={`display ${styles.number}`}>{ref.n}</span>
                  <span>{ref.took}</span>
                </figcaption>
              </figure>
            </li>
          ))}
        </ol>
      </div>

      <div className={styles.block}>
        <h3 className={styles.label}>From your components</h3>
        <p className={styles.component}>
          <span className={styles.componentName}>{mood.component}</span>{" "}
          {mood.rework}
        </p>
      </div>

      <nav className={styles.nav} aria-label="The four moods">
        {MOODS.map((m) => (
          <Link
            key={m.id}
            href={`/moods/${m.id}`}
            className={styles.navLink}
            aria-current={m.id === id ? "page" : undefined}
          >
            <span className={styles.navNumber}>{m.id}</span>
            {m.name}
          </Link>
        ))}
      </nav>
    </section>
  );
}
