"use client";

import { useEffect, useMemo, useRef, useState, type CSSProperties, type FormEvent } from "react";
import ds from "../../_ds/ds.module.css";
import { EXAMPLE_IDEAS, startUrl } from "../_config/site";
import { cx, goToHash } from "../_lib/dom";
import { useLanding } from "../_lib/store";
import l from "../landing.module.css";
import { Reel } from "./Reel";
import s from "./Hero.module.css";

/*
 * Hero, direction A: "The slot". The brand's signature line set very large, with one
 * window cut into it. The window is a reel of the real products founders have built,
 * so the line reads "Build [this, this, this] anything." The prompt bar is the way in.
 *
 * Not the kit's on-hold noon-split hero (no split, no line, no card on indigo), and
 * none of mood 3's parts.
 *
 * The headline is in the first HTML and animates with CSS, so it never waits on
 * scripts, video or the showcase feed.
 */

/** Names shown before the feed answers, and if it never does: the live showcases on 9 Dec 2026. */
const KNOWN_SHOWCASES = ["SafeGuard Lanyard", "InsightLink Navigator", "PledgeConnect Events"];

export function Hero() {
  const { feed, seed } = useLanding();
  const [value, setValue] = useState("");
  const [active, setActive] = useState(0);
  const input = useRef<HTMLInputElement>(null);

  const items = feed.showcases.length ? feed.showcases : null;
  const names = useMemo(() => (items ? items.map((x) => x.name) : KNOWN_SHOWCASES), [items]);
  const pictures = useMemo(() => (items ? items.map((x) => x.preview_image_url ?? null) : []), [items]);
  const current = items?.[active] ?? null;

  // "Fork & start this project" in a showcase hands its idea to the prompt.
  const [seenSeed, setSeenSeed] = useState(0);
  if (seed && seed.at !== seenSeed) {
    setSeenSeed(seed.at);
    setValue(seed.text);
  }
  useEffect(() => {
    if (seenSeed) input.current?.focus({ preventScroll: true });
  }, [seenSeed]);

  const submit = (e: FormEvent) => {
    e.preventDefault();
    const text = value.trim();
    if (!text) {
      input.current?.focus();
      return;
    }
    // Astra's chat lives in the app; its landing opens the chat with this sentence already sent.
    window.location.assign(startUrl(text));
  };

  return (
    <section id="top" className={cx(s.hero, ds.dawn)} string="progress" string-id="hero" string-enter-el="top" string-enter-vp="top" string-exit-el="bottom" string-exit-vp="top">
      <div className={ds.grain} aria-hidden />
      <div className={cx(l.wrap, s.inner)}>
        <div className={s.copy}>
          <h1 className={cx(l.hero, s.title)} aria-label="Build anything.">
            <span className={l.mask} aria-hidden>
              <span className={cx(l.maskIn, s.rise)} style={{ "--i": 0 } as CSSProperties}>
                Build
                <span className={s.slot} data-ready={pictures.some(Boolean)}>
                  <span className={s.slotTrack} style={{ "--active": active, "--count": Math.max(1, pictures.length) } as CSSProperties}>
                    {pictures.map((src, i) =>
                      src ? (
                        // The picture comes from the API at run time; it is never copied into this app.
                        // eslint-disable-next-line @next/next/no-img-element
                        <img key={i} className={s.slotImg} src={src} alt="" loading={i === 0 ? "eager" : "lazy"} decoding="async" />
                      ) : (
                        <span key={i} className={s.slotImg} />
                      ),
                    )}
                  </span>
                </span>
              </span>
            </span>
            <span className={l.mask} aria-hidden>
              <span className={cx(l.maskIn, s.rise)} style={{ "--i": 1 } as CSSProperties}>
                anything.
              </span>
            </span>
          </h1>

          <div className={cx(s.below, s.fade)} style={{ "--i": 3 } as CSSProperties}>
            <p className={cx(l.lead, s.lead)}>
              Know your idea, before you build.
              <span className={s.pillars}>Validate ideas. Launch your MVP. Get pilot users.</span>
            </p>

            <form className={s.form} onSubmit={submit}>
              <div className={cx(ds.prompt, s.prompt)}>
                <label htmlFor="hero-idea" className={l.srOnly}>
                  Describe your business idea
                </label>
                <input
                  id="hero-idea"
                  ref={input}
                  className={ds.promptInput}
                  value={value}
                  onChange={(e) => setValue(e.target.value)}
                  placeholder="Describe your business idea…"
                  autoComplete="off"
                  maxLength={1500}
                  enterKeyHint="go"
                />
                <button type="submit" className={ds.send} aria-label="Start with this idea">
                  <svg width="20" height="20" viewBox="0 0 20 20" fill="none" aria-hidden>
                    <path d="M4 10h12M11 5l5 5-5 5" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" />
                  </svg>
                </button>
              </div>
              <p className={cx(ds.promptNote, s.note)}>No account needed. An idea is all you need.</p>
              <ul className={s.ideas} aria-label="Example ideas">
                {EXAMPLE_IDEAS.map((idea) => (
                  <li key={idea}>
                    <button
                      type="button"
                      className={s.idea}
                      onClick={() => {
                        setValue(idea);
                        input.current?.focus();
                      }}
                    >
                      {idea}
                    </button>
                  </li>
                ))}
              </ul>
            </form>
          </div>
        </div>

        <div className={cx(s.proof, s.fade)} style={{ "--i": 5 } as CSSProperties}>
          <span className={s.proofLabel}>Built with Meridian</span>
          <Reel className={s.proofReel} entries={names} label={`Built with Meridian: ${names.join(", ")}.`} onSettle={(_, i) => setActive(i)} />
          <span className={s.proofEnd}>
            {current && <span className={cx(ds.tag, ds.tagStatus)}>{current.stage}</span>}
          <a href="#showcases" className={s.proofAll} onClick={goToHash}>
            All showcases
            <svg width="16" height="16" viewBox="0 0 16 16" fill="none" aria-hidden>
              <path d="M3 8h10M9 4l4 4-4 4" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round" />
            </svg>
          </a>
          </span>
        </div>
      </div>
    </section>
  );
}
