"use client";

import * as React from "react";
import { cn } from "@/lib/utils";
import { ITEMS } from "./faces";
import { NoonBand, type NoonBandHandle } from "./NoonBand";
import styles from "./page.module.css";

/* ── the line ────────────────────────────────────────────────────
 * One white upright line at the exact centre. It is drawn in a box that is
 * 40 wide and stretched to the hero's height, so a bow of a pixel or two at
 * the band can be animated without knowing how tall the screen is. The
 * stylesheet sets how wide the box is, and so how wide the line is.
 * ─────────────────────────────────────────────────────────────── */

const HALF = 6;

function linePath(bow: number, at: number) {
  const l = 20 - HALF;
  const r = 20 + HALF;
  const a = at - 250;
  const b = at + 250;
  const lb = round(l + bow);
  const rb = round(r + bow);
  return (
    `M${l} 0V${a}C${l} ${a + 110} ${lb} ${at - 80} ${lb} ${at}` +
    `C${lb} ${at + 80} ${l} ${b - 110} ${l} ${b}V1000H${r}V${b}` +
    `C${r} ${b - 110} ${rb} ${at + 80} ${rb} ${at}` +
    `C${rb} ${at - 80} ${r} ${a + 110} ${r} ${a}V0Z`
  );
}

const round = (n: number) => +n.toFixed(2);

type LineHandle = { flex: (strength: number) => void };

function Line({
  axis,
  ref,
}: {
  /** Where the band's axis is now, as a share of the hero's height. */
  axis: () => number;
  ref: React.Ref<LineHandle>;
}) {
  const path = React.useRef<SVGPathElement>(null);
  React.useImperativeHandle(
    ref,
    () => {
      let frame = 0;
      return {
        flex(strength: number) {
          cancelAnimationFrame(frame);
          const at = round(axis() * 1000);
          const start = performance.now();
          const step = (now: number) => {
            const t = (now - start) / 1000;
            const done = t > 1.3;
            // Pushed the way the row is going, then let go.
            const bow = done ? 0 : 2.1 * strength * Math.exp(-t / 0.24) * Math.sin(t * 15.5);
            path.current?.setAttribute("d", linePath(bow, at));
            if (!done) frame = requestAnimationFrame(step);
          };
          frame = requestAnimationFrame(step);
        },
      };
    },
    [axis],
  );
  return (
    <svg
      className={styles.line}
      viewBox="0 0 40 1000"
      preserveAspectRatio="none"
      aria-hidden
    >
      {/* At rest the line is straight wherever the band is. */}
      <path ref={path} d={linePath(0, 500)} />
    </svg>
  );
}

/* The line swells into the send button: a circle on the line, joined to it
 * above and below by a concave neck. */
function swell(radius: number, half: number, neck: number) {
  const y = Math.sqrt((radius + neck) ** 2 - (half + neck) ** 2);
  const k = radius / (radius + neck);
  const tx = round((half + neck) * k);
  const ty = round(y * k);
  const Y = round(y);
  return (
    `M${-half} ${-Y}A${neck} ${neck} 0 0 1 ${-tx} ${-ty}` +
    `A${radius} ${radius} 0 0 0 ${-tx} ${ty}` +
    `A${neck} ${neck} 0 0 1 ${-half} ${Y}H${half}` +
    `A${neck} ${neck} 0 0 1 ${tx} ${ty}` +
    `A${radius} ${radius} 0 0 0 ${tx} ${-ty}` +
    `A${neck} ${neck} 0 0 1 ${half} ${-Y}Z`
  );
}

const SWELL = swell(36, HALF, 30);
/** The same on a phone, where the line is 8 wide and the button 60 across. */
const SWELL_SMALL = swell(30, 4, 22);

/* ── the hours ───────────────────────────────────────────────────
 * A quiet ruler along the top edge in ten-minute steps, six hours before the
 * line and six after it, with a longer tick on each hour. There are no
 * numerals and there is no mark for noon. The line is noon.
 * ─────────────────────────────────────────────────────────────── */

const STEPS = 78;
const NOON = STEPS / 2;

function Hours() {
  const ticks = [];
  for (let i = 1; i < STEPS; i++) {
    if (i === NOON) continue;
    const hour = (i - 3) % 6 === 0;
    const half = i % 6 === 0;
    ticks.push(
      <line
        key={i}
        x1={i}
        x2={i}
        y1={0}
        y2={hour ? 10 : half ? 6 : 3.5}
        className={cn(
          i < NOON ? styles.tickBefore : styles.tickAfter,
          !hour && !half && styles.tickMinor,
        )}
      />,
    );
  }
  return (
    <svg
      className={styles.hours}
      viewBox={`0 0 ${STEPS} 10`}
      preserveAspectRatio="none"
      aria-hidden
    >
      {ticks}
    </svg>
  );
}

/* ── reduced motion ───────────────────────────────────────────── */

const QUERY = "(prefers-reduced-motion: reduce)";

function watchMotion(notify: () => void) {
  const media = window.matchMedia(QUERY);
  media.addEventListener("change", notify);
  return () => media.removeEventListener("change", notify);
}

function usePrefersStill() {
  return React.useSyncExternalStore(
    watchMotion,
    () => window.matchMedia(QUERY).matches,
    () => false,
  );
}

/* ── the first screen ─────────────────────────────────────────── */

