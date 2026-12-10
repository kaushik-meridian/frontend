import type { Metadata } from "next";
import { MotionRoot } from "../../../_lib/MotionRoot";
import { LandingStore } from "../../../_lib/store";
import { Bento } from "../../../_sections/inside/before";
import { Header } from "../../../_sections/Header";
import { InnerWorkings } from "../../../_sections/InnerWorkings";
import { Showcase } from "../../../_sections/Showcase";
import { ShowcaseDialog } from "../../../_sections/ShowcaseDialog";
import l from "../../../landing.module.css";

/*
 * Landing round 4 (design/landing/BUILD-4.md): the bento as it was before the round, between
 * its real neighbours (inner workings on haze above, the showcases on mist below). Every
 * direction's lab route copies this file and swaps only the Bento import.
 */
export const metadata: Metadata = {
  title: "Inside Meridian, before · Meridian landing lab",
  robots: { index: false, follow: false },
};

export default function InsideBeforeLab() {
  return (
    <div className={l.landing} data-landing>
      <a className={l.skip} href="#main">
        Skip to content
      </a>
      <LandingStore>
        <MotionRoot>
          <Header />
          <main id="main">
            <InnerWorkings ground="haze" />
            <Bento />
            <Showcase />
          </main>
          <ShowcaseDialog />
        </MotionRoot>
      </LandingStore>
    </div>
  );
}
