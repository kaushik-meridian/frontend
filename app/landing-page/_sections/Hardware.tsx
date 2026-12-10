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

/**
 * Armature Labs' mark, from their brand files (armatureailabs.com/branding, mark-light-transparent),
 * drawn in currentColor so it takes the band's ink. Their word is set in our Archivo beside it.
 */
function ArmatureMark({ className }: { className?: string }) {
  return (
    <svg className={className} viewBox="0 0 100 100" aria-hidden>
      <g fill="currentColor" stroke="currentColor" strokeWidth={9} strokeLinejoin="round">
        <path d="M69.31 22.62A33.5 33.5 0 0 1 77.38 30.69L74.69 32.09A30.5 30.5 0 0 0 67.91 25.31ZM77.38 69.31A33.5 33.5 0 0 1 69.31 77.38L67.91 74.69A30.5 30.5 0 0 0 74.69 67.91ZM55.7 83.01A33.5 33.5 0 0 1 44.3 83.01L45.2 80.12A30.5 30.5 0 0 0 54.8 80.12ZM30.69 77.38A33.5 33.5 0 0 1 22.62 69.31L25.31 67.91A30.5 30.5 0 0 0 32.09 74.69ZM22.62 30.69A33.5 33.5 0 0 1 30.69 22.62L32.09 25.31A30.5 30.5 0 0 0 25.31 32.09ZM44.3 16.99A33.5 33.5 0 0 1 55.7 16.99L54.8 19.88A30.5 30.5 0 0 0 45.2 19.88ZM83.01 44.3A33.5 33.5 0 0 1 83.01 55.7L80.12 54.8A30.5 30.5 0 0 0 80.12 45.2ZM16.99 55.7A33.5 33.5 0 0 1 16.99 44.3L19.88 45.2A30.5 30.5 0 0 0 19.88 54.8Z" />
      </g>
      <circle cx="50" cy="50" r="9.5" fill="currentColor" />
    </svg>
  );
}

/** `poweredBy`: centre "Powered by Armature Labs" on the orange flood (on the landing page and in the lab). */
export function Hardware({ poweredBy = false }: { poweredBy?: boolean }) {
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
      <div className={s.flood} aria-hidden data-flood>
        {poweredBy ? (
          <div className={s.powered}>
            <span className={ds.spec}>{HARDWARE.poweredBy}</span>
            <span className={s.poweredLockup}>
              <ArmatureMark className={s.poweredMark} />
              <span className={s.poweredWord}>{HARDWARE.partner}</span>
            </span>
          </div>
        ) : null}
      </div>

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
