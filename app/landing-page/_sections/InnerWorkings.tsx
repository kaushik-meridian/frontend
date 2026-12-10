"use client";

import { useEffect, useEffectEvent, useRef, useState, type CSSProperties, type KeyboardEvent } from "react";
import ds from "../../_ds/ds.module.css";
import { CLIPS, type Clip } from "../_config/videos";
import { cx } from "../_lib/dom";
import { scrollToY } from "../_lib/smooth";
import { gsap, motion, SplitText, type ScrollTrigger } from "../_lib/motion";
import { useGsap, useReducedMotion } from "../_lib/useGsap";
import l from "../landing.module.css";
import s from "./InnerWorkings.module.css";
import { Prompt, ScreenChip, useArrival, usePair, W } from "./pair/Pair";

/*
 * Inner workings: the product at work, told through the clips in _config/videos.ts.
 *
 * A theatre on the page's one indigo field. On a desktop it pins for about one screen of
 * scroll while the screen grows from a card under the headline to full bleed (one transform,
 * so the whole picture shows at every size), then the chapter card and the controls come up.
 * The clips are screen recordings, so they are never enlarged past their own size: the screen
 * is the kit's deep indigo, and the picture sits in it with its edges feathered.
 * Below 1024px nothing pins: the screen grows from an inset card to the edges as it scrolls
 * in (StringTune progress). An episode rail sits under the theatre.
 *
 * One clip plays at a time, muted and inline, only while the screen can be seen and the tab
 * is open. When it ends the next chapter starts, crossfading on the new clip's first frame.
 * Under reduced motion nothing plays by itself, nothing pins and every change is a cut:
 * the poster shows with a play button. A clip whose file is missing shows a designed slate.
 */

/** How long a slate (a clip with no file) holds before the next chapter, in ms. */
const SLATE_MS = 6000;
/** The longest the screen waits for a new clip's first frame before showing it anyway, in ms. */
const READY_MS = 1500;
/** Pin progress after which the chapter card and controls show. */
const CHROME_AT = 0.78;

type How = "auto" | "user";
type Ground = "indigo" | "haze";

const pad = (n: number) => String(n).padStart(2, "0");
const clock = (sec?: number) => {
  if (!sec || !Number.isFinite(sec)) return "";
  const t = Math.round(sec);
  return `${Math.floor(t / 60)}:${pad(t % 60)}`;
};

/** Neighbouring clips that share a group, as runs: [{ label, from, count }]. */
function groupsOf(clips: Clip[]) {
  const runs: { label: string; from: number; count: number }[] = [];
  clips.forEach((c, i) => {
    const last = runs.at(-1);
    if (c.group && last && last.label === c.group && last.from + last.count === i) last.count += 1;
    else if (c.group) runs.push({ label: c.group, from: i, count: 1 });
  });
  return runs;
}

type Props = { clips?: Clip[]; ground?: Ground };

/** The section. An empty manifest renders nothing rather than a broken player. */
export function InnerWorkings({ clips = CLIPS, ground = "indigo" }: Props) {
  if (!clips.length) return null;
  return <Theatre clips={clips} ground={ground} />;
}

