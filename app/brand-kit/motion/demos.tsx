"use client";

import { createContext, useCallback, useContext, useEffect, useMemo, useRef, useState, useSyncExternalStore, type ReactNode } from "react";
import { Ground } from "../../_ds/components";
import { Icon } from "../../_ds/icons";
import m from "./motion.module.css";

/*
 * Live demos for chapter 09. Every duration and curve is read from the motion
 * tokens in design-tokens.css at runtime, so the demos move exactly as the
 * tokens say. Reduced motion (the system setting, or the switch in 9.6) turns
 * every demo into its end state, shown at once.
 */

const cx = (...k: (string | false | undefined)[]) => k.filter(Boolean).join(" ");

/* ---------- Tokens ---------- */

export const DURATIONS = ["instant", "fast", "base", "slow", "scene"] as const;
export const EASES = ["standard", "enter", "exit"] as const;
type Dur = (typeof DURATIONS)[number];
type Ease = (typeof EASES)[number];

function readVar(name: string) {
  return getComputedStyle(document.documentElement).getPropertyValue(name).trim();
}
/** A CSS time ("160ms" or ".16s") in milliseconds. */
const toMs = (v: string) => {
  const n = parseFloat(v);
  if (Number.isNaN(n)) return 0;
  return /ms\s*$/.test(v) ? n : /s\s*$/.test(v) ? n * 1000 : n;
};
const ms = (d: Dur) => toMs(readVar(`--duration-${d}`));
const easeCss = (e: Ease) => readVar(`--ease-${e}`);
const easePoints = (e: Ease): [number, number, number, number] => {
  const n = (easeCss(e).match(/-?[\d.]+/g) ?? []).map(Number);
  return n.length === 4 ? [n[0], n[1], n[2], n[3]] : [0, 0, 1, 1];
};

const noSubscribe = () => () => undefined;
/** CSS custom properties, read after hydration; "" on the server. */
const useVars = (names: string[]) =>
  useSyncExternalStore(
    noSubscribe,
    () => names.map(readVar).join("|"),
    () => "",
  );
const parsePoints = (css: string): [number, number, number, number] | null => {
  const n = (css.match(/-?[\d.]+/g) ?? []).map(Number);
  return n.length === 4 ? [n[0], n[1], n[2], n[3]] : null;
};

/** A cubic-bezier timing function as a JS function of t in 0..1. */
function bezier([x1, y1, x2, y2]: [number, number, number, number]) {
  const bx = (t: number) => 3 * x1 * t * (1 - t) ** 2 + 3 * x2 * t * t * (1 - t) + t ** 3;
  const by = (t: number) => 3 * y1 * t * (1 - t) ** 2 + 3 * y2 * t * t * (1 - t) + t ** 3;
  return (x: number) => {
    if (x <= 0) return 0;
    if (x >= 1) return 1;
    let lo = 0;
    let hi = 1;
    for (let i = 0; i < 30; i++) {
      const mid = (lo + hi) / 2;
      if (bx(mid) < x) lo = mid;
      else hi = mid;
    }
    return by((lo + hi) / 2);
  };
}

/* ---------- Reduced motion: the system setting, or a switch on this page ---------- */

const Reduced = createContext<{ reduced: boolean; system: boolean; simulate: boolean; setSimulate: (v: boolean) => void }>({
  reduced: false,
  system: false,
  simulate: false,
  setSimulate: () => undefined,
});

export const useReduced = () => useContext(Reduced);

export function MotionScope({ children }: { children: ReactNode }) {
  const system = useSyncExternalStore(
    (cb) => {
      const q = window.matchMedia("(prefers-reduced-motion: reduce)");
      q.addEventListener("change", cb);
      return () => q.removeEventListener("change", cb);
    },
    () => window.matchMedia("(prefers-reduced-motion: reduce)").matches,
    () => false,
  );
  const [simulate, setSimulate] = useState(false);
  const reduced = system || simulate;
  return (
    <Reduced.Provider value={{ reduced, system, simulate, setSimulate }}>
      <div className={cx(m.scope, reduced && m.reduced)}>{children}</div>
    </Reduced.Provider>
  );
}

function ReplayButton({ onClick, label = "Replay" }: { onClick: () => void; label?: string }) {
  return (
    <button type="button" className={m.replay} onClick={onClick}>
      <Icon name="replay" size={20} />
      {label}
    </button>
  );
}

/* ---------- 9.2 The noon line sweep ---------- */

