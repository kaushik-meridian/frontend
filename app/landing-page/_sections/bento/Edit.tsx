"use client";

import { Fragment, useRef, useState, type ReactNode } from "react";
import ds from "../../../_ds/ds.module.css";
import { cx } from "../../_lib/dom";
import { gsap, ScrollTrigger } from "../../_lib/motion";
import { useGsap, useReducedMotion } from "../../_lib/useGsap";
import l from "../../landing.module.css";
import { CUTS, CUT_SO_FAR, IDEA_TEXT, KEPT_TEXT, KEPT_WORDS, STRIKE_AT, TOKENS, WORDS_CUT } from "./editData";
import s from "./Edit.module.css";

/*
 * The bento's signature moment: the Edit (the brand kit's mood 4, in the kit's marks).
 *
 * A founder's run-on idea sits on a white product card. When the card comes into view
 * Astra strikes the phrases it cuts, one after another, like a pen. What survives gathers
 * into one sentence and takes the lime build stroke; the cuts become kill and defer pills
 * that open to show Astra's reason.
 *
 * Two layers share one grid cell, so nothing reflows: the idea as typed (one span per
 * word, each with its own strike) and what was kept. The kept words glide from where they
 * sat in the paragraph to their place in the sentence (a hand-made FLIP: measured when the
 * glide starts, transforms only). Under reduced motion the card shows the result, and a
 * button swaps to the idea as typed, struck through.
 *
 * Copy: the sample run, "Cut by Astra", the status lines and "Watch the edit again" are
 * mood 4's. DRAFT: "Select a cut to see Astra's reason", "Astra on …:", "Show the idea as
 * typed" and "Show what Astra kept".
 */

/** Pen speed, in ems of the struck text per second. */
const PEN = 58;

/** The tokens in runs that must stay on one line: a word and any punctuation glued to it. */
const GROUPS = TOKENS.reduce<(typeof TOKENS)[number][][]>((runs, tok) => {
  if (tok.glue && runs.length) runs[runs.length - 1].push(tok);
  else runs.push([tok]);
  return runs;
}, []);

