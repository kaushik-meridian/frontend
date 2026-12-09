import type { ReactNode } from "react";
import { CLIPS, type Clip } from "../../_config/videos";
import { MotionRoot } from "../../_lib/MotionRoot";
import { LandingStore } from "../../_lib/store";
import { InnerWorkings } from "../../_sections/InnerWorkings";
import l from "../../landing.module.css";
import s from "./lab.module.css";

/*
 * The cinema lab's shell (design/landing/BUILD-2.md): the inner-workings section between
 * stand-ins for its neighbours, under a stand-in for the sticky header. Three routes use it:
 *   /landing-page/lab/cinema          the section as it ships
 *   /landing-page/lab/cinema/missing  stage 2 points at a file that is not there; stage 3 has no file or poster
 *   /landing-page/lab/cinema/haze     the light variant, for a page whose hero takes the indigo field
 */

/** Stage 2 with a broken file, stage 3 with nothing at all. */
export const MISSING: Clip[] = CLIPS.map((c, i) => {
  if (i === 1) return { ...c, src: "/landing/video/not-here.mp4" };
  if (i === 2) return { ...c, src: undefined, poster: undefined };
  return c;
});

export function CinemaLab({ clips = CLIPS, ground = "indigo", note }: { clips?: Clip[]; ground?: "indigo" | "haze"; note: ReactNode }) {
  return (
    <div className={l.landing} data-landing>
      <LandingStore>
        <MotionRoot>
          <div className={s.bar} aria-hidden>
            <span className={s.mark}>Meridian</span>
            <span>Header stand-in</span>
          </div>
          <main id="main">
            <div className={s.neighbour}>
              <p className={s.neighbourTitle}>What we do (another stream)</p>
              <p>{note}</p>
              <p className={s.links}>
                <a href="/landing-page/lab/cinema">Default</a>
                <a href="/landing-page/lab/cinema/missing">Missing files</a>
                <a href="/landing-page/lab/cinema/haze">Haze ground</a>
              </p>
            </div>
            <InnerWorkings clips={clips} ground={ground} />
            <div className={s.neighbour} aria-hidden>
              <p className={s.neighbourTitle}>Bento (another stream)</p>
            </div>
          </main>
        </MotionRoot>
      </LandingStore>
    </div>
  );
}
