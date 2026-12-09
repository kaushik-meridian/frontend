import type { Metadata } from "next";
import ds from "../../_ds/ds.module.css";
import { HARDWARE, PARTS } from "../_config/hardware";
import { MotionRoot } from "../_lib/MotionRoot";
import { DiagramV2 } from "../_sections/DiagramV2";
import { DiagramV3 } from "../_sections/DiagramV3";
import l from "../landing.module.css";
import s from "./diagram.module.css";

export const metadata: Metadata = { title: "Meridian · The drawing, version 2 and version 3" };

/*
 * Version 2 of the SafeGuard Lanyard drawing (the one round 1 animated) beside version 3
 * (the build-sheet drawing the Hardware section now uses), each on its own sheet cell, so
 * they can be compared. The original stays on /brand (app/brand/Diagram.tsx, untouched).
 */
export default function DiagramCompare() {
  return (
    <main className={`${l.landing} ${s.page}`} data-landing>
      <MotionRoot>
        <div className={l.wrap}>
          <a href="/landing-page#hardware" className={s.back}>
            Back to the landing page
          </a>
          <h1 className={l.lg}>The drawing, version 2 and version 3.</h1>
          <p className={l.lead}>
            Left: version 2, as round 1 left it. Right: version 3, the drawing the hardware build sheet now uses. Hover a part or a row to light both.
          </p>

          <div className={s.pair}>
            <figure className={s.cell}>
              <figcaption className={`${ds.spec} ${s.label}`}>
                <span>Version 2</span>
                <span>_sections/DiagramV2.tsx</span>
              </figcaption>
              <div className={s.v2}>
                <DiagramV2 />
              </div>
              <ol className={`${ds.spec} ${s.parts}`}>
                {PARTS.map((p) => (
                  <li key={p.id}>
                    <b>{p.n}</b> {p.name}: {p.note}
                  </li>
                ))}
              </ol>
            </figure>

            <section className={s.cell} aria-label="Version 3">
              <p className={`${ds.spec} ${s.label}`}>
                <span>Version 3</span>
                <span>_sections/DiagramV3.tsx</span>
              </p>
              <DiagramV3 block={HARDWARE.block} />
            </section>
          </div>

          <h2 className={`${l.sm} ${s.h2}`}>What changed</h2>
          <ul className={s.notes}>
            <li>Every part is a true solid: white face, sheet-rule edge and both silhouette edges, so the stack reads as objects, not outlines.</li>
            <li>More of the real parts: lens bezel, lanyard slot and microphone port; the camera’s flex tail; the board’s processor, memory, antenna trace and mounting holes; the battery and radio can; the back shell’s bosses and clip.</li>
            <li>The parts table is the callout column. Each part is placed so its callout point lands on an even pitch, and every leader runs level straight into its row.</li>
            <li>A drawing field after the two references: registration marks, zone marks 1 to 6 and A to D, grid crosses, and small front and bottom views with lettered dimensions.</li>
            <li>No measured values exist, so the dimensions are letters only (L, W, T) and the sheet says so. Nothing is drawn as fact that has not been measured.</li>
            <li>On scroll the marks draw, the stack opens from closed, then each leader draws to its row. Reduced motion shows the finished sheet.</li>
          </ul>
        </div>
      </MotionRoot>
    </main>
  );
}
