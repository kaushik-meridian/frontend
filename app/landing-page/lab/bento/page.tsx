import type { Metadata } from "next";
import { MotionRoot } from "../../_lib/MotionRoot";
import { LandingStore } from "../../_lib/store";
import { Bento } from "../../_sections/Bento";
import { WhatWeDo } from "../../_sections/WhatWeDo";
import l from "../../landing.module.css";
import s from "./lab.module.css";

/*
 * Lab route for the bento-refs stream (design/landing/BUILD-2.md): "What we do" and the
 * bento, between stand-ins for the sections around them on the page (inner workings on
 * indigo, showcases on mist). Not linked from anywhere.
 */

export const metadata: Metadata = {
  title: "Bento lab · Meridian",
  robots: { index: false, follow: false },
};

export default function BentoLab() {
  return (
    <div className={l.landing} data-landing>
      <LandingStore>
        <MotionRoot>
          <main id="main">
            <WhatWeDo />
            <div className={`${s.neighbour} ${s.indigo}`} aria-hidden>
              Inner workings (another stream)
            </div>
            <Bento />
            <div className={`${s.neighbour} ${s.mist}`} aria-hidden>
              Showcases (another stream)
            </div>
          </main>
        </MotionRoot>
      </LandingStore>
    </div>
  );
}
