import type { Metadata } from "next";
import { MotionRoot } from "../../_lib/MotionRoot";
import { LandingStore } from "../../_lib/store";
import { Hardware } from "../../_sections/Hardware";
import l from "../../landing.module.css";
import s from "./lab.module.css";

export const metadata: Metadata = { title: "Meridian · Lab · Hardware" };

/*
 * The hardware-diagram stream's lab (BUILD-2.md): the Hardware build sheet on its own,
 * with room to scroll into it (so the orange flood plays) and out of it.
 * The Firefox regression probe is at ./probe (CascadeProbe.tsx).
 */
export default function HardwareLab() {
  return (
    <div className={l.landing} data-landing>
      <LandingStore>
        <MotionRoot>
          <main>
            <section className={s.lead}>
              <div className={l.wrap}>
                <p className={l.kicker}>Lab · hardware-diagram</p>
                <h1 className={l.lg}>The build sheet, on its own.</h1>
                <p className={l.lead}>Scroll down: the orange arrives as a field and pulls back into the band, then the drawing assembles.</p>
              </div>
            </section>
            <Hardware poweredBy />
            <section className={s.tail}>
              <div className={l.wrap}>
                <p className={l.kicker}>End of the sheet</p>
              </div>
            </section>
          </main>
        </MotionRoot>
      </LandingStore>
    </div>
  );
}
