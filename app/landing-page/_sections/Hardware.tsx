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
 * Entering the orange is its own moment (Flood, transitions.md 4.7). On desktop the sheet is
 * pinned and the scroll plays it as one scene (PIN): the section arrives as a full field of
 * orange, holds, then the field pulls back from the right onto the band; the headline rises
 * line by line; then the drawing assembles (DiagramV3 hands its timeline over); a short hold,
 * and the page moves on. Scrolling back plays it backwards. On small screens nothing is pinned:
 * the flood follows the section's entrance and the drawing follows its own way up the screen.
 * Leaving, the sheet falls a little behind under the media section's edge (Settle, 4.8,
 * desktop only): --settle, on the sheet, from where the pin lets go.
 *
 * Because the sheet moves, triggers are measured on the section, which never moves, at the
 * child's layout depth (layoutTop): a refresh while the sheet is settled cannot shift a trigger.
 *
 * Firefox fix (BUILD-2, hardware-diagram 1): ScrollTriggers still waiting for their first
 * refresh are settled one at a time before this section makes its own, and its own are
 * settled after. See settleScrollTriggers in DiagramV3.tsx for the cause.
 */

/**
 * The pinned scene, in timeline units: the flood takes 1 (its --open, 0 to 1; Hardware.module.css
 * holds, lands at 0.8 and is gone at 0.92), the text comes in at `text`, the drawing starts at
 * `drawing` and takes `draw`, then `rest` of hold. `screens`: how far the visitor scrolls while
 * it is pinned, in screen heights.
 */
const PIN = { text: 0.85, drawing: 0.95, draw: 1.4, rest: 0.25, screens: 2.4 };

export function Hardware() {
  const root = useRef<HTMLElement>(null);
  const drawing = useRef<gsap.core.Timeline | null>(null);
  const { feed, openShowcase } = useLanding();
  const showcase = [...feed.starred, ...feed.showcases].find((x) => x.slug === HARDWARE.showcase);

  useGsap(root, ({ m, reduced, root: el }) => {
    if (reduced) return;
    settleScrollTriggers();
    const before = new Set(ScrollTrigger.getAll());
    const section = el as HTMLElement;
    const depth = (child: HTMLElement) => layoutTop(child) - layoutTop(section);
    const flood = el.querySelector<HTMLElement>("[data-flood]");
    const sheet = el.querySelector<HTMLElement>("[data-sheet]");

    // The text's entrance: made paused, played once when the scene reaches it.
    let textIn = false;
    let headIn: gsap.core.Tween | null = null;
    const intro: gsap.core.Tween[] = [];
    const playText = () => {
      if (textIn) return;
      textIn = true;
      headIn?.play();
      intro.forEach((t) => t.play());
    };

    const head = el.querySelector<HTMLElement>("[data-head]");
    if (head) {
      // Lines are split again once the web font is in, keeping the animation's place.
      SplitText.create(head, {
        type: "lines",
        mask: "lines",
        aria: "none",
        autoSplit: true,
        onSplit: (split) =>
          (headIn = gsap.from(split.lines, {
            yPercent: 108,
            duration: m.dur.scene,
            ease: m.ease.enter,
            stagger: m.stagger * 1.5,
            paused: !textIn,
          })),
      });
    }
    const rise = el.querySelectorAll<HTMLElement>("[data-rise]");
    if (rise.length) {
      intro.push(gsap.from(rise, { autoAlpha: 0, y: m.rise, duration: m.dur.slow, ease: m.ease.enter, stagger: m.stagger, paused: true }));
    }
    const rows = el.querySelectorAll<HTMLElement>("[data-stage]");
    if (rows.length) {
      intro.push(
        gsap.from(rows, { autoAlpha: 0, y: m.rise / 2, duration: m.dur.slow, ease: m.ease.enter, stagger: m.stagger, delay: m.dur.fast, paused: true }),
      );
    }

    const mm = gsap.matchMedia();

    // Desktop: one pinned scene, scrubbed (linear: the visitor's scroll is the easing).
    mm.add("(min-width: 1024px)", () => {
      // Under the header when the sheet fits there, else its bottom on the screen's bottom.
      const header = () => parseFloat(getComputedStyle(section).scrollMarginTop) || 0;
      const fits = () => section.offsetHeight + header() <= window.innerHeight;
      const total = PIN.drawing + PIN.draw + PIN.rest;
      const scene = gsap.timeline({
        defaults: { ease: "none" },
        scrollTrigger: {
          trigger: section,
          start: () => (fits() ? `top top+=${header()}` : "bottom bottom"),
          end: () => `+=${Math.round(window.innerHeight * PIN.screens)}`,
          pin: true,
          scrub: 0.6,
          anticipatePin: 1,
          invalidateOnRefresh: true,
          onUpdate: (self) => self.progress >= PIN.text / total && playText(),
          onLeave: playText,
        },
      });
      if (flood) scene.fromTo(flood, { "--open": 0 }, { "--open": 1, duration: 1 }, 0);
      const tl = drawing.current;
      if (tl) {
        tl.paused(false).timeScale(tl.duration() / PIN.draw);
        scene.add(tl, PIN.drawing);
      }
      scene.set({}, {}, total);

      // Settle, from where the pin lets go: 0 with the sheet's bottom on the screen's bottom, 1 when it leaves the top.
      const pin = scene.scrollTrigger;
      if (sheet && pin) {
        const bottom = () => (fits() ? header() + section.offsetHeight : window.innerHeight);
        gsap.fromTo(
          sheet,
          { "--settle": 0 },
          {
            "--settle": 1,
            ease: "none",
            scrollTrigger: { trigger: section, start: () => pin.end - (window.innerHeight - bottom()), end: () => pin.end + bottom(), scrub: true },
          },
        );
      }
    });

    // Small screens: nothing pinned. The flood follows the entrance, the drawing its own way up the screen.
    mm.add("(max-width: 1023.98px)", () => {
      if (flood) {
        gsap.fromTo(
          flood,
          { "--open": 0 },
          { "--open": 1, ease: "none", scrollTrigger: { trigger: section, start: "top bottom", end: "top -25%", scrub: 0.6 } },
        );
      }
      if (head) ScrollTrigger.create({ trigger: section, start: () => `top+=${depth(head)} 80%`, once: true, onEnter: playText });
      const field = el.querySelector<HTMLElement>("[data-field]");
      const tl = drawing.current;
      if (tl && field) {
        tl.paused(false).timeScale(1);
        ScrollTrigger.create({
          trigger: section,
          start: () => `top+=${depth(field)} 85%`,
          end: () => `top+=${depth(field) + Math.round(window.innerHeight * 0.6)} 85%`,
          scrub: 0.6,
          animation: tl,
        });
      }
    });

    settleScrollTriggers(ScrollTrigger.getAll().filter((t) => !before.has(t)));
    return () => mm.revert();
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
    >
      <div className={s.flood} aria-hidden data-flood />

      <div
        className={s.sheet}
        data-sheet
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
          <DiagramV3 action={open} onTimeline={(tl) => (drawing.current = tl)} />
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
