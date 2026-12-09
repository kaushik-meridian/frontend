import type { Metadata } from "next";
import { MotionRoot } from "../../_lib/MotionRoot";
import { LandingStore } from "../../_lib/store";
import { Header } from "../../_sections/Header";
import { HeroNoon } from "../../_sections/HeroNoon";
import { Marquee } from "../../_sections/Marquee";
import { ShowcaseDialog } from "../../_sections/ShowcaseDialog";
import { WhatWeDo } from "../../_sections/WhatWeDo";
import l from "../../landing.module.css";

/*
 * Compare route for hero H2, "a.m. / p.m." (design/landing/BUILD-2.md, stream hero-noon).
 * The hero in its real place: under the landing header, above the marquee and "What we do",
 * with the showcase dialog so a product tile opens its showcase.
 */
export const metadata: Metadata = {
  title: "Hero H2, a.m. / p.m. · Meridian landing lab",
  robots: { index: false, follow: false },
};

export default function HeroNoonLab() {
  return (
    <div className={l.landing} data-landing>
      <a className={l.skip} href="#main">
        Skip to content
      </a>
      <LandingStore>
        <MotionRoot>
          <Header />
          <main id="main">
            <HeroNoon />
            <Marquee />
            <WhatWeDo />
          </main>
          <ShowcaseDialog />
        </MotionRoot>
      </LandingStore>
    </div>
  );
}