const SWEEP = {
  line: { at: 0, dur: "scene" as Dur, ease: "enter" as Ease },
  indigo: { at: 0.8, dur: "scene" as Dur, ease: "enter" as Ease },
  words: { at: 1.3, dur: "slow" as Dur, ease: "enter" as Ease },
  card: { at: 1.55, dur: "slow" as Dur, ease: "enter" as Ease },
};
type Lane = keyof typeof SWEEP;

export function SweepDemo() {
  const { reduced } = useReduced();
  const [t, setT] = useState(-1); // -1: not measured yet, show the end state
  const raf = useRef(0);
  const vars = useVars(["--duration-scene", "--duration-slow", "--ease-enter"]);
  const tok = useMemo(() => {
    if (!vars) return null;
    const scene = ms("scene");
    const lanes = Object.fromEntries(
      (Object.keys(SWEEP) as Lane[]).map((k) => {
        const l = SWEEP[k];
        return [k, { start: l.at * scene, dur: ms(l.dur), f: bezier(easePoints(l.ease)) }];
      }),
    ) as Record<Lane, { start: number; dur: number; f: (x: number) => number }>;
    const total = Math.max(...Object.values(lanes).map((l) => l.start + l.dur));
    return { total, lanes };
  }, [vars]);

  const play = useCallback(() => {
    if (!tok) return;
    cancelAnimationFrame(raf.current);
    if (reduced) {
      setT(tok.total);
      return;
    }
    let t0 = 0;
    const step = (now: number) => {
      if (!t0) t0 = now;
      const e = Math.min(now - t0, tok.total);
      setT(e);
      if (e < tok.total) raf.current = requestAnimationFrame(step);
    };
    setT(0);
    raf.current = requestAnimationFrame(step);
  }, [tok, reduced]);

  // Play once when it first scrolls into view.
  const box = useRef<HTMLDivElement>(null);
  const played = useRef(false);
  useEffect(() => {
    if (!tok || !box.current) return;
    const io = new IntersectionObserver(
      (es) => {
        if (es[0].isIntersecting && !played.current) {
          played.current = true;
          play();
        }
      },
      { threshold: 0.5 },
    );
    io.observe(box.current);
    return () => io.disconnect();
  }, [tok, play]);
  useEffect(() => () => cancelAnimationFrame(raf.current), []);

  const total = tok?.total ?? 1;
  const time = t < 0 || !tok ? total : t;
  const p = (k: Lane) => {
    if (!tok) return 1;
    const l = tok.lanes[k];
    return l.f(Math.min(1, Math.max(0, (time - l.start) / l.dur)));
  };
  const line = p("line");
  const indigo = p("indigo");
  const words = p("words");
  const card = p("card");

  return (
    <div className={m.sweep}>
      <div className={m.sweepStage} ref={box}>
        <Ground kind="dawn" grain className={m.fill} />
        <div className={m.indigoClip} style={{ clipPath: `inset(0 ${(1 - indigo) * 100}% 0 0)` }}>
          <Ground kind="noon" grain className={m.fill} />
        </div>
        <div
          className={m.sweepLine}
          style={{ left: `${line * 50}%`, opacity: line > 0 ? 1 : 0 }}
          aria-hidden
        />
        <div className={m.sweepWords}>
          <span className={m.before}>An idea.</span>
          <span className={m.after} style={{ opacity: words, transform: `translateY(${(1 - words) * 16}px)` }}>
            A product.
          </span>
        </div>
        <div className={m.sweepCard} style={{ opacity: card, transform: `translateY(${(1 - card) * 28}px)` }}>
          <span className={m.cardLabel}>Revenue Viability Date</span>
          <span className={m.cardNum}>
            96<small>days</small>
          </span>
          <span className={m.cardTag}>Example forecast</span>
        </div>
      </div>

      <div className={m.sweepBar}>
        <ReplayButton onClick={play} />
        <input
          type="range"
          min={0}
          max={Math.round(total)}
          value={Math.round(time)}
          onChange={(e) => {
            cancelAnimationFrame(raf.current);
            setT(Number(e.target.value));
          }}
          aria-label="Scrub the sweep"
          className={m.scrub}
        />
        <span className={m.time}>{Math.round(time)} ms</span>
      </div>

      <div className={m.lanes}>
        {(
          [
            ["line", "The line travels to noon", "scene · enter"],
            ["indigo", "Indigo follows it", "scene · enter"],
            ["words", "The after words arrive", "slow · enter"],
            ["card", "The product piece lifts in", "slow · enter"],
          ] as [Lane, string, string][]
        ).map(([k, label, spec]) => {
          const l = tok?.lanes[k];
          const left = l ? (l.start / total) * 100 : 0;
          const width = l ? (l.dur / total) * 100 : 0;
          return (
            <div key={k} className={m.lane}>
              <span className={m.laneName}>{label}</span>
              <span className={m.laneTrack}>
                <i style={{ left: `${left}%`, width: `${width}%` }} />
              </span>
              <span className={m.laneSpec}>
                {l ? `${Math.round(l.start)} to ${Math.round(l.start + l.dur)} ms` : ""} · {spec}
              </span>
            </div>
          );
        })}
        <span className={m.playhead} style={{ left: `calc(220px + (100% - 220px - 230px) * ${time / total})` }} aria-hidden />
      </div>
    </div>
  );
}

