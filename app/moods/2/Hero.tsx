"use client";

import {
  Fragment,
  memo,
  startTransition,
  useCallback,
  useEffect,
  useId,
  useRef,
  useState,
  type CSSProperties,
  type FormEvent,
  type RefObject,
} from "react";
import { cn } from "@/lib/utils";
import {
  DAYS_OUT,
  EXAMPLE_IDEA,
  STAGES,
  buildModel,
  buildSchedule,
  overshoot,
  penLoop,
  penStroke,
  type Cell,
  type Model,
  type PenStroke,
} from "./model";
import s from "./Hero.module.css";

/*
 * The first screen of mood 2, The Date.
 *
 * The hero is the product's own number: the day an idea starts paying for
 * itself. The numerals count through every real date from today to that day
 * while the calendar under them fills one square per day. Everything that
 * depends on the visitor's clock is worked out after mount; until then the
 * page shows unlit placeholders of the same size.
 */

type Phase =
  | "boot" // before the clock has been read
  | "today" // showing today's date, about to count
  | "run" // counting
  | "lock" // the day has landed
  | "sheet" // the vermilion sheet is over the day
  | "mark" // the forecast square is solid
  | "loop" // the pen loop is drawn
  | "rest"
  | "rewind";

const AFTER_SHEET: Phase[] = ["sheet", "mark", "loop", "rest"];
const AFTER_MARK: Phase[] = ["mark", "loop", "rest"];
const AFTER_LOOP: Phase[] = ["loop", "rest"];
const AFTER_LOCK: Phase[] = ["lock", "sheet", "mark", "loop", "rest"];

const WHEELS = [0, 1, 2, 3, 4, 5];
const DOW_LETTERS = ["m", "t", "w", "t", "f", "s", "s"];
const SHORT_DAYS = ["Sun", "Mon", "Tue", "Wed", "Thu", "Fri", "Sat"];
const SHORT_MONTHS = [
  "Jan",
  "Feb",
  "Mar",
  "Apr",
  "May",
  "Jun",
  "Jul",
  "Aug",
  "Sep",
  "Oct",
  "Nov",
  "Dec",
];

// Until the clock has been read the calendar shows fourteen empty weeks.
const BLANK_CELLS: Cell[] = Array.from({ length: 98 }, (_, c) => ({
  i: c - 1000,
  weekend: c % 7 >= 5,
}));

const two = (n: number) => String(n).padStart(2, "0");

// The small loop round the "m." of the mark. Same pen, fixed size.
const MARK_LOOP = penLoop(21, 22, 14.5, 15);

const vars = (v: Record<string, string | number>) => v as CSSProperties;

/* ------------------------------------------------------------------ */
/* The visitor's clock                                                 */
/* ------------------------------------------------------------------ */

function useNow(): Date | null {
  const [now, setNow] = useState<Date | null>(null);
  useEffect(() => {
    let timer = 0;
    const tick = () => {
      const d = new Date();
      startTransition(() => setNow(d));
      // Wake just after the next second begins.
      timer = window.setTimeout(tick, 1004 - d.getMilliseconds());
    };
    timer = window.setTimeout(tick, 0);
    return () => window.clearTimeout(timer);
  }, []);
  return now;
}

function NavClock() {
  const now = useNow();
  return (
    <span className={s.clock}>
      <span className={s.srOnly}>Your local time: </span>
      {now ? (
        <span className={s.clockText}>
          <span className={s.clockDate}>
            {SHORT_DAYS[now.getDay()]} {now.getDate()}{" "}
            {SHORT_MONTHS[now.getMonth()]},{" "}
          </span>
          {two(now.getHours())}:{two(now.getMinutes())}
        </span>
      ) : (
        // Same width as a real reading, so the row does not move.
        <span className={s.clockGhost} aria-hidden="true">
          Mon 00 Jan, 00:00
        </span>
      )}
    </span>
  );
}

const SQUIRCLE =
  "M56 0C98 0 112 14 112 56C112 98 98 112 56 112C14 112 0 98 0 56C0 14 14 0 56 0Z";

