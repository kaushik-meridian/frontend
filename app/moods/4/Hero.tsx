"use client";

import {
  Fragment,
  useCallback,
  useEffect,
  useLayoutEffect,
  useReducer,
  useRef,
  useState,
  useSyncExternalStore,
  type CSSProperties,
  type KeyboardEvent,
  type MouseEvent,
  type RefObject,
} from "react";
import { cn } from "@/lib/utils";
import { DITHER } from "./dither";
import {
  CUTS,
  CUT_SO_FAR,
  IDEA_TEXT,
  KEPT,
  KEPT_TEXT,
  PLACEHOLDER,
  TOTAL_WORDS,
  UNITS,
  WORDS_CUT,
  unfold,
  type Cut,
  type Verdict,
} from "./idea";
import { measure, type FragItem, type Layout } from "./rows";
import styles from "./page.module.css";

/* ------------------------------------------------------------------ */
/* The edit, as a small state machine                                   */
/* ------------------------------------------------------------------ */

/**
 * pre:   the idea as the browser first lays it out, waiting to be measured
 * edit:  phrases are struck and squeeze shut, one after another
 * still: reduced motion only: the struck paragraph, held for a moment
 * merge: what is left travels into one sentence
 * done:  the state the page rests in
 */
type Phase = "pre" | "edit" | "still" | "merge" | "done";
type Mode = "sample" | "write" | "sent";

type State = {
  phase: Phase;
  run: number;
  layout: Layout | null;
  struck: number;
  shut: number;
  mode: Mode;
};

type Action =
  | { type: "measured"; layout: Layout; still: boolean }
  | { type: "strike"; n: number }
  | { type: "shut"; n: number }
  | { type: "merge" }
  | { type: "done" }
  | { type: "replay" }
  | { type: "mode"; mode: Mode };

const START: State = {
  phase: "pre",
  run: 0,
  layout: null,
  struck: 0,
  shut: 0,
  mode: "sample",
};

function reducer(state: State, action: Action): State {
  switch (action.type) {
    case "measured":
      if (state.phase !== "pre") return state;
      return action.still
        ? { ...state, phase: "still", layout: action.layout, struck: CUTS.length }
        : { ...state, phase: "edit", layout: action.layout };
    case "strike":
      return state.phase === "edit" ? { ...state, struck: action.n } : state;
    case "shut":
      return state.phase === "edit" ? { ...state, shut: action.n } : state;
    case "merge":
      return state.phase === "edit" ? { ...state, phase: "merge" } : state;
    case "done":
      return { ...state, phase: "done" };
    case "replay":
      return { ...START, run: state.run + 1 };
    case "mode":
      return { ...state, phase: "done", mode: action.mode };
  }
}

/** When each phrase is struck, in ms from the start of the edit: a pause, a
 *  strike, two more in quick succession, a pause, and so on. */
const STRIKE_AT = [600, 1120, 1350, 1870, 2100, 2520];
/** How long the struck paragraph is left to be read: only the words that
 *  survive are still black. */
const HOLD_MS = 320;
/** Then the struck phrases squeeze shut, one hard on the heels of the last. */
const CASCADE_MS = 40;
const SQUEEZE_MS = 460;
/** Extra wait before a replay starts, while the paragraph fades back in. */
const REPLAY_LEAD = 420;
const MERGE_MS = 1500;
const STILL_MS = 2800;

const FLY = "cubic-bezier(0.62, 0, 0.12, 1)";
const SETTLE = "cubic-bezier(0.3, 1.28, 0.5, 1)";

function subscribeToMotion(onChange: () => void) {
  const query = window.matchMedia("(prefers-reduced-motion: reduce)");
  query.addEventListener("change", onChange);
  return () => query.removeEventListener("change", onChange);
}

function usePrefersReducedMotion() {
  return useSyncExternalStore(
    subscribeToMotion,
    () => window.matchMedia("(prefers-reduced-motion: reduce)").matches,
    () => false,
  );
}

/* ------------------------------------------------------------------ */
/* Hero                                                                 */
/* ------------------------------------------------------------------ */

