"use client";

import { useCallback, useEffect, useRef, useState } from "react";
import type { CSSProperties, FormEvent } from "react";
import { cn } from "@/lib/utils";
import {
  BAND_Y,
  BAND_Y_PHONE,
  COUNT,
  FIGURES,
  LIGHTS,
  PROMPT,
  SLOT_X,
  YOU,
  leanTowards,
  rimSide,
  ringSlot,
  slotLit,
} from "./lights";
import styles from "./hero.module.css";

/** A slot no light is in: where a ghost waits when it is not needed. */
const AWAY = 9;

/**
 * Where every light hangs. The row is a ring, so when it turns, a light that
 * runs off one end has to come on at the other. Each light therefore has a
 * ghost: the ghost goes off at the old end while the light itself is carried
 * round, unseen, and comes on at the new end in step with everything else.
 */
type Row = {
  slots: number[];
  ghosts: number[];
  /** Placed this frame with no movement drawn. */
  jump: boolean[];
  ghostJump: boolean[];
};

const none = () => LIGHTS.map(() => false);

const settled = (open: number): Row => ({
  slots: LIGHTS.map((_, i) => ringSlot(i, open)),
  ghosts: LIGHTS.map(() => AWAY),
  jump: none(),
  ghostJump: none(),
});

/**
 * The glow the row of lights throws on the wall: the same shapes blurred three
 * ways and laid over each other, so it is strongest against the light and
 * falls away smoothly, with no ring anywhere. `reach` is the widest blur.
 */
function Halo({ id, reach }: { id: string; reach: number }) {
  const layers = [
    { name: "far", blur: reach, share: 0.66 },
    { name: "mid", blur: reach * 0.36, share: 0.56 },
    { name: "near", blur: reach * 0.11, share: 0.6 },
  ];
  return (
    <filter id={id} x="0" y="0" width="1" height="1" colorInterpolationFilters="sRGB">
      {layers.map((layer) => (
        <feGaussianBlur
          key={layer.name}
          in="SourceGraphic"
          stdDeviation={Math.round(layer.blur * 10) / 10}
          result={`${layer.name}-blur`}
        />
      ))}
      {layers.map((layer) => (
        <feComponentTransfer key={layer.name} in={`${layer.name}-blur`} result={layer.name}>
          <feFuncA type="linear" slope={layer.share} />
        </feComponentTransfer>
      ))}
      <feMerge>
        {layers.map((layer) => (
          <feMergeNode key={layer.name} in={layer.name} />
        ))}
      </feMerge>
    </filter>
  );
}

const prefersStill = () =>
  window.matchMedia("(prefers-reduced-motion: reduce)").matches;

const vars = (v: Record<string, string | number>) => v as CSSProperties;

const round = (n: number) => Math.round(n * 1000) / 1000;

function Arrow({ back = false }: { back?: boolean }) {
  return (
    <svg viewBox="0 0 24 24" fill="none" aria-hidden="true">
      <path
        d={back ? "M20 12H5m6-6.5L4.5 12l6.5 6.5" : "M4 12h15m-6-6.5 6.5 6.5-6.5 6.5"}
        stroke="currentColor"
        strokeWidth="2.2"
        strokeLinecap="round"
        strokeLinejoin="round"
      />
    </svg>
  );
}

/** One of the people in the room, drawn as the letter i. */
function Shape() {
  return (
    <>
      <span className={styles.figRefl}>
        <i className={styles.figDot} />
        <i className={styles.figStem} />
      </span>
      <span className={styles.figBody}>
        <i className={styles.figDot} />
        <i className={styles.figStem} />
      </span>
    </>
  );
}

function Label({ lines }: { lines: string[] }) {
  return (
    <span className={styles.vname} aria-hidden="true">
      <span className={styles.vlines}>
        {lines.map((line) => (
          <span key={line}>{line}</span>
        ))}
      </span>
    </span>
  );
}