function Dial() {
  const now = useNow();
  // Noon until the clock is read: the hour the name means.
  const h = now ? now.getHours() : 12;
  const m = now ? now.getMinutes() : 0;
  const sec = now ? now.getSeconds() : 0;
  const total = h * 3600 + m * 60 + sec;
  const label = now
    ? `A clock showing your local time, ${two(h)}:${two(m)}`
    : "A clock";
  return (
    <div className={s.now} role="img" aria-label={label}>
      <svg viewBox="0 0 112 112" className={s.nowSvg} aria-hidden="true">
        <path d={SQUIRCLE} className={s.nowLip} transform="translate(0 3)" />
        <path d={SQUIRCLE} className={s.nowBody} />
        <g className={s.nowTicks}>
          <path d="M56 9v7M56 96v7M9 56h7M96 56h7" />
        </g>
        <circle cx="56" cy="56" r="33" className={s.nowFace} />
        <g
          className={s.hand}
          style={{ transform: `rotate(${(total / 120) % 360}deg)` }}
        >
          <path d="M56 56V38" className={s.handHour} />
        </g>
        <g
          className={s.hand}
          style={{ transform: `rotate(${((m * 60 + sec) / 10) % 360}deg)` }}
        >
          <path d="M56 56V29" className={s.handMinute} />
        </g>
        {now ? (
          <g
            className={cn(s.hand, s.handTick)}
            style={{ transform: `rotate(${total * 6}deg)` }}
          >
            <path d="M56 62V27" className={s.handSecond} />
          </g>
        ) : null}
        <circle cx="56" cy="56" r="3.2" className={s.nowHub} />
      </svg>
    </div>
  );
}

/* ------------------------------------------------------------------ */
/* The calendar                                                        */
/* ------------------------------------------------------------------ */

function PenLoop({ on }: { on: boolean }) {
  const ref = useRef<SVGSVGElement>(null);
  const maskId = `pen${useId().replace(/[^a-zA-Z0-9]/g, "")}`;
  const [stroke, setStroke] = useState<PenStroke | null>(null);

  useEffect(() => {
    const svg = ref.current;
    const cell = svg?.parentElement;
    const tile = cell?.closest("section");
    if (!svg || !cell || !tile) return;

    const draw = () => {
      const c = cell.getBoundingClientRect();
      const t = tile.getBoundingClientRect();
      if (!c.width) return;
      const page = document.documentElement.clientWidth;
      // The pen's weight is set in the stylesheet, where the page's scale is.
      const weight = parseFloat(getComputedStyle(svg).strokeWidth) || 3.5;
      const toRight = t.right - c.right;
      const toBottom = t.bottom - c.bottom;
      // How far the stroke stands off the square: sideways by the width of
      // a week; up and down by the weight of the pen, which follows the
      // height of the sheet as the rows do, and by no more than leaves it
      // clear of the bottom of the tile.
      const side = Math.max(18, Math.min(c.width * 0.46, 28));
      const cap = Math.max(
        13,
        Math.min(c.width * 0.4, weight * 6.5, toBottom - weight - 5),
      );
      let right = side;
      let down = cap;
      // The forecast day is in the last week, so it sits by an edge of the
      // tile. Run over that edge, across the gap, and on to whatever is next.
      let gapRight = -1;
      let gapDown = -1;
      for (const el of Array.from(tile.parentElement?.children ?? [])) {
        if (el === tile) continue;
        const r = el.getBoundingClientRect();
        const beside = r.top < c.bottom && r.bottom > c.top;
        const below = r.left < c.right && r.right > c.left;
        if (beside && r.left >= t.right - 1) gapRight = Math.max(0, r.left - t.right);
        if (below && r.top >= t.bottom - 1) gapDown = Math.max(0, r.top - t.bottom);
      }
      if (toRight < side + 16) right = toRight + (gapRight < 0 ? 13 : gapRight * 1.8);
      if (toBottom < cap + 4) down = toBottom + (gapDown < 0 ? 7 : gapDown + 4);
      // But never off the page.
      right = Math.min(right, page - c.right - 6);
      const next = penStroke(
        c.width / 2 + side,
        c.width / 2 + right,
        c.height / 2 + cap,
        c.height / 2 + down,
        weight,
      );
      setStroke((old) => (old && old.body === next.body ? old : next));
    };

    const ro = new ResizeObserver(draw);
    ro.observe(cell);
    ro.observe(tile);
    window.addEventListener("resize", draw);
    return () => {
      ro.disconnect();
      window.removeEventListener("resize", draw);
    };
  }, []);

  return (
    <svg
      ref={ref}
      className={cn(s.loop, on && stroke !== null && s.loopOn)}
      aria-hidden="true"
      focusable="false"
    >
      {stroke ? (
        <>
          {/* The ink is one filled shape; a line run along its middle
              uncovers it, which is what draws it. */}
          <mask id={maskId}>
            <path
              className={s.loopReveal}
              d={stroke.line}
              pathLength={1}
              strokeWidth={stroke.cover}
            />
          </mask>
          <path className={s.loopInk} d={stroke.body} mask={`url(#${maskId})`} />
        </>
      ) : null}
    </svg>
  );
}