export function Hero() {
  const reduced = usePrefersReducedMotion();
  const [state, dispatch] = useReducer(reducer, START);
  const [text, setText] = useState("");

  const heroRef = useRef<HTMLElement>(null);
  const paraRef = useRef<HTMLParagraphElement>(null);
  const inputRef = useRef<HTMLTextAreaElement>(null);
  const ctaRef = useRef<HTMLButtonElement>(null);

  // With reduced motion the first visit rests in the finished state.
  const phase: Phase =
    reduced && state.phase === "pre" && state.run === 0 ? "done" : state.phase;
  const { layout, struck, shut, mode, run } = state;

  // Measure the rows once the font is in, then start.
  useEffect(() => {
    if (phase !== "pre") return;
    let live = true;
    document.fonts.ready.then(() => {
      requestAnimationFrame(() => {
        if (!live || !paraRef.current) return;
        const measured = measure(paraRef.current);
        if (measured) {
          dispatch({ type: "measured", layout: measured, still: reduced });
        } else {
          dispatch({ type: "done" });
        }
      });
    });
    return () => {
      live = false;
    };
  }, [phase, run, reduced]);

  // The edit itself.
  useEffect(() => {
    if (phase !== "edit" || !layout) return;
    const timers: number[] = [];
    const at = (ms: number, action: Action) =>
      timers.push(window.setTimeout(() => dispatch(action), ms));
    const lead = run > 0 ? REPLAY_LEAD : 0;
    const n = CUTS.length;

    // First every strike, in an editor's rhythm...
    CUTS.forEach((_, k) => at(lead + STRIKE_AT[k], { type: "strike", n: k + 1 }));
    // ...a beat to read what is left, then the struck phrases squeeze shut...
    const squeeze = lead + STRIKE_AT[n - 1] + layout.strikeMs[n - 1] + HOLD_MS;
    CUTS.forEach((_, k) => at(squeeze + k * CASCADE_MS, { type: "shut", n: k + 1 }));
    // ...and what is left travels into one sentence.
    at(squeeze + (n - 1) * CASCADE_MS + SQUEEZE_MS + 30, { type: "merge" });

    return () => timers.forEach((t) => window.clearTimeout(t));
  }, [phase, layout, run]);

  useEffect(() => {
    if (phase !== "merge" && phase !== "still") return;
    const t = window.setTimeout(
      () => dispatch({ type: "done" }),
      phase === "merge" ? MERGE_MS : STILL_MS,
    );
    return () => window.clearTimeout(t);
  }, [phase]);

  // A resize mid-edit would leave the frozen rows wrong: go to the result.
  useEffect(() => {
    if (phase === "done") return;
    const width = window.innerWidth;
    const onResize = () => {
      if (window.innerWidth !== width) dispatch({ type: "done" });
    };
    window.addEventListener("resize", onResize);
    return () => window.removeEventListener("resize", onResize);
  }, [phase]);

  // What is left travels: each kept word and each pill starts where it stood
  // in the paragraph and moves to its place in the result.
  useLayoutEffect(() => {
    if (phase !== "merge") return;
    const hero = heroRef.current;
    if (!hero) return;
    const anims: Animation[] = [];
    const fly = (
      el: Element,
      frames: Keyframe[],
      options: KeyframeAnimationOptions,
    ) => {
      anims.push(el.animate(frames, { fill: "backwards", ...options }));
    };

    const kept = Array.from(
      hero.querySelectorAll<HTMLElement>("[data-kept]"),
    ).find((el) => el.offsetParent !== null);
    const from = hero.querySelectorAll<HTMLElement>("[data-keep]");
    const to = kept?.querySelectorAll<HTMLElement>("[data-k]");
    if (to && to.length === from.length) {
      to.forEach((el, k) => {
        const a = from[k].getBoundingClientRect();
        const b = el.getBoundingClientRect();
        const s = a.width / b.width;
        // Words that share a line leave together, so they keep their spacing
        // all the way; the full stop has furthest to come and lands last.
        const line = Number(el.closest<HTMLElement>("[data-line]")?.dataset.line ?? 0);
        const delay = line * 50 + (KEPT[k].punct ? 90 : 0);
        fly(
          el,
          [
            {
              transform: `translate(${a.left - b.left}px, ${a.top - b.top}px) scale(${s})`,
            },
            { transform: "translate(0px, 0px) scale(1)" },
          ],
          { duration: 800, delay, easing: FLY },
        );
      });
    }

    hero.querySelectorAll<HTMLElement>("[data-pillfrom]").forEach((src) => {
      const id = src.dataset.pillfrom;
      const el = hero.querySelector<HTMLElement>(`[data-cut="${id}"]`);
      const cap = src.querySelector<HTMLElement>("[data-cap]");
      if (!el || !cap) return;
      const a = cap.getBoundingClientRect();
      const b = el.getBoundingClientRect();
      const s = a.height / b.height;
      const closed = Math.max(0, b.width - a.width / s);
      const round = b.height / 2;
      const delay = 60 + Number(id) * 36;
      fly(
        el,
        [
          {
            transform: `translate(${a.left - b.left}px, ${a.top - b.top}px) scale(${s})`,
          },
          { transform: "translate(0px, 0px) scale(1)" },
        ],
        { duration: 760, delay, easing: SETTLE },
      );
      fly(
        el,
        [
          { clipPath: `inset(0px ${closed}px 0px 0px round ${round}px)` },
          { clipPath: `inset(0px 0px 0px 0px round ${round}px)` },
        ],
        { duration: 520, delay: delay + 380, easing: "cubic-bezier(0.22, 1, 0.36, 1)" },
      );
      const words = el.querySelector("[data-phrase]");
      if (words) {
        fly(words, [{ opacity: 0 }, { opacity: 1 }], {
          duration: 300,
          delay: delay + 460,
          easing: "linear",
        });
      }
    });

    return () => anims.forEach((a) => a.cancel());
  }, [phase]);

  /* ----- writing your own ----- */

  const openWriting = useCallback(() => {
    dispatch({ type: "mode", mode: "write" });
  }, []);

  const backToSample = useCallback(() => {
    dispatch({ type: "mode", mode: "sample" });
    ctaRef.current?.focus();
  }, []);

  const submit = useCallback(() => {
    if (text.trim()) dispatch({ type: "mode", mode: "sent" });
    else inputRef.current?.focus();
  }, [text]);

  const onCta = () => {
    if (mode === "sample") openWriting();
    else if (mode === "write") submit();
    else {
      dispatch({ type: "mode", mode: "write" });
      inputRef.current?.focus();
    }
  };

  useEffect(() => {
    if (mode === "write") inputRef.current?.focus();
  }, [mode]);

  const count = struck > 0 ? CUT_SO_FAR[struck - 1] : 0;
  const statusKind =
    mode === "write"
      ? "waiting"
      : mode === "sent"
        ? "handed"
        : phase === "merge" || phase === "done"
          ? "cut"
          : "reading";

  return (
    <section
      ref={heroRef}
      className={styles.hero}
      data-phase={phase}
      data-mode={mode}
      data-run={run}
      aria-labelledby="mood4-line"
      style={
        {
          "--d-pool": DITHER.pool,
          "--d-fade": DITHER.fadeLime,
          "--d-fade-short": DITHER.fadeLimeShort,
          "--d-fade-white": DITHER.fadeWhite,
          "--d-fade-white-short": DITHER.fadeWhiteShort,
          "--d-sheen": DITHER.sheen,
        } as CSSProperties
      }
    >
      <div className={styles.grid} aria-hidden />

      <header className={styles.nav}>
        <a href="#" className={styles.mark}>
          <span className={styles.markLine} aria-hidden />
          Meridian
        </a>
        <Status kind={statusKind} count={count} />
        <nav className={styles.links} aria-label="Meridian">
          <a href="#" className={styles.link}>
            How it works
          </a>
          <a href="#" className={styles.link}>
            Showcases
          </a>
          <a href="#" className={styles.start}>
            Start
          </a>
        </nav>
      </header>

      <div className={styles.stage}>
        <p className={styles.srOnly}>
          Sample run on an example idea. The idea as written: {IDEA_TEXT} Astra
          cuts {WORDS_CUT} of its {TOTAL_WORDS} words and keeps: {KEPT_TEXT}
        </p>

        <Idea
          paraRef={paraRef}
          layout={layout}
          struck={struck}
          shut={shut}
        />

        <div className={styles.final}>
          <div className={styles.keptBox}>
            <Kept variant="wide" />
            <Kept variant="narrow" />
            {mode !== "sample" && (
              <Field
                inputRef={inputRef}
                text={text}
                onText={setText}
                sent={mode === "sent"}
                onSubmit={submit}
                onBack={backToSample}
              />
            )}
          </div>
          <Cuts settling={phase === "merge"} />
        </div>
      </div>

      <div className={styles.foot}>
        <div>
          <h1 id="mood4-line" className={styles.tagline}>
            Know your idea, before you build.
          </h1>
          <p className={styles.sample}>
            {mode === "sample"
              ? "Sample run on an example idea."
              : "Nothing you type leaves this page."}
            {mode === "sample" && (
              <button
                type="button"
                className={styles.again}
                data-show={phase === "done"}
                onClick={() => dispatch({ type: "replay" })}
              >
                Watch the edit again
              </button>
            )}
          </p>
        </div>

        <div className={styles.act}>
          <div className={styles.asked}>
            <Discs />
            <p className={styles.askedText}>
              Asked in this sample run: real and synthetic customers
            </p>
          </div>
          <button
            ref={ctaRef}
            type="button"
            className={styles.cta}
            onClick={onCta}
          >
            Edit my idea
          </button>
        </div>
      </div>
    </section>
  );
}