export function Hero() {
  const [open, setOpen] = useState(PROMPT);
  const [row, setRow] = useState<Row>(() => settled(PROMPT));
  const [value, setValue] = useState("");
  const [idea, setIdea] = useState("");
  const [sent, setSent] = useState(false);
  const [focused, setFocused] = useState(false);
  const [keyboard, setKeyboard] = useState(false);
  /** The light the pointer or the focus is on: the room turns to look. */
  const [looking, setLooking] = useState<number | null>(null);

  const heroRef = useRef<HTMLElement>(null);
  const rulerRef = useRef<HTMLDivElement>(null);
  const inputRef = useRef<HTMLTextAreaElement>(null);
  const backRef = useRef<HTMLButtonElement>(null);
  const flareRef = useRef<HTMLDivElement>(null);
  const flareGlowRef = useRef<HTMLDivElement>(null);
  const youRef = useRef<HTMLDivElement>(null);
  const panels = useRef<Array<HTMLElement | null>>([]);

  // The same facts as the state above, for handlers that outlive a render.
  const live = useRef({ open: PROMPT, ghosts: LIGHTS.map(() => AWAY), sent: false });
  const frame = useRef(0);
  const wantFocus = useRef<"input" | "panel" | null>(null);
  const you = useRef({ x: YOU.x, target: YOU.x, lookX: 0, raf: 0, last: 0 });

  /**
   * Open another light. The row keeps its order and turns like a ring: the
   * chosen sliver dilates into the centre while the centre narrows into a
   * sliver, and every light in between moves over by the same step.
   */
  const go = useCallback((next: number) => {
    const from = live.current.open;
    if (next === from || LIGHTS[next].kind === "next") return;
    cancelAnimationFrame(frame.current);

    const shift = ringSlot(from, next);
    const before: Row = { ...settled(from), ghosts: live.current.ghosts.slice() };
    const after: Row = { ...settled(next), ghosts: live.current.ghosts.slice() };
    for (let i = 0; i < COUNT; i++) {
      const was = ringSlot(i, from);
      const dest = was + shift;
      if (Math.abs(dest) <= 2) continue;
      // Runs off the end: the ghost takes its place and goes off, the light
      // is carried round to come on at the other end.
      before.slots[i] = after.slots[i] - shift;
      before.jump[i] = true;
      before.ghosts[i] = was;
      before.ghostJump[i] = true;
      after.ghosts[i] = dest;
    }

    live.current.open = next;
    live.current.ghosts = after.ghosts;
    wantFocus.current = LIGHTS[next].kind === "prompt" ? "input" : "panel";
    setLooking(null);
    setRow(before);
    frame.current = requestAnimationFrame(() => {
      frame.current = requestAnimationFrame(() => {
        setRow(after);
        setOpen(next);
      });
    });
  }, []);

  const leave = useCallback(() => {
    live.current.sent = false;
    wantFocus.current = "input";
    setSent(false);
  }, []);

  /** A brief flare that settles: the light answers each keystroke. */
  const flare = useCallback(() => {
    if (prefersStill()) return;
    const timing = { duration: 640, easing: "cubic-bezier(0.2, 0.7, 0.2, 1)" };
    flareRef.current?.animate(
      [{ opacity: 0 }, { opacity: 0.85, offset: 0.16 }, { opacity: 0 }],
      timing,
    );
    flareGlowRef.current?.animate(
      [
        { opacity: 0, scale: 1 },
        { opacity: 1, scale: 1.035, offset: 0.16 },
        { opacity: 0, scale: 1 },
      ],
      timing,
    );
  }, []);

  const submit = useCallback(
    (event?: FormEvent) => {
      event?.preventDefault();
      const text = value.trim();
      if (!text) {
        inputRef.current?.focus({ preventScroll: true });
        flare();
        return;
      }
      live.current.sent = true;
      setIdea(text);
      setSent(true);
    },
    [flare, value],
  );

  // Focus follows what has just opened.
  useEffect(() => {
    const want = wantFocus.current;
    wantFocus.current = null;
    if (sent) {
      backRef.current?.focus({ preventScroll: true });
      return;
    }
    if (want === "panel") panels.current[open]?.focus({ preventScroll: true });
    if (want === "input") {
      // Do not raise a phone keyboard that nobody asked for.
      const touch = window.matchMedia("(pointer: coarse)").matches;
      if (!touch) inputRef.current?.focus({ preventScroll: true });
    }
  }, [open, sent]);

  // Keys that work anywhere in the room.
  useEffect(() => {
    const onKey = (event: KeyboardEvent) => {
      if (event.key === "Tab") setKeyboard(true);
      if (event.key === "Escape") {
        if (live.current.sent) leave();
        else if (live.current.open !== PROMPT) go(PROMPT);
        return;
      }
      // The light is waiting: start typing anywhere and it lands in the prompt.
      if (event.defaultPrevented || event.metaKey || event.ctrlKey || event.altKey) return;
      if (event.key.length !== 1 || event.key === " ") return;
      const active = document.activeElement;
      if (active && active !== document.body) return;
      if (live.current.sent || live.current.open !== PROMPT) return;
      if (window.scrollY > window.innerHeight * 0.5) return;
      inputRef.current?.focus({ preventScroll: true });
    };
    const onPointer = () => setKeyboard(false);
    window.addEventListener("keydown", onKey);
    window.addEventListener("pointerdown", onPointer);
    return () => {
      window.removeEventListener("keydown", onKey);
      window.removeEventListener("pointerdown", onPointer);
    };
  }, [go, leave]);

  useEffect(() => () => cancelAnimationFrame(frame.current), []);

  // The nearest figure is the visitor. It drifts after the pointer, and like
  // the others it leans towards whatever the room is looking at.
  const placeYou = useCallback(() => {
    const el = youRef.current;
    if (!el) return;
    const s = you.current;
    el.style.setProperty("--fx", `${s.x.toFixed(2)}px`);
    el.style.setProperty("--lean", `${leanTowards(s.x, YOU.y, s.lookX, BAND_Y)}deg`);
    el.style.setProperty("--rimd", rimSide(s.x, s.lookX).toFixed(2));
  }, []);

  useEffect(() => {
    const hero = heroRef.current;
    if (!hero || prefersStill()) return;
    const s = you.current;
    const tick = (now: number) => {
      const dt = Math.min(64, now - s.last) / 1000;
      s.last = now;
      const want = (s.target - s.x) * (1 - Math.exp(-dt / 0.85));
      const most = 190 * dt;
      s.x += Math.max(-most, Math.min(most, want));
      placeYou();
      s.raf = Math.abs(s.target - s.x) > 0.4 ? requestAnimationFrame(tick) : 0;
    };
    const onMove = (event: PointerEvent) => {
      if (event.pointerType !== "mouse") return;
      const box = hero.getBoundingClientRect();
      const unit = (rulerRef.current?.getBoundingClientRect().width ?? 100) / 100;
      const x = (event.clientX - (box.left + box.width / 2)) / (unit || 1);
      s.target = Math.max(-YOU.range, Math.min(YOU.range, x));
      if (!s.raf) {
        s.last = performance.now();
        s.raf = requestAnimationFrame(tick);
      }
    };
    hero.addEventListener("pointermove", onMove);
    return () => {
      hero.removeEventListener("pointermove", onMove);
      cancelAnimationFrame(s.raf);
      s.raf = 0;
    };
  }, [placeYou]);

  const lookX = looking === null ? 0 : (SLOT_X[row.slots[looking]] ?? 0);

  useEffect(() => {
    you.current.lookX = lookX;
    placeYou();
  }, [lookX, placeYou]);

  const room = LIGHTS[open].room;

  const litOf = (i: number, slot: number) => {
    // The light that is not on yet is the same wherever it hangs.
    if (LIGHTS[i].kind === "next") return Math.abs(slot) <= 2 ? LIGHTS[i].on : 0;
    const base = slotLit(slot) * LIGHTS[i].on;
    const hot = looking === i && slot !== 0;
    return round(Math.min(1, base + (hot ? 0.2 : 0)));
  };

  /** How bright whatever hangs in a slot is: a light, or a ghost on its way out. */
  const litAt = (slot: number): number | null => {
    if (Math.abs(slot) > 2) return null;
    const i = row.slots.indexOf(slot);
    if (i !== -1) return litOf(i, slot);
    const g = row.ghosts.indexOf(slot);
    return g === -1 ? null : litOf(g, slot);
  };

  /** What a place in the row needs to know, for a light, its halo or its pool. */
  const cell = (i: number, ghost = false) => {
    const slot = ghost ? row.ghosts[i] : row.slots[i];
    const mine = litOf(i, slot);
    const neighbour = Math.abs(slot) <= 2 ? litAt(slot + 1) : null;
    const next = neighbour ?? mine;
    return {
      "data-slot": slot,
      "data-jump": ghost ? row.ghostJump[i] : row.jump[i],
      "data-neck": neighbour !== null,
      "data-kind": LIGHTS[i].kind,
      "data-ghost": ghost,
      style: vars({
        "--m1-lit": mine,
        "--m1-lit-next": next,
        "--lit-low": round(mine * 0.3),
        "--lit-next-low": round(next * 0.3),
        "--rise": Math.abs(slot),
      }),
    };
  };

  const look = (i: number) => ({
    onPointerEnter: () => setLooking(i),
    onPointerLeave: () => setLooking((now) => (now === i ? null : now)),
    onFocus: () => setLooking(i),
    onBlur: () => setLooking((now) => (now === i ? null : now)),
  });

  const start = () => {
    if (live.current.sent) leave();
    else if (live.current.open !== PROMPT) go(PROMPT);
    else inputRef.current?.focus({ preventScroll: true });
  };

  return (
    <section
      ref={heroRef}
      className={styles.hero}
      data-room={room}
      data-sent={sent}
      data-focus={focused && open === PROMPT}
      data-kb={keyboard}
      aria-labelledby="m1-title"
    >
      <svg className={styles.defs} aria-hidden="true" focusable="false">
        <defs>
          <Halo id="m1-halo" reach={90} />
          <Halo id="m1-halo-phone" reach={48} />
          {/* What the floor does to a light it mirrors. */}
          <filter
            id="m1-pool"
            x="-0.4"
            y="-0.8"
            width="1.8"
            height="2.6"
            colorInterpolationFilters="sRGB"
          >
            <feGaussianBlur stdDeviation="6 19" />
          </filter>
          <filter
            id="m1-pool-phone"
            x="-0.4"
            y="-0.8"
            width="1.8"
            height="2.6"
            colorInterpolationFilters="sRGB"
          >
            <feGaussianBlur stdDeviation="4 12" />
          </filter>
        </defs>
      </svg>

      <div className={styles.room} inert={sent}>
        <div className={styles.wall} aria-hidden="true">
          <div className={styles.haze} />
          <div className={styles.wash} />
          <div className={styles.stage}>
            <div className={styles.haloBreath}>
              <div className={styles.halo}>
                <div className={styles.band}>
                  {LIGHTS.map((light, i) => (
                    <div key={light.id} className={cn(styles.cell, styles.twin)} {...cell(i)}>
                      <span className={styles.twinNeck} />
                    </div>
                  ))}
                  {LIGHTS.map((light, i) => (
                    <div
                      key={light.id}
                      className={cn(styles.cell, styles.twin)}
                      {...cell(i, true)}
                    >
                      <span className={styles.twinNeck} />
                    </div>
                  ))}
                </div>
              </div>
            </div>
            <div className={styles.glow} />
            <div ref={flareGlowRef} className={styles.flareGlow} />
          </div>
        </div>

        <div className={styles.floor} aria-hidden="true">
          <div className={styles.floorWash} />
        </div>
        <div className={styles.seam} aria-hidden="true" />

        <header className={styles.nav}>
          <a className={styles.brand} href="#" aria-label="Meridian">
            <span className={styles.mark} aria-hidden="true" />
            <span>Meridian</span>
          </a>
          <nav className={styles.links} aria-label="Main">
            <a className={styles.link} href="#">
              How it works
            </a>
            <a className={styles.link} href="#">
              Showcases
            </a>
            <button type="button" className={styles.start} onClick={start}>
              Start
            </button>
          </nav>
        </header>

        <div className={styles.copy}>
          <h1 id="m1-title" className={cn("display", styles.headline)}>
            <span>An idea is</span>
            <span>all you need.</span>
          </h1>
          <p className={styles.sub}>
            Too many ideas? Start with one sentence. Astra takes it from there.
          </p>
        </div>

        <div className={styles.stage}>
          <div ref={rulerRef} className={styles.ruler} />

          <div
            className={styles.band}
            role="group"
            aria-label="Your idea, and three real products from Meridian’s showcase"
          >
            {LIGHTS.map((light, i) => {
              const isOpen = row.slots[i] === 0 && open === i;
              return (
                <div
                  key={light.id}
                  className={cn(styles.cell, styles.light)}
                  {...cell(i)}
                  {...(light.kind === "next" ? { "aria-hidden": true } : {})}
                >
                  <span className={styles.neck} />
                  <div className={styles.clip}>
                    <div className={styles.body} />
                    <div className={styles.bloom} />
                    {light.kind === "prompt" && (
                      <>
                        <div ref={flareRef} className={styles.flare} />
                        <form
                          className={cn(styles.content, styles.prompt)}
                          onSubmit={submit}
                          onClick={(event) => {
                            if (event.target === event.currentTarget) {
                              inputRef.current?.focus({ preventScroll: true });
                            }
                          }}
                          inert={!isOpen}
                        >
                          <div className={styles.field} data-empty={value === ""}>
                            <span className={styles.caret} aria-hidden="true" />
                            <label className={styles.srOnly} htmlFor="m1-idea">
                              Describe your business idea
                            </label>
                            <textarea
                              ref={inputRef}
                              id="m1-idea"
                              className={styles.input}
                              rows={1}
                              maxLength={240}
                              placeholder="Describe your business idea…"
                              value={value}
                              autoComplete="off"
                              autoCorrect="off"
                              spellCheck={false}
                              enterKeyHint="go"
                              onChange={(event) => {
                                const el = event.currentTarget;
                                setValue(el.value.replace(/\s*\n+\s*/g, " "));
                                el.style.height = "auto";
                                el.style.height = `${el.scrollHeight}px`;
                                flare();
                              }}
                              onKeyDown={(event) => {
                                if (
                                  event.key === "Enter" &&
                                  !event.shiftKey &&
                                  !event.nativeEvent.isComposing
                                ) {
                                  event.preventDefault();
                                  submit();
                                }
                              }}
                              onFocus={() => setFocused(true)}
                              onBlur={() => setFocused(false)}
                            />
                          </div>
                          <button
                            type="submit"
                            className={styles.send}
                            aria-label="Send your idea to Astra"
                          >
                            <Arrow />
                          </button>
                        </form>
                      </>
                    )}
                    {light.kind === "showcase" && (
                      <article
                        ref={(el) => {
                          panels.current[i] = el;
                        }}
                        className={cn(styles.content, styles.open)}
                        aria-labelledby={`m1-${light.id}`}
                        tabIndex={-1}
                        inert={!isOpen}
                      >
                        <h2 id={`m1-${light.id}`} className={cn("display", styles.oname)}>
                          {light.name}
                        </h2>
                        <p className={styles.odesc}>{light.description}</p>
                        <div className={styles.ometa}>
                          <span
                            className={styles.status}
                            data-live={light.status === "Pilot live"}
                          >
                            <span className={styles.dot} aria-hidden="true" />
                            {light.status}
                          </span>
                          <button
                            type="button"
                            className={styles.back}
                            onClick={() => go(PROMPT)}
                          >
                            <Arrow back />
                            Back to your idea
                          </button>
                        </div>
                      </article>
                    )}
                  </div>
                  {light.kind !== "next" && (
                    <button
                      type="button"
                      className={styles.hit}
                      tabIndex={isOpen ? -1 : 0}
                      aria-label={
                        light.kind === "prompt"
                          ? "Back to your idea"
                          : `${light.name}. ${light.status}. Open this light`
                      }
                      onClick={() => go(i)}
                      {...look(i)}
                    >
                      <Label lines={light.label} />
                    </button>
                  )}
                  <span className={styles.ring} aria-hidden="true" />
                </div>
              );
            })}
            {LIGHTS.map((light, i) => (
              <div
                key={light.id}
                className={cn(styles.cell, styles.light)}
                aria-hidden="true"
                {...cell(i, true)}
              >
                <span className={styles.neck} />
                <div className={styles.clip}>
                  <div className={styles.body} />
                </div>
                <Label lines={light.label} />
              </div>
            ))}
          </div>

          <div className={styles.pools}>
            {LIGHTS.map((light, i) => (
              <div key={light.id} className={cn(styles.cell, styles.pool)} {...cell(i)}>
                <span className={styles.poolGlow} aria-hidden="true" />
                {light.kind !== "next" && row.slots[i] !== 0 && (
                  <button
                    type="button"
                    className={styles.poolHit}
                    aria-label={
                      light.kind === "prompt" ? "Back to your idea" : `Open ${light.name}`
                    }
                    onClick={() => go(i)}
                    {...look(i)}
                  />
                )}
              </div>
            ))}
            {LIGHTS.map((light, i) => (
              <div
                key={light.id}
                className={cn(styles.cell, styles.pool)}
                aria-hidden="true"
                {...cell(i, true)}
              >
                <span className={styles.poolGlow} />
              </div>
            ))}
            <p className={styles.poolText}>
              {open === PROMPT ? (
                <>
                  No account needed.<span className={styles.deskOnly}> Press Enter.</span>
                </>
              ) : (
                "A real product, from Meridian’s showcase."
              )}
            </p>
          </div>

          <div className={styles.figures} aria-hidden="true">
            {FIGURES.map((fig, n) => (
              <div
                key={fig.id}
                className={styles.fig}
                data-phone={fig.phone !== null}
                style={vars({
                  "--fx": `${fig.x}px`,
                  "--fy": `${fig.y}px`,
                  "--fh": `${fig.h}px`,
                  "--pfx": `${fig.phone?.x ?? 0}px`,
                  "--pfy": `${fig.phone?.y ?? 0}px`,
                  "--pfh": `${fig.phone?.h ?? 0}px`,
                  "--lean": `${leanTowards(fig.x, fig.y, lookX, BAND_Y)}deg`,
                  "--plean": `${fig.phone ? leanTowards(fig.phone.x, fig.phone.y, 0, BAND_Y_PHONE) : 0}deg`,
                  "--lost": `${fig.lost}deg`,
                  "--step": `${Math.sign(-fig.x) * Math.round(fig.h * 0.3)}px`,
                  "--pstep": `${fig.phone ? Math.sign(-fig.phone.x) * Math.round(fig.phone.h * 0.3) : 0}px`,
                  "--rimd": rimSide(fig.x, lookX),
                  "--primd": fig.phone ? rimSide(fig.phone.x, 0) : 0,
                  "--haze": fig.haze,
                  "--turn": n,
                })}
              >
                <Shape />
              </div>
            ))}
            <div
              ref={youRef}
              className={styles.fig}
              data-phone="true"
              style={vars({
                "--fx": `${YOU.x}px`,
                "--fy": `${YOU.y}px`,
                "--fh": `${YOU.h}px`,
                "--pfx": `${YOU.phone.x}px`,
                "--pfy": `${YOU.phone.y}px`,
                "--pfh": `${YOU.phone.h}px`,
                "--lean": `${leanTowards(YOU.x, YOU.y, 0, BAND_Y)}deg`,
                "--plean": `${leanTowards(YOU.phone.x, YOU.phone.y, 0, BAND_Y_PHONE)}deg`,
                "--lost": `${YOU.lost}deg`,
                "--step": `${Math.sign(-YOU.x) * Math.round(YOU.h * 0.3)}px`,
                "--pstep": `${Math.sign(-YOU.phone.x) * Math.round(YOU.phone.h * 0.3)}px`,
                "--rimd": rimSide(YOU.x, 0),
                "--primd": rimSide(YOU.phone.x, 0),
                "--haze": 0,
                "--turn": FIGURES.length,
              })}
            >
              <Shape />
              <span className={styles.youTag}>you</span>
            </div>
          </div>
        </div>
      </div>

      <div className={styles.takeover} aria-hidden="true" />
      <div className={styles.over} role="status" aria-live="polite" inert={!sent}>
        {idea && (
          <p
            className={cn("display", styles.echo)}
            data-size={idea.length > 90 ? "s" : idea.length > 44 ? "m" : "l"}
          >
            {idea}
          </p>
        )}
        <p className={styles.overLine}>
          This is where Astra takes over. No account needed.
        </p>
        <button ref={backRef} type="button" className={styles.backRoom} onClick={leave}>
          <Arrow back />
          Back to the room
        </button>
      </div>

      <div className={styles.grain} aria-hidden="true" />
    </section>
  );
}
