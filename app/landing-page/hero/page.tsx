import type { Metadata } from "next";
import Link from "next/link";
import l from "../landing.module.css";

export const metadata: Metadata = {
  title: "Hero compare · Meridian",
  robots: { index: false },
};

/* The heroes built in round 2, side by side for the founders (design/landing/BUILD-2.md). Not linked from the page. */
const HEROES = [
  {
    href: "/landing-page",
    name: "H2 · a.m. / p.m.",
    note: "On the landing page now. Mood 3 made premium: dawn and noon grounds split at the line, real products crossing it.",
  },
  {
    href: "/landing-page/hero/noon",
    name: "H2 on its own",
    note: "The same hero with only the marquee and What we do under it.",
  },
  {
    href: "/landing-page/hero/light",
    name: "H1 · Through the light",
    note: "The One Light reading: one warm room, the line drawn as a slit of light, no indigo half.",
  },
  {
    href: "/moods/3",
    name: "Mood 3",
    note: "The original inspiration, for reference.",
  },
];

export default function HeroCompare() {
  return (
    <div className={l.landing} data-landing>
      <main className={`${l.section} ${l.wrap}`}>
        <div className={l.head}>
          <p className={l.kicker}>Hero compare</p>
          <h1 className={l.lg}>Two premium readings of mood 3.</h1>
          <p className={l.lead}>Open each one at full width. Both use the live showcase feed.</p>
        </div>
        <ul style={{ display: "grid", gap: "var(--spacing-lg)" }}>
          {HEROES.map((h) => (
            <li key={h.href} style={{ display: "grid", gap: "var(--spacing-xxs)", paddingBlock: "var(--spacing-md)", borderTop: "1px solid var(--color-rule)" }}>
              <Link href={h.href} style={{ fontSize: "var(--text-title-lg)", fontWeight: "var(--text-title-lg--font-weight)" }}>
                {h.name} →
              </Link>
              <p style={{ color: "var(--color-ink-2)" }}>{h.note}</p>
            </li>
          ))}
        </ul>
      </main>
    </div>
  );
}