/* ------------------------------------------------------------------ */
/* The status pill: a dot, and a count of the words cut                 */
/* ------------------------------------------------------------------ */

type StatusKind = "reading" | "cut" | "waiting" | "handed";

function Status({ kind, count }: { kind: StatusKind; count: number }) {
  const shown = useCountUp(count);
  return (
    <p className={styles.status} data-kind={kind} aria-hidden>
      <span className={styles.dot} />
      <span className={styles.swap} data-kind="reading" data-on={kind === "reading"}>
        <span>
          Astra is reading. <span className={styles.count}>{shown}</span> words
          cut
        </span>
      </span>
      <span className={styles.swap} data-kind="cut" data-on={kind === "cut"}>
        <span>Astra cut {WORDS_CUT} words</span>
      </span>
      <span className={styles.swap} data-kind="waiting" data-on={kind === "waiting"}>
        <span>Astra is waiting. 0 words cut</span>
      </span>
      <span className={styles.swap} data-kind="handed" data-on={kind === "handed"}>
        <span>Astra reads it from here</span>
      </span>
    </p>
  );
}

/** Steps a shown number toward its target, a word at a time. */
function useCountUp(target: number) {
  const [shown, setShown] = useState(target);
  useEffect(() => {
    const id = window.setInterval(() => {
      setShown((n) => {
        if (n === target) {
          window.clearInterval(id);
          return n;
        }
        return n < target ? n + 1 : target;
      });
    }, 34);
    return () => window.clearInterval(id);
  }, [target]);
  return shown;
}