export function Edit({ replayIcon, asked }: { replayIcon?: ReactNode; asked: string }) {
  const root = useRef<HTMLDivElement>(null);
  const tl = useRef<gsap.core.Timeline | null>(null);
  const reduced = useReducedMotion();
  const [view, setView] = useState<"kept" | "typed">("kept");
  const [open, setOpen] = useState<number | null>(null);
  const openCut = CUTS.find((c) => c.id === open);

  useGsap(root, ({ m, reduced: still, root: card }) => {
    const el = card as HTMLElement;
    const all = <T extends Element = HTMLElement>(sel: string) => Array.from(el.querySelectorAll<T>(sel));
    const tokens = all("[data-t]");
    const words = all("[data-w]");
    const marks = all("[data-mark]");
    const typed = el.querySelector<HTMLElement>("[data-typed]");
    const sentence = el.querySelector<HTMLElement>("[data-sentence]");
    if (!typed || !sentence || tokens.length !== TOKENS.length || words.length !== KEPT_WORDS.length) return;

    // Each strike runs on into the space after its word, and each lime stroke on to the next
    // word, so a phrase reads as one line; at the end of a line they stop with the word.
    const fit = () => {
      tokens.forEach((t, i) => {
        const next = tokens[i + 1];
        const strike = t.querySelector<HTMLElement>("[data-strike]");
        if (!strike) return;
        const same = next && next.dataset.own === t.dataset.own && next.offsetTop === t.offsetTop;
        strike.style.setProperty("--run", same ? `${next.offsetLeft - (t.offsetLeft + t.offsetWidth)}px` : "0px");
      });
      words.forEach((w, i) => {
        const next = words[i + 1];
        const mark = w.querySelector<HTMLElement>("[data-mark]");
        if (!mark) return;
        const same = next && next.offsetTop === w.offsetTop;
        mark.style.setProperty("--run", same ? `${next.offsetLeft - (w.offsetLeft + w.offsetWidth)}px` : "0px");
      });
    };
    fit();
    const watch = new ResizeObserver(fit);
    watch.observe(typed);
    watch.observe(sentence);
    document.fonts?.ready.then(fit);

    if (still) return () => watch.disconnect();

    const css = getComputedStyle(el);
    const ink = css.getPropertyValue("--color-ink").trim();
    const ink3 = css.getPropertyValue("--color-ink-3").trim();
    const count = el.querySelector<HTMLElement>("[data-count]");
    const after = all("[data-after]");
    const byCut = (id: number) => tokens.filter((t) => t.dataset.own === String(id));
    const kept = KEPT_WORDS.map((w) => w.from.map((i) => tokens[i]));
    const sizeA = parseFloat(getComputedStyle(typed).fontSize) || 24;
    const sizeB = parseFloat(getComputedStyle(sentence).fontSize) || 32;

    // The starting picture: the idea as typed, nothing struck, nothing kept yet.
    const reset = () => {
      gsap.set(tokens, { autoAlpha: 1, color: ink });
      gsap.set(all("[data-strike]"), { scaleX: 0 });
      gsap.set(words, { autoAlpha: 0, x: 0, y: 0, scale: 1 });
      gsap.set(marks, { scaleX: 0 });
      gsap.set(after, { autoAlpha: 0, y: 0 });
      el.dataset.phase = "reading";
      if (count) count.textContent = "0";
    };
    reset();

    const t = gsap.timeline({ paused: true });

    t.call(
      () => {
        el.dataset.phase = "reading";
        if (count) count.textContent = "0";
      },
      undefined,
      0.001,
    );

    // 1. Strikes, phrase by phrase, at a steady pen speed.
    let end = 0;
    CUTS.forEach((cut, k) => {
      let at = STRIKE_AT[k];
      const toks = byCut(cut.id);
      toks.forEach((tok) => {
        const strike = tok.querySelector<HTMLElement>("[data-strike]");
        if (!strike) return;
        const d = Math.max(0.04, strike.offsetWidth / (PEN * sizeA));
        t.fromTo(strike, { scaleX: 0 }, { scaleX: 1, duration: d, ease: "none", immediateRender: false }, at);
        at += d;
      });
      t.fromTo(toks, { color: ink }, { color: ink3, duration: m.dur.base, ease: m.ease.standard, immediateRender: false }, STRIKE_AT[k] + 0.12);
      t.call(() => count && (count.textContent = String(CUT_SO_FAR[k])), undefined, STRIKE_AT[k] + 0.1);
      end = Math.max(end, at);
    });

    // 2. The struck words leave; the kept ones gather into one sentence and grow.
    const leave = end + 0.5;
    t.fromTo(
      tokens.filter((x) => x.dataset.own !== "0"),
      { autoAlpha: 1 },
      { autoAlpha: 0, duration: m.dur.base, ease: m.ease.exit, immediateRender: false },
      leave,
    );

    const glideAt = leave + m.dur.base * 0.55;
    const STAG = 0.045;
    const GLIDE = m.dur.scene;
    const TOTAL = GLIDE + STAG * (words.length - 1);
    const enter = gsap.parseEase(m.ease.enter);
    let deltas: { x: number; y: number; s: number }[] = [];
    const measure = () => {
      gsap.set(words, { x: 0, y: 0, scale: 1 });
      const sc = sizeA / sizeB;
      deltas = words.map((w, i) => {
        const a = kept[i][0].getBoundingClientRect();
        const b = w.getBoundingClientRect();
        return { x: a.left - b.left, y: a.top + a.height / 2 - (b.top + b.height / 2), s: sc };
      });
    };
    const glide = { p: 0 };
    const place = () => {
      words.forEach((w, i) => {
        const d = deltas[i];
        if (!d) return;
        const e = enter(Math.min(1, Math.max(0, (glide.p * TOTAL - i * STAG) / GLIDE)));
        gsap.set(w, { x: d.x * (1 - e), y: d.y * (1 - e), scale: d.s + (1 - d.s) * e });
      });
    };
    t.call(measure, undefined, glideAt - 0.002);
    t.fromTo(glide, { p: 0 }, { p: 1, duration: TOTAL, ease: "none", immediateRender: false, onStart: place, onUpdate: place }, glideAt);
    words.forEach((w, i) => {
      t.set(w, { autoAlpha: 1 }, glideAt + i * STAG);
      t.set(kept[i], { autoAlpha: 0 }, glideAt + i * STAG);
    });

    // 3. The lime stroke, drawn left to right like a pen (DESIGN.md, Micro-interactions).
    let at = glideAt + TOTAL * 0.72;
    marks.forEach((mark) => {
      const d = Math.max(0.05, mark.offsetWidth / (PEN * sizeB));
      t.fromTo(mark, { scaleX: 0 }, { scaleX: 1, duration: d, ease: "none", immediateRender: false }, at);
      at += d;
    });

    // 4. The cuts, and what Astra says about each.
    t.fromTo(
      after,
      { autoAlpha: 0, y: m.rise / 2 },
      { autoAlpha: 1, y: 0, duration: m.dur.slow, ease: m.ease.enter, stagger: m.stagger, immediateRender: false },
      glideAt + TOTAL * 0.85,
    );
    t.call(() => (el.dataset.phase = "done"), undefined, at + 0.05);

    tl.current = t;
    const trigger = ScrollTrigger.create({ trigger: el, start: "top 60%", once: true, onEnter: () => t.play(0) });

    return () => {
      watch.disconnect();
      trigger.kill();
      t.kill();
      tl.current = null;
      gsap.set([...tokens, ...words, ...marks, ...after, ...all("[data-strike]")], { clearProps: "all" });
      el.dataset.phase = "done";
      if (count) count.textContent = String(WORDS_CUT);
    };
  });

  const replay = () => {
    if (reduced) {
      setView((v) => (v === "kept" ? "typed" : "kept"));
      return;
    }
    setOpen(null);
    tl.current?.restart();
  };

  return (
    <div ref={root} className={s.card} data-phase="done">
      <div className={s.head}>
        <div className={s.headText}>
          <span className={s.kicker}>Verdicts</span>
          <span className={s.status} aria-hidden>
            <i className={s.dot} />
            <span className={s.reading}>
              Astra is reading. <span data-count>{WORDS_CUT}</span> words cut
            </span>
            <span className={s.done}>Astra cut {WORDS_CUT} words</span>
          </span>
        </div>
        <span className={cx(ds.tag, ds.tagExample)}>Sample run on an example idea</span>
      </div>

      <p className={l.srOnly}>
        The idea as a founder typed it: “{IDEA_TEXT}” Astra cut {WORDS_CUT} words and kept one sentence.
      </p>

      <div className={s.stage} data-view={view}>
        <p className={s.typed} data-typed aria-hidden>
          {GROUPS.map((group, g) => (
            <Fragment key={group[0].i}>
              {g === 0 ? null : " "}
              {/* A word and the punctuation glued to it never part at a line end. */}
              <span className={s.group}>
                {group.map((tok) => (
                  <span key={tok.i} className={s.token} data-t data-own={tok.own}>
                    {tok.text}
                    {tok.own !== 0 && <i className={s.strike} data-strike />}
                  </span>
                ))}
              </span>
            </Fragment>
          ))}
        </p>

        <div className={s.kept}>
          <p className={s.sentence} data-sentence>
            <span className={l.srOnly}>Kept: {KEPT_TEXT}</span>
            {KEPT_WORDS.map((w, i) => (
              <Fragment key={`${i}-${w.text}`}>
                {i === 0 ? null : " "}
                <span className={s.word} data-w aria-hidden>
                  <i className={s.mark} data-mark />
                  <span className={s.wordText}>{w.text}</span>
                </span>
              </Fragment>
            ))}
          </p>

          <div className={s.cuts}>
            <span className={s.cutsLabel} data-after>
              Cut by Astra
            </span>
            <ul className={s.pills} aria-label="What Astra cut. Select one to see why.">
              {CUTS.map((c) => (
                <li key={c.id} data-after>
                  <button type="button" className={s.pill} aria-pressed={open === c.id} onClick={() => setOpen((o) => (o === c.id ? null : c.id))}>
                    {c.verdict === "defer" ? (
                      <span className={ds.defer}>
                        <b>defer</b> {c.label}
                      </span>
                    ) : (
                      <span className={ds.kill}>
                        <b>kill</b> <s>{c.label}</s>
                      </span>
                    )}
                  </button>
                </li>
              ))}
            </ul>
            <p className={s.why} aria-live="polite" data-after>
              {openCut ? (
                <>
                  <span className={s.whyWho}>Astra on {openCut.label}:</span> {openCut.reason}
                </>
              ) : (
                "Select a cut to see Astra’s reason."
              )}
            </p>
          </div>
        </div>
      </div>

      <div className={s.foot}>
        <span className={s.asked}>Asked {asked}</span>
        <button type="button" className={cx(ds.btn, ds.quiet, ds.size36, s.replay)} onClick={replay}>
          {replayIcon}
          <span>{reduced ? (view === "kept" ? "Show the idea as typed" : "Show what Astra kept") : "Watch the edit again"}</span>
        </button>
      </div>
    </div>
  );
}