/* ---------- 9.3 Durations ---------- */

export function DurationDemo() {
  const { reduced } = useReduced();
  const dots = useRef<(HTMLSpanElement | null)[]>([]);
  const durVars = useVars(DURATIONS.map((d) => `--duration-${d}`));
  const vals: Record<string, number> = durVars ? Object.fromEntries(durVars.split("|").map((v, i) => [DURATIONS[i], Math.round(toMs(v))])) : {};
  const play = () => {
    const ease = easeCss("standard");
    dots.current.forEach((el, i) => {
      if (!el?.parentElement) return;
      const w = el.parentElement.clientWidth - el.offsetWidth;
      el.getAnimations().forEach((a) => a.cancel());
      el.animate([{ transform: "translateX(0)" }, { transform: `translateX(${w}px)` }], {
        duration: reduced ? 0 : ms(DURATIONS[i]),
        easing: ease,
        fill: "forwards",
      });
    });
  };
  return (
    <div className={m.panel}>
      <div className={m.panelHead}>
        <span className={m.panelTitle}>All five on the standard curve</span>
        <ReplayButton onClick={play} label="Play all" />
      </div>
      {DURATIONS.map((d, i) => (
        <div key={d} className={m.durRow}>
          <span className={m.durName}>
            <code>duration-{d}</code>
            <b>{vals[d] ?? "…"} ms</b>
          </span>
          <span className={m.track}>
            <span
              className={m.dot}
              ref={(el) => {
                dots.current[i] = el;
              }}
            />
          </span>
          <span className={m.durUse}>
            {
              {
                instant: "Press feedback, toggles",
                fast: "Hover, small state changes",
                base: "Menus, tooltips, tabs",
                slow: "Cards entering, panels, toasts",
                scene: "Hero entrances; the v2 noon line sweep, on hold",
              }[d]
            }
          </span>
        </div>
      ))}
      <div className={m.durRow}>
        <span className={m.durName}>
          <code>duration-drift</code>
          <b>64 s</b>
        </span>
        <span className={m.track}>
          <span className={cx(m.dot, m.dotDrift)} />
        </span>
        <span className={m.durUse}>The slow drift of bands and gradients. Moving now.</span>
      </div>
    </div>
  );
}

/* ---------- 9.3 Easings: a dot travelling on each curve ---------- */