/* ------------------------------------------------------------------ */
/* The idea                                                             */
/* ------------------------------------------------------------------ */

function Face({ verdict }: { verdict: Verdict }) {
  return (
    <span className={styles.faceIn}>
      <span className={styles.tag} data-v={verdict} />
      <span className={styles.verdict}>{verdict}</span>
    </span>
  );
}

function Idea({
  paraRef,
  layout,
  struck,
  shut,
}: {
  paraRef: RefObject<HTMLParagraphElement | null>;
  layout: Layout | null;
  struck: number;
  shut: number;
}) {
  if (!layout) {
    // As written: the browser breaks the lines, and we read them back.
    return (
      <p ref={paraRef} className={styles.idea} aria-hidden>
        {UNITS.map((unit, u) => (
          <Fragment key={unit[0].i}>
            {u > 0 && " "}
            <span className={styles.unit}>
              {unit.map((piece) => (
                <span key={piece.i} className={styles.pc} data-i={piece.i}>
                  {piece.text}
                </span>
              ))}
            </span>
          </Fragment>
        ))}
        <span className={cn(styles.face, styles.ruler)} data-ruler="kill" data-v="kill">
          <Face verdict="kill" />
        </span>
        <span className={cn(styles.face, styles.ruler)} data-ruler="defer" data-v="defer">
          <Face verdict="defer" />
        </span>
      </p>
    );
  }

  return (
    <p ref={paraRef} className={styles.idea} aria-hidden>
      {layout.rows.map((row, r) => (
        <span key={r} className={styles.row}>
          {row.map((item) => {
            if (item.kind === "word") {
              return (
                <span key={item.key} className={styles.pc} data-keep>
                  {item.piece.text}
                </span>
              );
            }
            if (item.kind === "space") {
              return (
                <span
                  key={item.key}
                  className={styles.sp}
                  data-gone={item.cut > 0 && shut >= item.cut}
                  style={{ width: item.width }}
                >
                  {" "}
                </span>
              );
            }
            return (
              <Frag
                key={item.key}
                item={item}
                state={
                  shut >= item.cut ? "shut" : struck >= item.cut ? "struck" : "idle"
                }
              />
            );
          })}
        </span>
      ))}
    </p>
  );
}