const Calendar = memo(function Calendar({
  model,
  daysRef,
  marked,
  looped,
  canReplay,
  onReplay,
}: {
  model: Model | null;
  daysRef: RefObject<HTMLDivElement | null>;
  marked: boolean;
  looped: boolean;
  canReplay: boolean;
  onReplay: () => void;
}) {
  // The square under the pointer, as days from today.
  const [pointed, setPointed] = useState<number | null>(null);
  const note = model && pointed !== null ? model.notes[pointed] : null;
  const point = (target: EventTarget) => {
    const raw = (target as HTMLElement).dataset?.i;
    setPointed(raw === undefined ? null : Number(raw));
  };

  const label = model
    ? `A calendar of the ${model.weeks} weeks from today to ${model.forecastLong}. ${model.weekends} full weekends fall between them.`
    : "A calendar of the weeks from today to the forecast day.";
  return (
    <section className={cn(s.tile, s.cal)} aria-label="The days between now and then">
      <div
        className={s.calBoard}
        style={vars({ "--weeks": model ? model.weeks : 14 })}
      >
        <div className={s.calMonths} aria-hidden="true">
          {model?.months.map((mo) => (
            <span key={mo.week} style={vars({ "--at": mo.week + 1 })}>
              {mo.label}
            </span>
          ))}
        </div>
        <div className={s.calDows} aria-hidden="true">
          {DOW_LETTERS.map((letter, k) => (
            <span key={k} className={cn(k === model?.today.dow && s.dowNow)}>
              {letter}
            </span>
          ))}
        </div>
        <div
          className={s.calDays}
          ref={daysRef}
          role="img"
          aria-label={label}
          onPointerOver={(e) => point(e.target)}
          onPointerLeave={() => setPointed(null)}
        >
          {(model?.cells ?? BLANK_CELLS).map((cell) => {
            const within = cell.i >= 0 && cell.i <= DAYS_OUT;
            const hit = cell.i === DAYS_OUT;
            return (
              <span
                key={cell.i}
                className={cn(
                  s.day,
                  cell.weekend && s.dayWeekend,
                  within && s.dayIn,
                  cell.i === 0 && s.dayNow,
                  hit && s.dayHit,
                  hit && marked && s.dayHitOn,
                )}
                style={within ? vars({ "--i": cell.i }) : undefined}
                data-i={within ? cell.i : undefined}
              >
                {hit ? <PenLoop on={looped} /> : null}
              </span>
            );
          })}
        </div>

        {/* One line under the grid. Point at a day and it names that day. */}
        <div className={s.calFoot}>
          {note ? (
            <p className={s.calLine} aria-hidden="true">
              {note.day}. <br className={s.onNarrow} />
              {note.what}
            </p>
          ) : (
            <p className={s.calLine}>
              Each square is a day. The <span className={s.onWide}>tall</span>
              <span className={s.onNarrow}>wide</span> ones are your weekends.
            </p>
          )}
          <button
            type="button"
            className={cn(s.again, canReplay && s.againOn)}
            onClick={onReplay}
            disabled={!canReplay}
          >
            Run it again
          </button>
        </div>
      </div>
    </section>
  );
});