export function Hero() {
  const band = React.useRef<NoonBandHandle>(null);
  const line = React.useRef<LineHandle>(null);
  const field = React.useRef<HTMLInputElement>(null);
  const reach = React.useRef<HTMLDivElement>(null);

  /* The stylesheet places the band, so the line asks where it is: the strip
   * that listens for the pointer is centred on the band's axis. */
  const axis = React.useCallback(() => {
    const strip = reach.current;
    const hero = strip?.parentElement;
    if (!strip || !hero) return 0.5;
    const a = strip.getBoundingClientRect();
    const b = hero.getBoundingClientRect();
    return b.height > 0 ? (a.top + a.height / 2 - b.top) / b.height : 0.5;
  }, []);

  const prefersStill = usePrefersStill();
  /** What the visitor chose with the button; until then the system setting decides. */
  const [chosen, setChosen] = React.useState<boolean | null>(null);
  const playing = chosen ?? !prefersStill;

  const [over, setOver] = React.useState(false);
  const [writing, setWriting] = React.useState(false);
  const [text, setText] = React.useState("");
  const [sent, setSent] = React.useState(false);

  const submit = (event: React.FormEvent) => {
    event.preventDefault();
    const sentence = text.replace(/\s+/g, " ").trim();
    if (!sentence) {
      field.current?.focus();
      return;
    }
    band.current?.send(sentence);
    setText("");
    setWriting(false);
    setSent(true);
  };

  return (
    <NoonBand
      ref={band}
      className={styles.hero}
      responsive
      paused={!playing || over || writing}
      still={prefersStill && chosen === null}
      onPulse={(strength) => {
        if (!prefersStill) line.current?.flex(strength);
      }}
      aria-labelledby="noon-title"
    >
      <div className={styles.mist} aria-hidden />
      <div className={styles.cobalt} aria-hidden />

      {/* Resting the pointer on the row holds it. */}
      <div
        ref={reach}
        className={styles.reach}
        aria-hidden
        onPointerEnter={(e) => e.pointerType === "mouse" && setOver(true)}
        onPointerLeave={() => setOver(false)}
      />

      <Hours />
      <Line ref={line} axis={axis} />

      <header className={styles.nav}>
        <nav className={styles.links} aria-label="Main">
          <a className={styles.link} href="#">
            How it works
          </a>
        </nav>
        <a className={styles.wordmark} href="#" aria-label="Meridian">
          <span className={styles.meri} aria-hidden>
            Meri
          </span>
          <span className={styles.dian} aria-hidden>
            dian
          </span>
        </a>
        <div className={cn(styles.links, styles.linksAfter)}>
          <a className={cn(styles.link, styles.linkAfter)} href="#">
            Showcases
          </a>
          <button
            type="button"
            className={styles.start}
            onClick={() => field.current?.focus()}
          >
            Start
          </button>
        </div>
      </header>

      <h1 id="noon-title" className={styles.headline}>
        <span className={styles.build}>Build</span>{" "}
        <span className={styles.anything}>anything.</span>
      </h1>

      <div className={styles.ask}>
        <form className={styles.form} onSubmit={submit}>
          <label className={styles.hidden} htmlFor="noon-idea">
            Describe your business idea
          </label>
          <input
            ref={field}
            id="noon-idea"
            className={styles.field}
            type="text"
            name="idea"
            value={text}
            maxLength={90}
            autoComplete="off"
            enterKeyHint="send"
            placeholder="Describe your business idea…"
            onChange={(e) => {
              setText(e.target.value);
              setWriting(true);
            }}
            onFocus={() => setWriting(true)}
            onBlur={() => setWriting(false)}
          />
          <p className={styles.note} aria-live="polite">
            {sent
              ? "That is as far as this page goes. In Meridian, Astra takes your sentence from here."
              : "You can start without an account."}
          </p>
          <button type="submit" className={styles.send} aria-label="Send it to the line">
            <svg className={styles.swell} viewBox="-48 -76 96 152" aria-hidden>
              <path d={SWELL} />
            </svg>
            <svg className={styles.swellSmall} viewBox="-36 -52 72 104" aria-hidden>
              <path d={SWELL_SMALL} />
            </svg>
            <svg className={styles.arrow} viewBox="0 0 24 24" aria-hidden>
              <path d="M4 12h15M13 5.5 19.5 12 13 18.5" />
            </svg>
          </button>
        </form>
        <p className={styles.promise}>
          Validate ideas. Launch your MVP. Get pilot users.
        </p>
      </div>

      <p className={styles.am}>
        <span className={styles.hour}>a.m.</span>
        <span className={styles.meaning}>before Meridian</span>
      </p>
      <p className={styles.pm}>
        <span className={styles.hour}>p.m.</span>
        <span className={styles.meaning}>after Meridian</span>
      </p>

      <div className={styles.foot}>
        <button
          type="button"
          className={styles.pause}
          onClick={() => setChosen(!playing)}
          aria-label={playing ? "Pause the moving band" : "Play the moving band"}
        >
          <svg viewBox="0 0 16 16" aria-hidden>
            {playing ? (
              <path d="M4 3h3v10H4zM9 3h3v10H9z" />
            ) : (
              <path d="M4.5 2.6v10.8L13 8z" />
            )}
          </svg>
          <span className={styles.pauseLabel}>{playing ? "Pause" : "Play"}</span>
        </button>
        <p className={styles.honest}>
          Three of these are real products built with Meridian. Three are example
          ideas. Every screen on them is drawn for this page.
        </p>
      </div>

      <ul className={styles.hidden}>
        {ITEMS.map((item) => (
          <li key={item.id}>
            “{item.idea}” crosses the line and becomes {item.product}. {item.status}
          </li>
        ))}
      </ul>
    </NoonBand>
  );
}