function Frag({
  item,
  state,
}: {
  item: FragItem;
  state: "idle" | "struck" | "shut";
}) {
  return (
    <span
      className={styles.frag}
      data-v={item.verdict}
      data-state={state}
      data-pillfrom={item.pill ? item.cut : undefined}
      style={
        {
          "--w": `${item.width}px`,
          "--shut": `${item.shut}px`,
          "--gap": `${item.gap}px`,
          "--sd": `${item.strike?.delay ?? item.delay}ms`,
          "--st": `${item.strike?.dur ?? 120}ms`,
        } as CSSProperties
      }
    >
      <span className={styles.fragCap} data-cap />
      <span className={styles.fragText}>
        {item.pieces.map((piece, n) => (
          <Fragment key={piece.i}>
            {n > 0 && !piece.glue && " "}
            <span className={styles.pc}>{piece.text}</span>
          </Fragment>
        ))}
      </span>
      {item.strike && (
        <span
          className={styles.strike}
          style={{ left: item.strike.left, width: item.strike.width }}
        />
      )}
      {item.pill && (
        <span className={styles.face}>
          <Face verdict={item.verdict} />
        </span>
      )}
    </span>
  );
}

/* ------------------------------------------------------------------ */
/* What is left                                                         */
/* ------------------------------------------------------------------ */

const KEPT_LINES = {
  wide: [
    [0, 1, 2],
    [3, 4, 5, 6],
  ],
  narrow: [
    [0, 1],
    [2, 3],
    [4, 5, 6],
  ],
};

function Kept({ variant }: { variant: "wide" | "narrow" }) {
  return (
    <p
      className={cn(
        styles.kept,
        variant === "wide" ? styles.keptWide : styles.keptNarrow,
      )}
      data-kept={variant}
    >
      {KEPT_LINES[variant].map((line, n) => (
        <span
          key={n}
          className={styles.line}
          data-line={n}
          style={{ "--i": n } as CSSProperties}
        >
          {line.map((k, j) => (
            <Fragment key={k}>
              {j > 0 && !KEPT[k].glue && " "}
              <span className={styles.kw} data-k={k}>
                {KEPT[k].text}
              </span>
            </Fragment>
          ))}
          <span className={styles.band} aria-hidden>
            <i className={styles.bandBody} />
            <i className={styles.bandCap} />
          </span>
        </span>
      ))}
    </p>
  );
}

/** The cut left open while nobody is pointing at another. It shows what the
 *  pills are, and puts Astra's evidence on the first screen. */
const AT_REST = 2;

function Cuts({ settling }: { settling: boolean }) {
  const [open, setOpen] = useState<number | null>(AT_REST);
  const openedAt = useRef(0);
  const focused = useRef<number | null>(null);
  const groupRef = useRef<HTMLDivElement>(null);

  // The pills travel into the row shut. The one at rest opens when they have
  // all landed: the last beat of the edit.
  const shown = settling ? null : open;

  const show = (id: number, at: number) => {
    openedAt.current = at;
    setOpen(id);
  };

  // Leaving a pill puts the row back to rest, unless the keyboard is on one.
  const leave = (id: number) => {
    const next = focused.current ?? AT_REST;
    setOpen((now) => (now === id ? next : now));
  };

  const blur = (id: number) => {
    focused.current = null;
    setOpen((now) => (now === id ? AT_REST : now));
  };

  // A second tap, or Enter, on the open pill shuts it.
  const press = (id: number, at: number, byMouse: boolean) => {
    if (open !== id) show(id, at);
    else if (!byMouse && at - openedAt.current > 350) {
      setOpen(id === AT_REST ? null : AT_REST);
    }
  };

  // A tap anywhere else puts the row back to rest.
  useEffect(() => {
    if (open === null || open === AT_REST) return;
    const onDown = (event: PointerEvent) => {
      if (!groupRef.current?.contains(event.target as Node)) setOpen(AT_REST);
    };
    document.addEventListener("pointerdown", onDown);
    return () => document.removeEventListener("pointerdown", onDown);
  }, [open]);

  return (
    <div className={styles.cuts}>
      <p className={styles.cutsLabel} id="mood4-cuts">
        Cut by Astra:
      </p>
      <div
        ref={groupRef}
        className={styles.pills}
        role="group"
        aria-labelledby="mood4-cuts"
      >
        {CUTS.map((cut) => (
          <Pill
            key={cut.id}
            cut={cut}
            open={shown === cut.id}
            onEnter={(at) => show(cut.id, at)}
            onLeave={() => leave(cut.id)}
            onFocus={(at) => {
              focused.current = cut.id;
              show(cut.id, at);
            }}
            onBlur={() => blur(cut.id)}
            onEscape={() => setOpen(null)}
            onPress={(at, byMouse) => press(cut.id, at, byMouse)}
          />
        ))}
      </div>
    </div>
  );
}