/* ------------------------------------------------------------------ */
/* The tape of examples                                                */
/* ------------------------------------------------------------------ */

const TAPE_NAMES = [
  "A booking tool for indie gyms",
  "D2C skincare brand",
  EXAMPLE_IDEA,
];

const Tape = memo(function Tape({
  model,
  still,
}: {
  model: Model | null;
  still: boolean;
}) {
  // step: how many lines the tape has fed. jump: put it back without moving.
  const [feed, setFeed] = useState({ step: 0, jump: false });

  useEffect(() => {
    if (!model || still) return;
    let back = 0;
    const id = window.setInterval(() => {
      setFeed((f) => ({ step: f.step + 1, jump: false }));
      // After the third line the tape shows the first two again: put it
      // back to the start, unseen, once the step has finished.
      back = window.setTimeout(() => {
        setFeed((f) => (f.step >= 3 ? { step: 0, jump: true } : f));
      }, 420);
    }, 2600);
    return () => {
      window.clearInterval(id);
      window.clearTimeout(back);
    };
  }, [model, still]);

  const rows = [0, 1, 2, 0, 1];
  const step = still ? 0 : feed.step;
  return (
    <section className={cn(s.tile, s.tape)} aria-label="Other example forecasts">
      <p className={s.tapeLabel}>examples</p>
      <div className={s.tapeWindow}>
        <ul
          className={cn(s.tapeTrack, feed.jump && s.tapeJump)}
          style={vars({ "--step": step })}
        >
          {rows.map((r, k) => (
            <li
              key={k}
              className={s.tapeRow}
              aria-hidden={k >= 3 ? "true" : undefined}
            >
              <span className={s.tapeName}>{TAPE_NAMES[r]}</span>
              {/* The stamp is for the eye; a screen reader gets the date
                  in words. */}
              <span
                className={cn(s.tapeDate, !model && s.unlit)}
                title={model ? model.examples[r].long : undefined}
                aria-hidden="true"
              >
                {model ? model.examples[r].stamp : "00.00.00"}
              </span>
              {model ? (
                <span className={s.srOnly}>, {model.examples[r].long}</span>
              ) : null}
            </li>
          ))}
        </ul>
      </div>
    </section>
  );
});

/* ------------------------------------------------------------------ */
/* The seven keys                                                      */
/* ------------------------------------------------------------------ */

const Keys = memo(function Keys({
  lit,
  stage,
  down,
  onPress,
}: {
  lit: number;
  stage: number | null;
  down: number | null;
  onPress: (k: number) => void;
}) {
  const picked = stage === null ? null : STAGES[stage];
  return (
    <section className={cn(s.tile, s.keys)} aria-label="The seven stages">
      <div className={s.keyRow}>
        {STAGES.map((st, k) => (
          <button
            key={st.key}
            type="button"
            className={cn(
              s.key,
              k >= lit && s.keyUnlit,
              stage === k && s.keyOn,
              down === k && s.keyDown,
            )}
            aria-pressed={stage === k}
            aria-label={`Stage ${k + 1}: ${st.title}`}
            onClick={() => onPress(k)}
          >
            <span className={s.keyNum} aria-hidden="true">
              {k + 1}
            </span>
            <span className={s.keyName} aria-hidden="true">
              {st.key}
            </span>
          </button>
        ))}
      </div>
      <p className={s.readout} aria-live="polite">
        {picked ? (
          <>
            <span className={s.readTitle}>{picked.title}.</span>{" "}
            <span className={s.readLine}>{picked.line}</span>
          </>
        ) : (
          <>
            <span className={s.readTitle}>Seven stages, one chat.</span>{" "}
            <span className={s.readLine}>
              Astra carries your idea through each of them.
            </span>{" "}
            <span className={s.readHint}>Press a key, or 1 to 7.</span>
          </>
        )}
      </p>
    </section>
  );
});

/* ------------------------------------------------------------------ */
/* The one action                                                      */
/* ------------------------------------------------------------------ */