export function EasingDemo({ ease, use }: { ease: Ease; use: string }) {
  const { reduced } = useReduced();
  const pts = parsePoints(useVars([`--ease-${ease}`]));
  const xs = useRef<HTMLSpanElement>(null);
  const ys = useRef<HTMLSpanElement>(null);
  const track = useRef<HTMLSpanElement>(null);
  const S = 168;
  const play = () => {
    const d = reduced ? 0 : ms("scene") * 1.5;
    const e = easeCss(ease);
    const run = (el: HTMLElement | null, kf: Keyframe[], easing: string) => {
      if (!el) return;
      el.getAnimations().forEach((a) => a.cancel());
      el.animate(kf, { duration: d, easing, fill: "forwards" });
    };
    run(xs.current, [{ transform: "translateX(0)" }, { transform: `translateX(${S}px)` }], "linear");
    run(ys.current, [{ transform: "translateY(0)" }, { transform: `translateY(${-S}px)` }], e);
    const tw = track.current ? track.current.clientWidth - 14 : 0;
    run(track.current?.firstElementChild as HTMLElement, [{ transform: "translateX(0)" }, { transform: `translateX(${tw}px)` }], e);
  };
  const [x1, y1, x2, y2] = pts ?? [0, 0, 1, 1];
  const P = (x: number, y: number) => `${16 + x * S} ${16 + (1 - y) * S}`;
  return (
    <figure className={m.ease}>
      <div className={m.easePlot}>
        <svg viewBox={`0 0 ${S + 32} ${S + 32}`} width={S + 32} height={S + 32} aria-label={`The ${ease} curve`}>
          <rect x={16} y={16} width={S} height={S} className={m.plotBox} />
          <path d={`M${P(0, 0)}L${P(1, 1)}`} className={m.plotDiag} />
          <path d={`M${P(0, 0)}L${P(x1, y1)}M${P(1, 1)}L${P(x2, y2)}`} className={m.plotHandle} />
          <circle cx={16 + x1 * S} cy={16 + (1 - y1) * S} r={4} className={m.plotKnob} />
          <circle cx={16 + x2 * S} cy={16 + (1 - y2) * S} r={4} className={m.plotKnob} />
          <path d={`M${P(0, 0)}C${P(x1, y1)} ${P(x2, y2)} ${P(1, 1)}`} className={m.plotCurve} />
        </svg>
        <span className={m.xMover} ref={xs}>
          <span className={m.yMover} ref={ys}>
            <i />
          </span>
        </span>
      </div>
      <span className={m.easeTrack} ref={track}>
        <i />
      </span>
      <figcaption className={m.easeCap}>
        <span>
          <code>ease-{ease}</code>
          <span className={m.easeVal}>{pts ? `cubic-bezier(${pts.join(", ")})` : ""}</span>
        </span>
        <span className={m.easeUse}>{use}</span>
        <ReplayButton onClick={play} />
      </figcaption>
    </figure>
  );
}

/* ---------- 9.4 Micro-interactions ---------- */

export function PressDemo() {
  return (
    <button type="button" className={m.pressBtn}>
      Start a run
      <Icon name="arrow-right" size={20} />
    </button>
  );
}

export function HoverDemo() {
  return (
    <a href="#micro" className={m.hoverCard} onClick={(e) => e.preventDefault()}>
      <span className={m.hoverTop}>
        <span className={m.hoverName}>SafeGuard Lanyard</span>
        <span className={m.status}>MVP shipped</span>
      </span>
      <span className={m.hoverLine}>An IoT lanyard that detects an assault and silently alerts the authorities.</span>
      <span className={m.hoverMore}>
        See the showcase
        <Icon name="arrow-right" size={16} />
      </span>
    </a>
  );
}

export function ToggleDemo() {
  const [on, setOn] = useState(true);
  return (
    <label className={m.toggleRow}>
      <span>
        <b>Synthetic customers</b>
        <small>{on ? "On: modelled on the people you add" : "Off: real customers only"}</small>
      </span>
      <button type="button" role="switch" aria-checked={on} className={cx(m.switch, on && m.switchOn)} onClick={() => setOn(!on)}>
        <i />
      </button>
    </label>
  );
}

export function MenuDemo() {
  const [open, setOpen] = useState(false);
  return (
    <div className={m.menuWrap}>
      <button type="button" className={m.menuBtn} aria-expanded={open} onClick={() => setOpen(!open)}>
        <Icon name="share" size={20} />
        Share report
        <Icon name="chevron-down" size={16} />
      </button>
      <div className={cx(m.menu, open && m.menuOpen)} role="menu" aria-hidden={!open}>
        {(
          [
            ["link", "Copy link"],
            ["download", "Download as PDF"],
            ["users", "Invite people"],
          ] as const
        ).map(([icon, label]) => (
          <button key={label} type="button" role="menuitem" tabIndex={open ? 0 : -1} onClick={() => setOpen(false)}>
            <Icon name={icon} size={20} />
            {label}
          </button>
        ))}
      </div>
    </div>
  );
}

export function ToastDemo() {
  const [shown, setShown] = useState(false);
  const timer = useRef<ReturnType<typeof setTimeout> | null>(null);
  useEffect(() => () => {
    if (timer.current) clearTimeout(timer.current);
  }, []);
  const show = () => {
    setShown(true);
    if (timer.current) clearTimeout(timer.current);
    timer.current = setTimeout(() => setShown(false), 5000);
  };
  return (
    <div className={m.toastWrap}>
      <button type="button" className={m.ghostBtn} onClick={show}>
        <Icon name="check" size={20} />
        Save run
      </button>
      <div className={cx(m.toast, shown && m.toastOn)} role="status" aria-live="polite">
        <span className={m.toastIcon}>
          <Icon name="check" size={16} />
        </span>
        {shown ? "Run saved to Ideas." : ""}
        <span className={m.toastLink}>Open</span>
      </div>
    </div>
  );
}