/** Keeps the space at either end of a run of words inside its strike. */
const edges = (words: string) => words.replace(/^ | $/g, " ");

function Pill({
  cut,
  open,
  onEnter,
  onLeave,
  onFocus,
  onBlur,
  onEscape,
  onPress,
}: {
  cut: Cut;
  open: boolean;
  onEnter: (at: number) => void;
  onLeave: () => void;
  onFocus: (at: number) => void;
  onBlur: () => void;
  onEscape: () => void;
  onPress: (at: number, byMouse: boolean) => void;
}) {
  const { before, after } = unfold(cut);

  const onClick = (event: MouseEvent<HTMLButtonElement>) => {
    const pointer = (event.nativeEvent as PointerEvent).pointerType;
    onPress(event.timeStamp, pointer === "mouse");
  };
  const onKeyDown = (event: KeyboardEvent<HTMLButtonElement>) => {
    if (event.key === "Escape") onEscape();
  };

  return (
    <span className={styles.slot} data-open={open}>
      <button
        type="button"
        className={styles.pill}
        data-v={cut.verdict}
        data-cut={cut.id}
        data-open={open}
        aria-expanded={open}
        aria-label={`${cut.verdict}: ${cut.phrase}. ${cut.reason}`}
        onPointerEnter={(e) => e.pointerType === "mouse" && onEnter(e.timeStamp)}
        onPointerLeave={(e) => e.pointerType === "mouse" && onLeave()}
        onFocus={(e) => onFocus(e.timeStamp)}
        onBlur={onBlur}
        onClick={onClick}
        onKeyDown={onKeyDown}
      >
        <span className={styles.pillHead}>
          <span className={styles.tag} data-v={cut.verdict} />
          <span className={styles.verdict}>{cut.verdict}</span>
        </span>
        {/* Holds a shut pill to the width of its label. The line itself is
            laid over it, and unfolds into the room the pill makes as it
            opens. */}
        <span className={styles.sizer} aria-hidden>
          {cut.label}
        </span>
        <span className={styles.phrase} data-phrase>
          {before && (
            <span className={styles.colx} data-on={open}>
              <span className={styles.struck}>{edges(before)}</span>
            </span>
          )}
          <span className={styles.struck}>{cut.label}</span>
          {after && (
            <span className={styles.colx} data-on={open}>
              <span className={styles.struck}>{edges(after)}</span>
            </span>
          )}
        </span>
        <span className={styles.room} />
        <span className={styles.detail}>
          <span>
            {cut.more && <span className={styles.more}>{cut.more}</span>}
            <span className={styles.reason}>{cut.reason}</span>
          </span>
        </span>
      </button>
    </span>
  );
}

/* ------------------------------------------------------------------ */
/* Writing your own idea                                                */
/* ------------------------------------------------------------------ */

/** Type sizes to try, largest first, as a share of the kept sentence. */
const FITS = [1, 0.82, 0.68, 0.56, 0.47, 0.4, 0.34, 0.29, 0.25];

