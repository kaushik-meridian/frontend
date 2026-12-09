import type { Metadata } from "next";
import { MotionRoot } from "../../../_lib/MotionRoot";
import { LandingStore } from "../../../_lib/store";
import { Hardware } from "../../../_sections/Hardware";
import l from "../../../landing.module.css";
import { CascadeProbe } from "../CascadeProbe";
import s from "../lab.module.css";

export const metadata: Metadata = { title: "Meridian · Lab · Hardware · Firefox probe" };

/*
 * Regression probe for the Firefox crash (BUILD-2, hardware-diagram 1): pending `once`
 * timelines made in the same commit just before the Hardware section, as Bento makes
 * them on the real page. Open it in Firefox, scroll to the bottom and reload.
 */
export default function HardwareProbe() {
  return (
    <div className={l.landing} data-landing>
      <LandingStore>
        <MotionRoot>
          <main>
            <section className={s.lead}>
              <div className={l.wrap}>
                <p className={l.kicker}>Lab · hardware-diagram · probe</p>
                <h1 className={l.lg}>Scroll to the end, then reload.</h1>
              </div>
            </section>
            <CascadeProbe />
            <Hardware />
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