const NEXT = { build: "defer", defer: "kill", kill: "build" } as const;

export function VerdictDemo() {
  const [v, setV] = useState<"build" | "defer" | "kill">("build");
  return (
    <div className={m.verdictWrap}>
      <button type="button" className={m.verdictRow} onClick={() => setV(NEXT[v])} aria-label={`Class booking: ${v}. Change verdict`}>
        <span className={cx(m.vMark, m[`v_${v}`])}>
          <span className={m.vHighlight} aria-hidden />
          <span className={m.vPill} aria-hidden />
          <b className={m.vWord}>{v === "build" ? "" : v}</b>
          <span className={m.vText}>
            Class booking
            <span className={m.vStrike} aria-hidden />
          </span>
        </span>
      </button>
      <span className={m.vHint}>Click the feature to change its verdict</span>
    </div>
  );
}

/* ---------- 9.5 Living light ---------- */

export function LivingLight() {
  const [fast, setFast] = useState(false);
  const { reduced } = useReduced();
  return (
    <div className={m.light}>
      <div className={cx(m.lightStage, fast && m.lightFast)}>
        <div className={m.lightHalf}>
          <Ground kind="dawn" grain className={cx(m.drift, m.driftA)} />
        </div>
        <div className={cx(m.lightHalf, m.lightRight)}>
          <Ground kind="noon" grain className={cx(m.drift, m.driftB)} />
        </div>
        <span className={m.lightLine} aria-hidden />
        <span className={cx(m.lightWord, m.lightBefore)}>Before</span>
        <span className={cx(m.lightWord, m.lightAfter)}>after.</span>
      </div>
      <div className={m.sweepBar}>
        <div className={m.seg} role="radiogroup" aria-label="Speed">
          <button type="button" role="radio" aria-checked={!fast} className={!fast ? m.segOn : undefined} onClick={() => setFast(false)}>
            Real time, 16 and 20 s
          </button>
          <button type="button" role="radio" aria-checked={fast} className={fast ? m.segOn : undefined} onClick={() => setFast(true)}>
            Eight times faster, to see it
          </button>
        </div>
        <span className={m.time}>{reduced ? "Still: reduced motion is on" : "Breathing"}</span>
      </div>
    </div>
  );
}

/* ---------- 9.6 Reduced motion ---------- */

export function ReducedSwitch() {
  const { system, simulate, setSimulate } = useReduced();
  return (
    <div className={m.reducedBar}>
      <label className={m.toggleRow}>
        <span>
          <b>Simulate reduced motion on this page</b>
          <small>
            Your system setting is {system ? "on" : "off"}. Turn this on and replay any demo above: each shows its end state at once.
          </small>
        </span>
        <button type="button" role="switch" aria-checked={simulate || system} className={cx(m.switch, (simulate || system) && m.switchOn)} onClick={() => setSimulate(!simulate)} disabled={system}>
          <i />
        </button>
      </label>
    </div>
  );
}

/** The same card entering twice: with full motion, and with reduced motion. */
export function SideBySide() {
  const [n, setN] = useState(0);
  return (
    <div className={m.pairWrap}>
      <div className={m.pairGrid}>
        {(["full", "reduced"] as const).map((k) => (
          <figure key={k} className={m.pairFig}>
            <div className={m.pairStage}>
              <div key={n} className={cx(m.enterCard, k === "full" ? m.enterFull : m.enterNone)}>
                <span className={m.cardLabel}>Revenue Viability Date</span>
                <span className={m.cardNumSm}>
                  96<small>days</small>
                </span>
                <span className={m.cardTag}>Example forecast</span>
              </div>
            </div>
            <figcaption>
              <b>{k === "full" ? "Full motion" : "Reduced motion"}</b>
              {k === "full" ? "Rises 28px and fades in: slow, ease enter." : "Appears in place, at once. Nothing travels."}
            </figcaption>
          </figure>
        ))}
      </div>
      <ReplayButton onClick={() => setN(n + 1)} label="Replay both" />
    </div>
  );
}