function Theatre({ clips, ground }: Required<Props>) {
  const root = useRef<HTMLElement>(null);
  const screen = useRef<HTMLDivElement>(null);
  const cards = useRef<HTMLDivElement>(null);
  const video = useRef<HTMLVideoElement>(null);
  const rail = useRef<HTMLOListElement>(null);
  const heading = useRef<HTMLHeadingElement>(null);
  const pinned = useRef<ScrollTrigger | null>(null);

  const reduced = useReducedMotion();
  // The idea and the product it became, set into the heading; they are dealt in with its words.
  const pair = usePair(heading);
  useArrival(heading, pair.arrived, "top 85%");
  const [index, setIndex] = useState(0);
  /** The chapter fading out underneath, during a crossfade. */
  const [prev, setPrev] = useState<number | null>(null);
  /** Whether the current layer may show: false while a new clip waits for its first frame. */
  const [ready, setReady] = useState(true);
  const [onScreen, setOnScreen] = useState(false);
  const [hidden, setHidden] = useState(false);
  const [playing, setPlaying] = useState(false);
  /** Under reduced motion the visitor starts playback. */
  const [asked, setAsked] = useState(false);
  /** The visitor paused. */
  const [held, setHeld] = useState(false);
  /** False while the screen is still growing on a desktop. */
  const [chrome, setChrome] = useState(true);
  const [missing, setMissing] = useState<Record<string, boolean>>({});
  const [lengths, setLengths] = useState<Record<string, number>>({});
  /** Read out for the visitor's own changes only, never for the autoplay. */
  const [said, setSaid] = useState("");

  const n = clips.length;
  const clip = clips[index];
  const isMissing = (c: Clip) => !c.src || !!missing[c.id];
  const noFile = isMissing(clip);
  const canRun = onScreen && !hidden;
  const wantsPlay = canRun && !noFile && (reduced ? asked : !held);
  /** Chapters move on by themselves. */
  const autoRun = canRun && !reduced && !held;
  const next = clips[(index + 1) % n];
  const layers = prev !== null && prev !== index ? [prev, index] : [index];

  const go = (to: number, how: How) => {
    const i = ((to % n) + n) % n;
    if (i === index) return;
    const target = clips[i];
    // The new layer waits for its first real frame only if it is about to play by itself
    // (the posters are not the first frames, so fading through one would flash).
    const willPlay = canRun && !isMissing(target) && !reduced && (how === "user" || !held);
    video.current?.pause();
    setPrev(index);
    setIndex(i);
    setReady(!willPlay);
    root.current?.style.setProperty("--p", "0");
    if (reduced) setAsked(false);
    if (how === "user") {
      setHeld(false);
      setSaid(target.stage ? `Stage ${target.stage} of ${n}: ${target.title}` : target.title);
    }
  };

  const toggle = () => {
    const v = video.current;
    if (playing) {
      setHeld(true);
      setAsked(false);
      v?.pause();
    } else {
      setHeld(false);
      setAsked(true);
      v?.play().catch(() => {});
    }
  };

  // Plays only while the screen can be seen.
  useEffect(() => {
    const el = screen.current;
    if (!el) return;
    const io = new IntersectionObserver(([e]) => setOnScreen(e.isIntersecting), { threshold: 0.2 });
    io.observe(el);
    return () => io.disconnect();
  }, []);

  // And never in a tab nobody is looking at.
  useEffect(() => {
    const sync = () => setHidden(document.hidden);
    document.addEventListener("visibilitychange", sync);
    return () => document.removeEventListener("visibilitychange", sync);
  }, []);

  // Only the clip on the screen ever plays.
  useEffect(() => {
    const v = video.current;
    if (!v) return;
    if (wantsPlay) v.play().catch(() => {});
    else v.pause();
  }, [wantsPlay, index]);

  // Progress, written straight to a CSS variable each frame: the rail and the line read it.
  useEffect(() => {
    if (!playing) return;
    let raf = 0;
    const tick = () => {
      const v = video.current;
      if (v && v.duration) root.current?.style.setProperty("--p", (v.currentTime / v.duration).toFixed(4));
      raf = requestAnimationFrame(tick);
    };
    raf = requestAnimationFrame(tick);
    return () => cancelAnimationFrame(raf);
  }, [playing, index]);

  // A slate holds for a few seconds, with its own progress, then the next chapter starts.
  const slateDone = useEffectEvent(() => go(index + 1, "auto"));
  useEffect(() => {
    if (!noFile || !autoRun || n < 2) return;
    const el = root.current;
    const start = performance.now();
    let raf = 0;
    const tick = (t: number) => {
      const p = Math.min(1, (t - start) / SLATE_MS);
      el?.style.setProperty("--p", p.toFixed(4));
      if (p >= 1) slateDone();
      else raf = requestAnimationFrame(tick);
    };
    raf = requestAnimationFrame(tick);
    return () => cancelAnimationFrame(raf);
  }, [noFile, autoRun, index, n]);

  // A new clip that never reports its first frame still shows, on its poster.
  useEffect(() => {
    if (ready) return;
    const t = window.setTimeout(() => setReady(true), READY_MS);
    return () => window.clearTimeout(t);
  }, [ready, index]);

  // Once the new layer is in, the old one goes.
  useEffect(() => {
    if (prev === null || !(ready || noFile)) return;
    const t = window.setTimeout(() => setPrev(null), reduced ? 0 : motion().dur.scene * 1000);
    return () => window.clearTimeout(t);
  }, [prev, ready, noFile, reduced]);

  // Keep the chosen chapter in view on the rail (it scrolls sideways below 1024px).
  useEffect(() => {
    const list = rail.current;
    const item = list?.children[index] as HTMLElement | undefined;
    if (!list || !item || list.scrollWidth <= list.clientWidth) return;
    list.scrollTo({ left: item.offsetLeft - list.offsetLeft, behavior: reduced ? "auto" : "smooth" });
  }, [index, reduced]);

  // The headline rises out of its mask; on a desktop the theatre pins and the screen grows.
  useGsap(root, ({ m, reduced: calm, root: el }) => {
    if (calm) return;
    // Either set can be empty (the rail is out for now): GSAP warns on a tween with no targets.
    const rise = el.querySelectorAll("[data-rise]");
    if (rise.length)
      gsap.from(rise, {
        y: m.rise,
        autoAlpha: 0,
        duration: m.dur.slow,
        ease: m.ease.enter,
        stagger: m.stagger,
        scrollTrigger: { trigger: el, start: "top 85%", once: true },
      });
    const railWrap = el.querySelector("[data-rail-wrap]");
    const railIn = el.querySelectorAll("[data-rail-in]");
    if (railWrap && railIn.length)
      gsap.from(railIn, {
        y: m.rise,
        autoAlpha: 0,
        duration: m.dur.slow,
        ease: m.ease.enter,
        stagger: m.stagger,
        scrollTrigger: { trigger: railWrap, start: "top 88%", once: true },
      });

    const mm = gsap.matchMedia();
    mm.add("(min-width: 1024px)", () => {
      const theatre = el.querySelector<HTMLElement>("[data-theatre]");
      const slot = el.querySelector<HTMLElement>("[data-slot]");
      const head = el.querySelector<HTMLElement>("[data-head]");
      const stage = screen.current;
      if (!theatre || !slot || !head || !stage) return;
      el.setAttribute("data-mode", "pin");

      // The card is the whole screen, scaled to fit the slot under the headline and moved into it.
      // Inside it the picture fills the card's height (--k) until the screen opens.
      const radius = parseFloat(getComputedStyle(el).getPropertyValue("--radius-xl")) || 26;
      const fit = () => {
        const t = theatre.getBoundingClientRect();
        const r = slot.getBoundingClientRect();
        const layer = stage.querySelector<HTMLElement>("[data-current]");
        if (layer?.offsetHeight) theatre.style.setProperty("--k", (t.height / layer.offsetHeight).toFixed(4));
        const scale = Math.min(r.height / t.height, r.width / t.width);
        return { scale, y: r.top + r.height / 2 - (t.top + t.height / 2) };
      };

      let shown: boolean | null = null;
      const show = (v: boolean) => {
        if (v === shown) return;
        shown = v;
        setChrome(v);
      };
      show(false);

      const tl = gsap.timeline({
        scrollTrigger: {
          trigger: theatre,
          start: "top top",
          end: () => `+=${Math.round(window.innerHeight * 0.95)}`,
          pin: true,
          scrub: 0.6,
          anticipatePin: 1,
          invalidateOnRefresh: true,
          onUpdate: (self) => show(self.progress > CHROME_AT),
          onRefresh: (self) => show(self.progress > CHROME_AT),
        },
      });
      // The grow is scrubbed: the visitor's scroll is its easing, so it maps evenly onto the
      // distance (the kit's curves are for timed moves; on a scrub they would spend the whole
      // grow in the first few wheel turns). scrub: 0.6 softens it. Then a short hold.
      tl.fromTo(
        stage,
        { scale: () => fit().scale, y: () => fit().y, "--r": () => `${radius / fit().scale}px` },
        { scale: 1, y: 0, "--r": "0px", duration: 0.72, ease: "none" },
        0,
      )
        .fromTo(theatre, { "--open": 0 }, { "--open": 1, duration: 0.72, ease: "none" }, 0)
        // Opacity, not visibility: the headline stays in the accessibility tree.
        .to(head, { opacity: 0, y: -m.rise * 2, duration: 0.4, ease: m.ease.standard }, 0)
        .to({}, { duration: 0.28 });
      pinned.current = tl.scrollTrigger ?? null;

      return () => {
        pinned.current = null;
        el.removeAttribute("data-mode");
        theatre.style.removeProperty("--k");
        setChrome(true);
      };
    });
    return () => mm.revert();
  });

  // Each chapter's title rises word by word out of its mask, and its lines follow.
  useGsap(
    cards,
    ({ m, reduced: calm, root: el }) => {
      if (calm || !chrome) return;
      const card = el.querySelector<HTMLElement>('[data-card="now"]');
      const title = card?.querySelector<HTMLElement>("[data-title]");
      if (!card || !title) return;
      const split = SplitText.create(title, { type: "words", mask: "words", wordsClass: "iw-word" });
      gsap.from(split.words, { yPercent: 115, duration: m.dur.scene, ease: m.ease.enter, stagger: m.stagger * 0.75 });
      gsap.from(card.querySelectorAll("[data-fade]"), {
        y: m.rise / 2,
        autoAlpha: 0,
        duration: m.dur.slow,
        ease: m.ease.enter,
        stagger: m.stagger,
        delay: m.dur.fast,
      });
    },
    [index, chrome],
  );

  // A keyboard visitor who tabs into the controls before the screen has grown is taken to it.
  const reveal = () => {
    const st = pinned.current;
    if (!st || chrome) return;
    scrollToY(Math.round(st.start + (st.end - st.start) * (CHROME_AT + 0.1)), { immediate: true });
  };

  // A chapter picked on the rail with the pointer is brought into view to be watched: the open
  // screen on a desktop, the screen's top below the header elsewhere. Keyboard roving stays put.
  const watch = () => {
    const el = screen.current;
    if (!el) return;
    const box = el.getBoundingClientRect();
    const seen = Math.max(0, Math.min(box.bottom, window.innerHeight) - Math.max(box.top, 0)) / Math.min(box.height, window.innerHeight);
    if (seen > 0.6) return;
    const st = pinned.current;
    const header = parseFloat(getComputedStyle(el).getPropertyValue("--l-header")) || 0;
    const top = st ? st.start + (st.end - st.start) * (CHROME_AT + 0.1) : box.top + window.scrollY - header;
    scrollToY(Math.round(top), { immediate: reduced });
  };

  const onScreenKey = (e: KeyboardEvent<HTMLDivElement>) => {
    if (e.key === "ArrowRight") go(index + 1, "user");
    else if (e.key === "ArrowLeft") go(index - 1, "user");
    else if (e.key === "k" || e.key === "K") toggle();
    else return;
    e.preventDefault();
  };

  const onRailKey = (e: KeyboardEvent<HTMLOListElement>) => {
    let to: number;
    if (e.key === "ArrowRight" || e.key === "ArrowDown") to = index + 1;
    else if (e.key === "ArrowLeft" || e.key === "ArrowUp") to = index - 1;
    else if (e.key === "Home") to = 0;
    else if (e.key === "End") to = n - 1;
    else return;
    e.preventDefault();
    const i = ((to % n) + n) % n;
    go(i, "user");
    requestAnimationFrame(() => rail.current?.querySelectorAll<HTMLButtonElement>("button")[i]?.focus());
  };

  const groups = groupsOf(clips);
  const showPoster = !noFile && !playing && (reduced || held);

  return (
    <section
      id="how"
      ref={root}
      className={cx(l.section, s.section)}
      aria-labelledby="how-title"
      data-ground={ground}
      data-chrome={chrome ? "on" : "off"}
      string="progress"
      string-id="how"
      string-key="--enter"
      string-exit-el="top"
      string-exit-vp="top"
    >
      <div className={cx(s.field, ground === "haze" ? ds.haze : ds.noon)} aria-hidden>
        {ground === "indigo" && <div className={ds.grain} />}
      </div>

      <div className={s.theatre} data-theatre>
        <header className={cx(l.wrap, s.head)} data-head>
          
          {/* The heading carries the two things the loop joins (the client's pin 22; pair/Pair.tsx):
              the prompt before "idea", a launched product's screen before "revenue". It took over
              from the separate "What we do" statement on 10 December 2026. Copy: LINES.oneLoop. */}
          <h2 ref={heading} id="how-title" className={cx(l.lg, s.title, s.loop)} data-statement>
            <W>One</W> <W>loop,</W> <Prompt pair={pair} className={s.loopPrompt} /> <W>idea</W> <br className={s.loopBreak} />
            <W>to</W> <ScreenChip pair={pair} className={s.loopChip} /> <W>revenue.</W>
          </h2>
        </header>

        <div className={cx(l.wrap, s.slotWrap)} aria-hidden>
          <div className={s.slot} data-slot />
        </div>

        <div
          ref={screen}
          className={s.screen}
          role="group"
          aria-roledescription="player"
          aria-label="Meridian at work, stage by stage"
          onKeyDown={onScreenKey}
        >
          <div
            className={s.media}
            string="progress"
            string-id="how-screen"
            string-key="--grow"
            string-enter-el="top"
            string-enter-vp="bottom"
            string-exit-el="bottom"
            string-exit-vp="bottom"
          >
            {layers.map((i) => {
              const c = clips[i];
              const current = i === index;
              const gone = isMissing(c);
              return (
                <div
                  key={c.id}
                  className={s.layer}
                  style={{ "--aspect": c.aspect ?? 4 / 3 } as CSSProperties}
                  data-current={current}
                  data-fresh={current && layers.length > 1}
                  data-ready={!current || ready || gone}
                >
                  {gone ? (
                    <Slate clip={c} />
                  ) : (
                    <video
                      ref={current ? video : undefined}
                      className={s.video}
                      style={c.focus ? { objectPosition: c.focus } : undefined}
                      src={c.src}
                      poster={c.poster}
                      muted
                      playsInline
                      preload="metadata"
                      loop={c.loop}
                      aria-label={`${c.title}: a screen recording of Meridian`}
                      onPlaying={
                        current
                          ? () => {
                              setPlaying(true);
                              setReady(true);
                            }
                          : undefined
                      }
                      onPause={current ? () => setPlaying(false) : undefined}
                      onEnded={current && !c.loop ? () => go(index + 1, "auto") : undefined}
                      onLoadedMetadata={(e) => {
                        const d = e.currentTarget.duration;
                        if (Number.isFinite(d)) setLengths((x) => (x[c.id] === d ? x : { ...x, [c.id]: d }));
                      }}
                      onError={() => setMissing((x) => ({ ...x, [c.id]: true }))}
                    >
                      {c.captions && <track kind="captions" src={c.captions} srcLang="en" label="English" default />}
                    </video>
                  )}
                </div>
              );
            })}
            {showPoster && (
              <button type="button" className={s.bigPlay} onClick={toggle} aria-label={`Play: ${clip.title}`}>
                <PlayIcon />
                <span>Play</span>
              </button>
            )}
          </div>

          <div className={s.chrome} onFocus={reveal}>
            <div className={cx(l.wrap, s.chromeIn)}>
              <div ref={cards} className={s.cards}>
                {layers.map((i) => {
                  const c = clips[i];
                  const now = i === index;
                  return (
                    <div key={c.id} className={s.card} data-card={now ? "now" : "was"} aria-hidden={!now || undefined}>
                      {c.stage && (
                        <p className={s.stage} data-fade>
                          Stage {c.stage} of {n}
                        </p>
                      )}
                      <h3 className={cx(l.md, s.cardTitle)} data-title>
                        {c.title}
                      </h3>
                      <p className={s.cardCaption} data-fade>
                        {c.caption}
                      </p>
                    </div>
                  );
                })}
              </div>

              <div className={s.controls}>
                {n > 1 && (
                  <button type="button" className={s.next} onClick={() => go(index + 1, "user")} aria-label={`Next stage: ${next.title}`}>
                    <span>
                      <span className={s.nextWord}>Next:</span> {next.title}
                    </span>
                    <svg width="20" height="20" viewBox="0 0 20 20" aria-hidden>
                      <path d="M4 10h11M11 5.5 15.5 10 11 14.5" fill="none" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round" />
                    </svg>
                  </button>
                )}
                {!noFile && (
                  <button type="button" className={s.toggle} onClick={toggle} aria-label={playing ? `Pause: ${clip.title}` : `Play: ${clip.title}`}>
                    {playing ? <PauseIcon /> : <PlayIcon />}
                  </button>
                )}
              </div>

              {/* Every stage, inside the theatre: where the clip is in the loop, and one press to any other.
                  It took over from the rail under the theatre (10 Dec 2026): scrolling down to that rail took
                  the screen out of view, so the stages and the picture were never seen together. */}
              <ol ref={rail} className={s.bar} style={{ "--n": n } as CSSProperties} aria-label="The stages, in order" onKeyDown={onRailKey}>
                {clips.map((c, i) => (
                  <li key={c.id}>
                    <button
                      type="button"
                      className={s.seg}
                      data-state={i < index ? "done" : i === index ? "now" : "next"}
                      aria-current={i === index ? "true" : undefined}
                      aria-label={c.stage ? `Stage ${c.stage}: ${c.title}` : c.title}
                      tabIndex={i === index ? 0 : -1}
                      onClick={() => go(i, "user")}
                    >
                      <span className={s.segTrack}>
                        <span className={s.segFill} />
                      </span>
                      <span className={s.segLabel}>
                        <span className={s.segNum}>{c.stage ? pad(c.stage) : "·"}</span>
                        <span className={s.segName}>{c.title}</span>
                      </span>
                    </button>
                  </li>
                ))}
              </ol>
            </div>
          </div>
        </div>
      </div>

      {/* <div className={cx(l.wrap, s.railWrap)} data-rail-wrap>
        
        {groups.length > 0 && (
          <div className={s.groups} style={{ "--n": n } as CSSProperties} aria-hidden data-rail-in>
            {groups.map((g) => (
              <span key={`${g.label}-${g.from}`} className={s.group} style={{ gridColumn: `${g.from + 1} / span ${g.count}` }}>
                {g.label}
              </span>
            ))}
          </div>
        )}
        <ol ref={rail} className={s.rail} style={{ "--n": n } as CSSProperties} aria-label="The seven stages" onKeyDown={onRailKey}>
          {clips.map((c, i) => {
            const state = i < index ? "done" : i === index ? "now" : "next";
            const starts = groups.find((g) => g.from === i);
            const length = lengths[c.id] ?? c.duration;
            return (
              <li key={c.id} className={s.item} data-rail-in>
                {groups.length > 0 && (
                  <span className={s.groupInline} aria-hidden>
                    {starts?.label}
                  </span>
                )}
                <button
                  type="button"
                  className={s.chapter}
                  data-state={state}
                  aria-current={i === index ? "true" : undefined}
                  aria-label={c.stage ? `Stage ${c.stage}: ${c.title}` : c.title}
                  tabIndex={i === index ? 0 : -1}
                  onClick={(e) => {
                    go(i, "user");
                    if (e.detail > 0) watch();
                  }}
                >
                  <span className={s.thumb}>
                    {c.poster ? (
                      // eslint-disable-next-line @next/next/no-img-element
                      <img src={c.poster} alt="" loading="lazy" decoding="async" className={s.thumbImg} onError={(e) => (e.currentTarget.style.display = "none")} />
                    ) : (
                      <span className={cx(s.thumbSlate, ds.noon)}>{c.stage ? pad(c.stage) : ""}</span>
                    )}
                  </span>
                  <span className={s.track}>
                    <span className={s.trackFill} />
                  </span>
                  <span className={s.meta}>
                    <span>{c.stage ? pad(c.stage) : "·"}</span>
                    {length ? <span>{clock(length)}</span> : null}
                  </span>
                  <span className={s.name}>{c.title}</span>
                </button>
              </li>
            );
          })}
        </ol>
      </div> */}

      <p className={l.srOnly} aria-live="polite">
        {said}
      </p>
    </section>
  );
}

