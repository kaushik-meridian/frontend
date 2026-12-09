"use client";

import { useRef } from "react";
import { cx } from "../_lib/dom";
import { gsap, SplitText } from "../_lib/motion";
import { useGsap } from "../_lib/useGsap";
import l from "../landing.module.css";
import { DateChip, ProductChip, PromptChip, VerdictChip } from "./bento/Chips";
import s from "./WhatWeDo.module.css";

/*
 * What we do: a statement you read, not a row of cards (after the client's pin 24).
 * The first sentence is in ink; the rest is set in ink 2 and inks in, word by word, as
 * the page moves. Small pieces of the product sit in the line where they are named
 * (pins 22 and 23): the prompt, a real showcase screen from the feed, the verdicts and
 * the date's weeks.
 *
 * Copy: Meridian's own lines. The first sentence is PRODUCT.what (app/_brand/content.ts);
 * the second is the positioning line in DESIGN.md (Brand > Purpose and promise); the
 * pillars are DESIGN.md's three pillars. The stage ranges over the pillars are DRAFT.
 */

const PILLARS = [
  { stages: "Stages 1 to 4", title: "Validate ideas", text: "Real and synthetic customers are asked first; every feature gets a verdict." },
  { stages: "Stages 5 and 6", title: "Launch your MVP", text: "Coding agents build from the validated spec; one-click deploy, a live URL, a changelog per release." },
  { stages: "Stage 7", title: "Get pilot users", text: "Launch posts drafted and published to LinkedIn and other channels." },
];

export function WhatWeDo() {
  const root = useRef<HTMLElement>(null);

  useGsap(root, ({ m, reduced, root: el }) => {
    if (reduced) return;
    const rest = el.querySelector<HTMLElement>("[data-ink]");
    if (rest) {
      const split = SplitText.create(rest, { type: "words", aria: "none", ignore: "[data-chip]" });
      gsap.fromTo(
        split.words,
        { opacity: 0.2 },
        { opacity: 1, ease: "none", stagger: 0.1, scrollTrigger: { trigger: rest, start: "top 80%", end: "bottom 55%", scrub: true } },
      );
    }
    el.querySelectorAll<HTMLElement>("[data-chip]").forEach((chip) => {
      gsap.from(chip, {
        scale: 0.86,
        autoAlpha: 0,
        duration: m.dur.slow,
        ease: m.ease.enter,
        scrollTrigger: { trigger: chip, start: "top 82%", once: true },
      });
    });
    gsap.from(el.querySelectorAll("[data-pillar]"), {
      y: m.rise,
      autoAlpha: 0,
      duration: m.dur.slow,
      ease: m.ease.enter,
      stagger: m.stagger * 1.5,
      scrollTrigger: { trigger: el.querySelector("[data-pillars]"), start: "top 85%", once: true },
    });
  });

  return (
    <section ref={root} id="what" className={cx(l.section, s.section)} aria-labelledby="what-title">
      <div className={cx(l.wrap, s.inner)}>
        <p className={l.kicker}>What Meridian does</p>
        <div className={s.statement}>
          {/* Each chip is held to the word before it, so it never starts a line on its own. */}
          <h2 id="what-title" className={s.first}>
            Meridian takes a founder from one{" "}
            <span className={s.keep}>
              sentence <PromptChip />
            </span>{" "}
            to a launched{" "}
            <span className={s.keep}>
              product <ProductChip />.
            </span>
          </h2>{" "}
          <p className={s.rest} data-ink>
            Before any code it tests demand with real and synthetic customers, gives every feature a{" "}
            <span className={s.keep}>
              verdict <VerdictChip />
            </span>{" "}
            and forecasts the day the product will pay for{" "}
            <span className={s.keep}>
              itself <DateChip />.
            </span>
          </p>
        </div>

        <ul className={s.pillars} data-pillars>
          {PILLARS.map((p) => (
            <li key={p.title} className={s.pillar} data-pillar>
              <span className={s.pillarStages}>{p.stages}</span>
              <h3 className={cx(l.sm, s.pillarTitle)}>{p.title}</h3>
              <p className={s.pillarText}>{p.text}</p>
            </li>
          ))}
        </ul>
      </div>
    </section>
  );
}