function FindMyDate({
  open,
  setOpen,
}: {
  open: boolean;
  setOpen: (v: boolean) => void;
}) {
  const [idea, setIdea] = useState("");
  // Set once an idea has been handed over: the page stops here.
  const [sent, setSent] = useState(false);
  const inputRef = useRef<HTMLInputElement>(null);
  const findRef = useRef<HTMLButtonElement>(null);
  const wasOpen = useRef(false);

  useEffect(() => {
    if (open) inputRef.current?.focus();
    else if (wasOpen.current) findRef.current?.focus();
    wasOpen.current = open;
  }, [open]);

  const submit = (e: FormEvent) => {
    e.preventDefault();
    if (!idea.trim()) {
      inputRef.current?.focus();
      return;
    }
    setSent(true);
    setIdea("");
    setOpen(false);
  };

  return (
    <form
      className={s.cta}
      onSubmit={submit}
      onKeyDown={(e) => {
        if (e.key === "Escape" && open) setOpen(false);
      }}
    >
      <div className={cn(s.pill, open && s.pillOpen)}>
        {open ? (
          <>
            <span className={s.square} aria-hidden="true" />
            <input
              ref={inputRef}
              className={s.input}
              type="text"
              name="idea"
              autoComplete="off"
              enterKeyHint="go"
              placeholder="Describe your business idea…"
              aria-label="Describe your business idea"
              value={idea}
              onChange={(e) => setIdea(e.target.value)}
            />
            <button type="submit" className={s.go}>
              Find
            </button>
          </>
        ) : (
          <button
            ref={findRef}
            type="button"
            className={s.find}
            onClick={() => {
              setSent(false);
              setOpen(true);
            }}
          >
            <span className={s.square} aria-hidden="true" />
            Find my date
          </button>
        )}
      </div>
      <p
        className={cn(s.note, open && s.noteOff, sent && s.noteSent)}
        role="status"
      >
        {sent ? "This is where the real product takes over." : "No account needed."}
      </p>
    </form>
  );
}

/* ------------------------------------------------------------------ */
/* The first screen                                                    */
/* ------------------------------------------------------------------ */

