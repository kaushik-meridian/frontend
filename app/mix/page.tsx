import type { Metadata } from "next";
import Link from "next/link";
import { LOOKS, PALETTES, THEME_IDS } from "../_brand/themes";
import { MixLanding } from "../_kit/MixLanding";
import s from "./mix.module.css";

export const metadata: Metadata = {
  title: "Mix and match. Meridian",
};

export default function Page() {
  return (
    <main className={s.overview}>
      <h1 className={s.title}>Four palettes, four looks</h1>
      <p className={s.intro}>
        The same landing page, built from the same components, in all sixteen combinations. Palettes run across, looks
        run down; each mood&apos;s own pair is outlined. Open any one to see the whole page and switch from there.
      </p>
      <div className={s.grid}>
        <span />
        {THEME_IDS.map((p) => (
          <div key={p} className={s.colHead}>
            {PALETTES[p].name}
            <span className={s.colRule}>{PALETTES[p].rule}</span>
          </div>
        ))}
        {THEME_IDS.map((l) => (
          <Row key={l} look={l} />
        ))}
      </div>
    </main>
  );
}

function Row({ look }: { look: (typeof THEME_IDS)[number] }) {
  return (
    <>
      <div className={s.rowHead}>
        Look: {LOOKS[look].name}
        <span className={s.colRule}>{LOOKS[look].rule}</span>
      </div>
      {THEME_IDS.map((p) => (
        <div key={p} className={`${s.mini} ${p === look ? s.matched : ""}`}>
          <div className={s.miniInner} inert>
            <MixLanding palette={p} look={look} top />
          </div>
          <Link
            href={`/mix/${p}/${look}`}
            className={s.miniLink}
            aria-label={`${PALETTES[p].name} with ${LOOKS[look].name}`}
          />
        </div>
      ))}
    </>
  );
}