function Field({
  inputRef,
  text,
  onText,
  sent,
  onSubmit,
  onBack,
}: {
  inputRef: RefObject<HTMLTextAreaElement | null>;
  text: string;
  onText: (value: string) => void;
  sent: boolean;
  onSubmit: () => void;
  onBack: () => void;
}) {
  const fieldRef = useRef<HTMLDivElement>(null);
  const mirrorRef = useRef<HTMLSpanElement>(null);

  // The idea is set at the size of the sentence it replaces; the longer it
  // runs on, the smaller it is set, so it always fits the strip. A copy of
  // the words, laid out but not shown, says how tall each size comes out.
  const fit = useCallback(() => {
    const field = fieldRef.current;
    const mirror = mirrorRef.current;
    const input = inputRef.current;
    if (!field || !mirror || !input) return;
    const strip = field.clientHeight;
    let height = 0;
    for (const size of FITS) {
      field.style.setProperty("--fit", String(size));
      height = mirror.offsetHeight;
      if (height <= strip + 1) break;
    }
    // Then sit the lines in the middle of the strip.
    input.style.paddingTop = `${Math.max(0, (strip - height) / 2)}px`;
  }, [inputRef]);

  useLayoutEffect(() => {
    fit();
  }, [fit, text]);

  useEffect(() => {
    window.addEventListener("resize", fit);
    return () => window.removeEventListener("resize", fit);
  }, [fit]);

  const onKeyDown = (event: KeyboardEvent<HTMLTextAreaElement>) => {
    if (event.key === "Enter" && !event.shiftKey && !event.nativeEvent.isComposing) {
      event.preventDefault();
      onSubmit();
    } else if (event.key === "Escape") {
      onBack();
    }
  };

  return (
    <>
      <div ref={fieldRef} className={styles.field}>
        <span className={styles.fieldBg} aria-hidden>
          <i className={styles.fieldBody} />
          <i className={styles.fieldCap} />
        </span>
        <span ref={mirrorRef} className={styles.mirror} aria-hidden>
          {text || PLACEHOLDER}
        </span>
        <textarea
          ref={inputRef}
          className={styles.input}
          value={text}
          onChange={(event) => onText(event.target.value.replace(/\n/g, " "))}
          onKeyDown={onKeyDown}
          placeholder={PLACEHOLDER}
          aria-label="Your business idea"
          rows={1}
          maxLength={240}
          readOnly={sent}
          enterKeyHint="go"
          autoComplete="off"
          spellCheck={false}
        />
      </div>
      <p className={styles.note} role="status">
        <span>
          {sent
            ? "Astra reads it from here. No account needed."
            : "Press Enter when it says what you mean. You can start without an account."}
        </span>
        <button type="button" className={styles.back} onClick={onBack}>
          Back to the sample
        </button>
      </p>
    </>
  );
}

/* ------------------------------------------------------------------ */
/* The people who were asked                                            */
/* ------------------------------------------------------------------ */

// Synthetic customers are pixel faces; real ones are initials. No photographs.
// Each face is seven cells square and drawn at whole pixels a cell.
const FACES = [
  [".......", ".#...#.", ".#...#.", ".......", ".#...#.", "..###..", "......."],
  [".......", ".....#.", ".##..#.", ".......", ".......", ".####..", "......."],
  [".......", ".#...#.", ".#...#.", ".......", "..###..", "..#.#..", "..###.."],
];

function facePath(rows: string[]) {
  let d = "";
  rows.forEach((row, y) => {
    for (let x = 0; x < row.length; x++) {
      if (row[x] === "#") d += `M${x} ${y}h1v1h-1z`;
    }
  });
  return d;
}

const DISCS: Array<{ kind: "face"; face: number } | { kind: "name"; initials: string }> = [
  { kind: "name", initials: "RK" },
  { kind: "face", face: 0 },
  { kind: "name", initials: "AM" },
  { kind: "face", face: 1 },
  { kind: "name", initials: "SP" },
  { kind: "face", face: 2 },
];

function Discs() {
  return (
    <div className={styles.discs} aria-hidden>
      {DISCS.map((disc, n) => (
        <span key={n} className={styles.disc} data-kind={disc.kind}>
          {disc.kind === "name" ? (
            disc.initials
          ) : (
            <svg viewBox="0 0 7 7" shapeRendering="crispEdges">
              <path fill="currentColor" d={facePath(FACES[disc.face])} />
            </svg>
          )}
        </span>
      ))}
    </div>
  );
}