export function Hero() {
  const [model, setModel] = useState<Model | null>(null);
  const [still, setStill] = useState(false);
  const [phase, setPhase] = useState<Phase>("boot");
  const [run, setRun] = useState(0);
  const [lit, setLit] = useState(0);
  const [stage, setStage] = useState<number | null>(null);
  const [down, setDown] = useState<number | null>(null);
  const [asking, setAsking] = useState(false);

  const wheelEls = useRef<(HTMLSpanElement | null)[]>([]);
  const daysRef = useRef<HTMLDivElement | null>(null);
  const weekendsRef = useRef<HTMLSpanElement | null>(null);
  const shown = useRef({ at: [-1, -1, -1, -1, -1, -1], n: -2, lit: -1 });

  // Read the clock once, after mount.
  useEffect(() => {
    const mq = window.matchMedia("(prefers-reduced-motion: reduce)");
    const read = () => {
      const next = buildModel(new Date());
      startTransition(() => {
        setModel((old) => (old && old.key === next.key ? old : next));
        setStill(mq.matches);
      });
    };
    const id = window.setTimeout(read, 0);
    mq.addEventListener("change", read);
    return () => {
      window.clearTimeout(id);
      mq.removeEventListener("change", read);
    };
  }, []);

  // Put the wheels, the calendar and the counts at one moment of the count:
  // day `tick` is arriving and is `e` of the way in; `n` days are filled.
  const paint = useCallback((m: Model, tick: number, e: number, n: number) => {
    const was = shown.current;
    for (const w of WHEELS) {
      const el = wheelEls.current[w];
      if (!el) continue;
      const wheel = m.wheels[w];
      const last = wheel.seq.length - 1;
      const p = wheel.before[tick] + (wheel.turns[tick] ? e : 0);
      const at = Math.max(0, Math.min(last, Math.floor(p)));
      if (was.at[w] !== at) {
        was.at[w] = at;
        const [a, b] = el.querySelectorAll<HTMLElement>("[data-glyph]");
        if (a) a.textContent = wheel.seq[at];
        if (b) b.textContent = wheel.seq[at + 1] ?? "";
      }
      el.style.setProperty("--f", (p - at).toFixed(4));
    }
    if (was.n !== n) {
      was.n = n;
      daysRef.current?.style.setProperty("--n", String(n));
      if (weekendsRef.current) {
        weekendsRef.current.textContent = String(m.weekendsBy[n]);
      }
      // A stage lights every sixteen days: the first today, the last on the day.
      const nextLit = Math.min(7, 1 + Math.floor(n / 16));
      if (was.lit !== nextLit) {
        was.lit = nextLit;
        setLit(nextLit);
      }
    }
  }, []);

  // The count itself.
  useEffect(() => {
    if (!model) return;
    const m = model;
    const N = DAYS_OUT;
    const sched = buildSchedule(N);
    const timers: number[] = [];
    let raf = 0;
    let dead = false;
    const later = (fn: () => void, ms: number) => {
      timers.push(window.setTimeout(fn, ms));
    };
    // A fresh model has fresh squares: forget what was painted before.
    shown.current = { at: [-1, -1, -1, -1, -1, -1], n: -2, lit: -1 };

    const settle = () => {
      setPhase("lock");
      later(() => setPhase("sheet"), 110);
      later(() => {
        paint(m, N, 1, N);
        setPhase("mark");
      }, 470);
      later(() => setPhase("loop"), 620);
      later(() => setPhase("rest"), 1420);
    };

    const forward = () => {
      if (dead) return;
      setPhase("run");
      const t0 = performance.now();
      let tick = 1;
      const frame = (now: number) => {
        const t = now - t0;
        while (tick < N && t >= sched.start[tick + 1]) tick++;
        const x = Math.min(1, (t - sched.start[tick]) / sched.dur[tick]);
        // Slow ticks land a little past their mark and settle; the last
        // one a little more. The window round each digit allows for it.
        const e =
          tick === N
            ? overshoot(x, 1.05)
            : sched.snap[tick]
              ? overshoot(x, 0.85)
              : x;
        // The last square waits for the sheet.
        paint(m, tick, e, Math.min(tick, N - 1));
        if (tick === N && x >= 1) {
          settle();
          return;
        }
        raf = requestAnimationFrame(frame);
      };
      raf = requestAnimationFrame(frame);
    };

    const rewind = (then: () => void) => {
      setPhase("rewind");
      const t0 = performance.now();
      const frame = (now: number) => {
        const x = Math.min(1, (now - t0) / 760);
        const eased = x < 0.5 ? 2 * x * x : 1 - (-2 * x + 2) ** 2 / 2;
        const day = N * (1 - eased);
        const tick = Math.ceil(day);
        paint(m, tick, tick === 0 ? 0 : day - (tick - 1), tick);
        if (x >= 1) {
          then();
          return;
        }
        raf = requestAnimationFrame(frame);
      };
      raf = requestAnimationFrame(frame);
    };

    if (still) {
      raf = requestAnimationFrame(() => {
        paint(m, N, 1, N);
        setPhase("rest");
      });
    } else if (run === 0) {
      raf = requestAnimationFrame(() => {
        paint(m, 0, 0, 0);
        setPhase("today");
        // Count in the real typeface, not its stand-in, but do not wait long.
        let started = false;
        const start = () => {
          if (started || dead) return;
          started = true;
          later(forward, 420);
        };
        document.fonts.ready.then(start, start);
        later(start, 900);
      });
    } else {
      later(() => {
        if (dead) return;
        rewind(() => {
          setPhase("today");
          later(forward, 380);
        });
      }, 240);
    }

    return () => {
      dead = true;
      cancelAnimationFrame(raf);
      timers.forEach((id) => window.clearTimeout(id));
    };
  }, [model, still, run, paint]);

  // Keys 1 to 7 press the stages.
  const press = useCallback((k: number) => {
    setStage((old) => (old === k ? null : k));
    setDown(k);
    window.setTimeout(() => setDown((d) => (d === k ? null : d)), 130);
  }, []);

  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      if (e.metaKey || e.ctrlKey || e.altKey || e.repeat) return;
      const el = e.target as HTMLElement | null;
      if (el && (el.tagName === "INPUT" || el.tagName === "TEXTAREA")) return;
      if (e.key >= "1" && e.key <= "7") press(Number(e.key) - 1);
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [press]);

  const replay = useCallback(() => {
    setPhase("rewind");
    setRun((r) => r + 1);
  }, []);

  const sheetOn = AFTER_SHEET.includes(phase);
  const landed = AFTER_LOCK.includes(phase);
  const live = model !== null;

  return (
    <section className={s.hero} data-phase={phase}>
      <div className={s.stage}>
        <header className={s.nav}>
          <a className={s.brand} href="#" aria-label="Meridian, home">
            <span className={s.mark} aria-hidden="true">
              <span className={s.markText}>m.</span>
              <svg className={s.markLoop} viewBox="-24 -17 48 34">
                <path d={MARK_LOOP} />
              </svg>
            </span>
            <span className={s.word}>Meridian</span>
          </a>
          <nav className={s.links} aria-label="Main">
            <a className={s.link} href="#">
              how it works
            </a>
            <a className={s.link} href="#">
              showcases
            </a>
          </nav>
          <div className={s.navRight}>
            <NavClock />
            <button
              type="button"
              className={s.start}
              onClick={() => setAsking(true)}
            >
              Start
            </button>
          </div>
        </header>

        <div className={s.date}>
          <p className={s.srOnly}>
            {model
              ? `Example forecast: ${model.forecastLong}, ${DAYS_OUT} days from today.`
              : "Example forecast."}
          </p>
          <div
            className={cn(s.dateRow, !live && s.dateUnlit, phase === "run" && s.dateRunning)}
            aria-hidden="true"
          >
            <span className={cn(s.sheet, sheetOn && s.sheetOn)} />
            {WHEELS.map((w) => (
              <Fragment key={w}>
                <span
                  className={s.wheel}
                  ref={(el) => {
                    wheelEls.current[w] = el;
                  }}
                >
                  <span className={s.wheelClip}>
                    <span className={cn(s.glyph, s.glyphA)} data-glyph="a">
                      0
                    </span>
                    <span className={cn(s.glyph, s.glyphB)} data-glyph="b" />
                  </span>
                </span>
                {w === 1 || w === 3 ? <span className={s.dot}>.</span> : null}
              </Fragment>
            ))}
          </div>
        </div>

        <div className={s.lede}>
          <h1 className={s.headline}>
            One loop, <br className={s.headBreak} />
            idea to revenue.
          </h1>
          <div className={s.ledeSide}>
            <p className={s.caption}>
              The day an {EXAMPLE_IDEA} starts paying for itself.{" "}
              <span className={s.example}>Example forecast.</span>
            </p>
            {/* Where the count starts, then the day it lands on. */}
            {model && landed ? (
              <p key="to" className={cn(s.longDate, s.longDateOn)}>
                {model.forecastLong}
              </p>
            ) : (
              <p key="from" className={s.longDate}>
                {model ? `From today, ${model.todayLine}.` : "\u00a0"}
              </p>
            )}
            <FindMyDate open={asking} setOpen={setAsking} />
          </div>
        </div>

        <div className={s.bento}>
          <Calendar
            model={model}
            daysRef={daysRef}
            marked={AFTER_MARK.includes(phase)}
            looped={AFTER_LOOP.includes(phase)}
            canReplay={phase === "rest" && !still}
            onReplay={replay}
          />

          <section className={cn(s.tile, s.weekends)}>
            {/* The numeral counts up; a screen reader gets the finished
                sentence instead. */}
            <span
              className={cn(s.weekendsNum, !live && s.unlit)}
              ref={weekendsRef}
              aria-hidden="true"
            >
              0
            </span>
            <p className={s.weekendsLabel}>
              {model ? <span className={s.srOnly}>{model.weekends} </span> : null}
              weekends between <br />
              now and then
            </p>
          </section>

          <Tape model={model} still={still} />
          <Keys lit={lit} stage={stage} down={down} onPress={press} />
          <Dial />
        </div>
      </div>
    </section>
  );
}
