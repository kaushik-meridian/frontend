import { MotionRoot } from "./_lib/MotionRoot";
import { LandingStore } from "./_lib/store";
import { Bento } from "./_sections/Bento";
import { Closing } from "./_sections/Closing";
import { Footer } from "./_sections/Footer";
import { Hardware } from "./_sections/Hardware";
import { Header } from "./_sections/Header";
import { HeroNoon } from "./_sections/HeroNoon";
import { InnerWorkings } from "./_sections/InnerWorkings";
import { Marquee } from "./_sections/Marquee";
import { Showcase } from "./_sections/Showcase";
import { ShowcaseDialog } from "./_sections/ShowcaseDialog";
import { Testimonials } from "./_sections/Testimonials";
import { WhatWeDo } from "./_sections/WhatWeDo";
import l from "./landing.module.css";

/*
 * Meridian's landing page. Sections in order; each one is a folder-mate in _sections.
 * The plan, the parity checklist and the open questions are in LANDING_PLAN.md beside this file.
 * The hero is H2, "a.m. / p.m." (mood 3 made premium); H1 "Through the light" stays at /landing-page/hero/light.
 */
export default function LandingPage() {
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
            
            {/* <WhatWeDo /> */}
            {/* The hero's p.m. half is the page's one indigo field (DESIGN.md, Proportion), so inner workings sits on haze. */}
            <InnerWorkings ground="haze" />
            <Hardware poweredBy />
            <Bento />
            <Showcase />
            
            {/* <Media />: its posts now take turns with the quotes in the testimonials carousel. */}
            <Testimonials />
            <Closing />
          </main>
          <Footer />
          <ShowcaseDialog />
        </MotionRoot>
      </LandingStore>
    </div>
  );
}
