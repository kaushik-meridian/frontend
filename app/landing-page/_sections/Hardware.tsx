"use client";

import { useRef } from "react";
import ds from "../../_ds/ds.module.css";
import { HARDWARE } from "../_config/hardware";
import { cx } from "../_lib/dom";
import { gsap, ScrollTrigger, SplitText } from "../_lib/motion";
import { useLanding } from "../_lib/store";
import { useGsap } from "../_lib/useGsap";
import l from "../landing.module.css";
import { DiagramV3, layoutTop, settleScrollTriggers } from "./DiagramV3";
import s from "./Hardware.module.css";

/*
 * Hardware, coming with Armature Labs: the one section that carries the kit's orange.
 * It is the kit's build sheet (DESIGN.md, Surfaces > build-sheet; the 1440 x 900 artboard
 * in app/brand-kit/applications/sheet.tsx), full bleed: the orange band flush with the left
 * edge, a 56 header row of four cells, a 520 text column with the tag, the headline, a
 * line and the stage table, the drawing (DiagramV3), and a 56 title block.
 *
 * Entering the orange is its own moment (Flood, transitions.md 4.7): the section arrives as a
 * full field of orange that pulls back into the band, done before the text is in reading
 * position. --enter is written by StringTune (string="progress"). The drawing assembles itself
 * when it comes into view (DiagramV3); the headline rises line by line. Leaving, the sheet
 * falls a little behind under the media section's edge (Settle, 4.8, desktop only): --settle,
 * on the sheet.
 *
 * Because the sheet moves, every ScrollTrigger here and in DiagramV3 is measured on the section,
 * which never moves, at the child's layout depth (layoutTop): a refresh while the sheet is
 * settled cannot shift a trigger.
 *
 * Firefox fix (BUILD-2, hardware-diagram 1): ScrollTriggers still waiting for their first
 * refresh are settled one at a time before this section makes its own, and its own are
 * settled after. See settleScrollTriggers in DiagramV3.tsx for the cause.
 */
export function Hardware() {
  const root = useRef<HTMLElement>(null);
  const { feed, openShowcase } = useLanding();
  const showcase = [...feed.starred, ...feed.showcases].find((x) => x.slug === HARDWARE.showcase);

  useGsap(root, ({ m, reduced, root: el }) => {
    if (reduced) return;
    settleScrollTriggers();
    const before = new Set(ScrollTrigger.getAll());
    const section = el as HTMLElement;
    // "When this child's top reaches `at` of the screen", measured on the section.
    const when = (child: HTMLElement, at: string) => ({ trigger: section, start: () => `top+=${layoutTop(child) - layoutTop(section)} ${at}`, once: true });

    const head = el.querySelector<HTMLElement>("[data-head]");
    if (head) {
      // Lines are split again once the web font is in, keeping the animation's place.
      SplitText.create(head, {
        type: "lines",
        mask: "lines",
        aria: "none",
        autoSplit: true,
        onSplit: (split) =>
          gsap.from(split.lines, {
            yPercent: 108,
            duration: m.dur.scene,
            ease: m.ease.enter,
            stagger: m.stagger * 1.5,
            scrollTrigger: when(head, "85%"),
          }),
      });
    }

    const rise = Array.from(el.querySelectorAll<HTMLElement>("[data-rise]"));
    if (rise.length) {
      gsap.from(rise, {
        autoAlpha: 0,
        y: m.rise,
        duration: m.dur.slow,
        ease: m.ease.enter,
        stagger: m.stagger,
        scrollTrigger: when(rise[0], "88%"),
      });
    }

    const rows = Array.from(el.querySelectorAll<HTMLElement>("[data-stage]"));
    if (rows.length) {
      gsap.from(rows, {
        autoAlpha: 0,
        y: m.rise / 2,
        duration: m.dur.slow,
        ease: m.ease.enter,
        stagger: m.stagger,
        scrollTrigger: when(rows[0], "92%"),
      });
    }

    settleScrollTriggers(ScrollTrigger.getAll().filter((t) => !before.has(t)));
  });

  const open = showcase ? (
    <button type="button" className={s.open} onClick={(e) => openShowcase(showcase, e.currentTarget)}>
      {HARDWARE.openShowcase}
      <svg viewBox="0 0 16 16" aria-hidden>
        <path d="M4 12 12 4M6 4h6v6" />
      </svg>
    </button>
  ) : null;

  return (
    <section
      ref={root}
      id="hardware"
      data-ground="sheet"
      className={s.section}
      aria-labelledby="hardware-title"
      string="progress"
      string-id="hardware"
      string-key="--enter"
      string-enter-el="top"
      string-enter-vp="bottom"
      string-exit-el="top"
      string-exit-vp="top"
    >
      <div className={s.flood} aria-hidden />

      <div
        className={s.sheet}
        string="progress"
        string-key="--settle"
        string-enter-el="bottom"
        string-enter-vp="bottom"
        string-exit-el="bottom"
        string-exit-vp="top"
      >
        <div className={s.band}>
          <span className={s.bandWord}>{HARDWARE.band}</span>
          <svg className={s.bandArrow} viewBox="0 0 48 48" aria-hidden>
            <path d="M10 38 38 10M16 10h22v22" />
          </svg>
        </div>

        <div className={cx(ds.spec, s.top)}>
          <span>{HARDWARE.lockup}</span>
          <span>{HARDWARE.subject}</span>
          <span>{HARDWARE.sheet}</span>
          <span>{HARDWARE.example}</span>
        </div>

        <div className={s.text}>
          <div className={s.intro}>
            <span className={cx(ds.tag, ds.tagExample, s.tag)} data-rise>
              {HARDWARE.soon}
            </span>
            <h2 id="hardware-title" className={cx(l.lg, s.title)} data-head>
              {HARDWARE.title}
            </h2>
            <p className={s.para} data-rise>
              {HARDWARE.text}
            </p>
          </div>
          <table className={cx(ds.spec, ds.specTable, s.table)}>
            <thead>
              <tr>
                <th scope="col">Stage</th>
                <th scope="col">Output</th>
              </tr>
            </thead>
            <tbody>
              {HARDWARE.stages.map(([a, b]) => (
                <tr key={a} data-stage>
                  <td>{a}</td>
                  <td>{b}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>

        <div className={s.drawing}>
          <DiagramV3 action={open} />
        </div>

        <dl className={cx(ds.spec, s.block)}>
          {HARDWARE.block.map(([k, v]) => (
            <div key={k} className={s.blockCell}>
              <dt>{k}</dt>
              <dd>
                {k === "Partner" ? (
                  <>
                    <i className={s.logo}>{v}</i>
                    <span className={s.logoNote}>{HARDWARE.partnerLogo}</span>
                  </>
                ) : (
                  v
                )}
              </dd>
            </div>
          ))}
        </dl>
      </div>
    </section>
  );
}
