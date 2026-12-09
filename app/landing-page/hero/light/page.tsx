import type { Metadata } from "next";
import { MotionRoot } from "../../_lib/MotionRoot";
import { LandingStore } from "../../_lib/store";
import { Header } from "../../_sections/Header";
import { HeroLight } from "../../_sections/HeroLight";
import { Marquee } from "../../_sections/Marquee";
import { ShowcaseDialog } from "../../_sections/ShowcaseDialog";
import { WhatWeDo } from "../../_sections/WhatWeDo";
import l from "../../landing.module.css";

export const metadata: Metadata = {
  title: "Meridian · Hero H1, through the light",
  robots: { index: false, follow: false },
};

/*
 * Compare route for hero H1, "Through the light" (design/landing/BUILD-2.md, hero-light).
 * The hero inside the landing wrapper with the sections that follow it, so the first scroll,
 * the header over it and a product opening in the showcase dialog can all be judged here.
 */
export default function HeroLightLab() {
  return (
    <div className={l.landing} data-landing>
      <a className={l.skip} href="#main">
        Skip to content
      </a>
      <LandingStore>
        <MotionRoot>
          <Header />
          <main id="main">
            <HeroLight />
            <Marquee />
            <WhatWeDo />
          </main>
          <ShowcaseDialog />
        </MotionRoot>
      </LandingStore>
    </div>
  );
}