/** The designed state for a clip whose file is not there yet. */
function Slate({ clip }: { clip: Clip }) {
  return (
    <div className={cx(s.slate, ds.noon)}>
      {clip.poster && (
        // eslint-disable-next-line @next/next/no-img-element
        <img src={clip.poster} alt="" className={s.slateImg} onError={(e) => (e.currentTarget.style.display = "none")} />
      )}
      <div className={s.slateCard}>
        {clip.stage && <span className={cx(ds.numeral, s.slateNum)}>{pad(clip.stage)}</span>}
        <span className={s.slateNote}>This clip is on its way.</span>
      </div>
    </div>
  );
}

function PlayIcon() {
  return (
    <svg width="20" height="20" viewBox="0 0 20 20" aria-hidden>
      <path d="M6.5 4.2v11.6c0 .5.5.8.9.5l8.6-5.8a.6.6 0 0 0 0-1L7.4 3.7a.6.6 0 0 0-.9.5Z" fill="currentColor" />
    </svg>
  );
}

function PauseIcon() {
  return (
    <svg width="20" height="20" viewBox="0 0 20 20" aria-hidden>
      <rect x="5" y="4" width="3.4" height="12" rx="0.8" fill="currentColor" />
      <rect x="11.6" y="4" width="3.4" height="12" rx="0.8" fill="currentColor" />
    </svg>
  );
}
