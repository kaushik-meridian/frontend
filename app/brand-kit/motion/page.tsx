import type { Metadata } from "next";
import type { ReactNode } from "react";
import { ds, Ground } from "../../_ds/components";
import { Icon } from "../../_ds/icons";
import { Code, Do, Dont, Note, OnHold, Rules, Section, Shell, SpecTable, Sub } from "../_bk/bk";
import {
  DurationDemo,
  EasingDemo,
  HoverDemo,
  LivingLight,
  MenuDemo,
  MotionScope,
  PressDemo,
  ReducedSwitch,
  SideBySide,
  SweepDemo,
  ToastDemo,
  ToggleDemo,
  VerdictDemo,
} from "./demos";
import m from "./motion.module.css";

export const metadata: Metadata = {
  title: "Motion. Meridian brand guidelines",
};

function Principle({ n, title, stage, children }: { n: number; title: string; stage: ReactNode; children: ReactNode }) {
  return (
    <figure className={m.principle}>
      <div className={m.pStage}>{stage}</div>
      <figcaption className={m.pText}>
        <span className={m.pNum}>{n}</span>
        <h3 className={ds.titleMd}>{title}</h3>
        <p className={`${ds.bodySm} ${m.muted}`}>{children}</p>
      </figcaption>
    </figure>
  );
}

function Micro({ title, spec, children, note }: { title: string; spec: string; children: ReactNode; note: string }) {
  return (
    <figure className={m.microCard}>
      <div className={m.microStage}>{children}</div>
      <figcaption className={m.microText}>
        <h3 className={ds.titleMd}>{title}</h3>
        <span className={m.microSpec}>{spec}</span>
        <p className={`${ds.bodySm} ${m.muted}`}>{note}</p>
      </figcaption>
    </figure>
  );
}

/** A small noon split, for the sweep's do and don't. */
function Thumb({ small = false, reverse = false }: { small?: boolean; reverse?: boolean }) {
  return (
    <div className={`${m.thumb} ${small ? m.thumbSmall : ""}`}>
      <Ground kind="dawn" className={m.thumbHalf} />
      <Ground kind="noon" className={`${m.thumbHalf} ${m.thumbRight}`} />
      <span className={m.thumbLine} />
      {!small && <Icon name={reverse ? "arrow-left" : "arrow-right"} size={20} className={m.thumbArrow} />}
    </div>
  );
}

/** The paths the two lights drift along, drawn as a spec. */
function Orbits() {
  return (
    <svg viewBox="0 0 420 220" className={m.orbit} aria-label="The drift path of each gradient's light">
      <rect x={10} y={10} width={190} height={200} fill="none" className={m.orbitPath} style={{ strokeDasharray: "none", stroke: "var(--color-rule-strong)" }} />
      <rect x={220} y={10} width={190} height={200} fill="none" className={m.orbitPath} style={{ strokeDasharray: "none", stroke: "var(--color-rule-strong)" }} />
      <ellipse cx={46} cy={54} rx={14} ry={10} className={m.orbitPath} />
      <circle cx={46} cy={54} r={3} className={m.orbitDot} />
      <text x={66} y={46} className={m.orbitText}>
        Apricot, 16 s
      </text>
      <ellipse cx={176} cy={182} rx={14} ry={10} className={m.orbitPath} />
      <circle cx={176} cy={182} r={3} className={m.orbitDot} />
      <text x={70} y={196} className={m.orbitText}>
        Lavender, 16 s
      </text>
      <ellipse cx={382} cy={34} rx={14} ry={10} className={m.orbitPath} />
      <circle cx={382} cy={34} r={3} className={m.orbitDot} />
      <text x={284} y={56} className={m.orbitText}>
        Sky, 20 s
      </text>
      <ellipse cx={240} cy={190} rx={14} ry={10} className={m.orbitPath} />
      <circle cx={240} cy={190} r={3} className={m.orbitDot} />
      <text x={262} y={180} className={m.orbitText}>
        Lavender, 20 s
      </text>
      <text x={105} y={118} textAnchor="middle" className={m.orbitText}>
        Dawn
      </text>
      <text x={315} y={118} textAnchor="middle" className={m.orbitText}>
        Noon
      </text>
    </svg>
  );
}

export default function Page() {
  return (
    <Shell slug="motion">
      <MotionScope>
        <Section
          chapter="motion"
          id="principles"
          lead="Light moves slowly; the product moves precisely. Motion shows what changed and where it went. It never performs for its own sake, and it never bounces."
        >
          <div className={m.principles}>
            <Principle
              n={1}
              title="Light moves slowly"
              stage={<Ground kind="dawn" grain className={m.loopLight} />}
            >
              Gradients breathe over 16 to 20 seconds. You notice the light is alive, never that it moved.
            </Principle>
            <Principle
              n={2}
              title="The product is precise"
              stage={
                <div className={m.loopCard}>
                  <b>Verdict report</b>
                  <span />
                  <span />
                </div>
              }
            >
              Pieces arrive on the enter curve in 160 to 420ms and stop exactly where they belong.
            </Principle>
            <Principle
              n={3}
              title="One signature move"
              stage={
                <Ground kind="dawn" className={m.loopSweep}>
                  <span className={m.loopSweepIndigo} />
                  <span className={m.loopSweepLine} />
                </Ground>
              }
            >
              In v2, the noon line sweep, once per page, on first view. It waits for the founders’ layout; One Light’s own moves are the
              light coming up, breathing and flaring on a keystroke. <OnHold />
            </Principle>
            <Principle
              n={4}
              title="Nothing bounces"
              stage={
                <svg viewBox="0 0 240 200" className={m.curveSvg} aria-label="The enter curve settles; an overshooting curve is not used">
                  <path d="M30 170C70 10 120 50 150 22S200 40 210 34" className={m.curveBad} />
                  <path d="M30 170C67 30 108 34 210 34" className={m.curveGood} />
                  <circle cx={210} cy={34} r={5} className={m.curveDot} />
                  <text x={30} y={190} className={m.curveText}>
                    Enter settles; overshoot is never used
                  </text>
                </svg>
              }
            >
              No springs, no overshoot, no wobble. A thing that arrives simply stops, like a decision made.
            </Principle>
          </div>
          <div style={{ marginTop: 20 }}>
            <SpecTable
              head={["Moves", "Speed", "Curve", "Example"]}
              rows={[
                ["Light", "drift, 16 to 20 s per breath", "Continuous", "Gradients behind a hero or a slide"],
                ["The line", "scene, 700ms", "ease-enter", <>The noon line sweep on first view <OnHold /></>],
                ["Product pieces", "fast to slow, 160 to 420ms", "standard, enter, exit", "Menus, cards, toasts, verdicts"],
                ["Feedback", "instant, 80ms", "standard", "A pressed button, a toggle"],
              ]}
            />
          </div>
        </Section>

        <Section
          chapter="motion"
          id="sweep"
          lead="The white line travels left to right and the indigo follows it: an idea becoming a product. It plays once, on first view of the page or the first slide. Replay it, or drag the timeline to see each frame."
        >
          <SweepDemo />
          <div style={{ marginTop: 32 }}>
            <Rules cols={3}>
              <Do note="Once per page, on first view, in the hero or on the first slide.">
                <Thumb />
              </Do>
              <Dont note="On every section, on scroll, or as a loader. The sweep is an event, not wallpaper.">
                <div className={m.thumbStack}>
                  <Thumb small />
                  <Thumb small />
                  <Thumb small />
                </div>
              </Dont>
              <Dont note="Reversed, right to left. Time moves one way: before, then after.">
                <Thumb reverse />
              </Dont>
            </Rules>
          </div>
        </Section>

        <Section
          chapter="motion"
          id="tokens"
          lead="Six durations and three curves. Every transition in every product names one of each; nothing is timed by eye."
        >
          <DurationDemo />
          <div className={m.eases}>
            <EasingDemo ease="standard" use="Most movement: state changes, hover, toggles, tabs." />
            <EasingDemo ease="enter" use="Things arriving: menus opening, cards, toasts, the sweep." />
            <EasingDemo ease="exit" use="Things leaving: menus closing, toasts going, dismissals." />
          </div>
          <Sub title="In code" note="Name the token, never the number. Leaving is a little faster than arriving.">
            <Code>{`.menu      { transition: opacity var(--duration-base) var(--ease-enter),
                       transform var(--duration-base) var(--ease-enter); }
.menu:not(.open)  { transition-duration: var(--duration-fast);
                   transition-timing-function: var(--ease-exit); }
.button:active    { transition: transform var(--duration-instant) var(--ease-standard); }`}</Code>
          </Sub>
        </Section>

        <Section
          chapter="motion"
          id="micro"
          lead="Six small moments, each live. Try them: the timing is read from the tokens, so what you feel here is what ships."
        >
          <div className={m.micro}>
            <Micro title="Button press" spec="instant 80ms · standard · scale and colour" note="Press and hold: the button sinks to 98.5% and deepens to indigo deep. Release and it returns.">
              <PressDemo />
            </Micro>
            <Micro title="Hover" spec="fast 160ms · standard · lift and shadow" note="A card lifts 4px and its arrow steps forward 4px. Only things that open something lift.">
              <HoverDemo />
            </Micro>
            <Micro title="Toggle" spec="fast 160ms · standard · thumb and track" note="The thumb slides and the track turns indigo together. The label says what changed.">
              <ToggleDemo />
            </Micro>
            <Micro title="Menu" spec="base 240ms · enter · out in fast 160ms · exit" note="Opens from the button: fades in and drops 6px into place. Closing is quicker than opening.">
              <MenuDemo />
            </Micro>
            <Micro title="Toast" spec="slow 420ms · enter · out in base 240ms · exit" note="Rises 24px from the bottom edge, stays five seconds, sinks back. Success carries the lime check.">
              <ToastDemo />
            </Micro>
            <Micro title="Verdict change" spec="slow 420ms · enter · highlighter draws left to right" note="Build draws its lime stroke like a pen; defer fades its pill in; kill strikes the words through.">
              <VerdictDemo />
            </Micro>
          </div>
        </Section>

        <Section
          chapter="motion"
          id="light"
          lead={
            <>
              The gradients are light, so they may breathe: each light drifts a few percent around its place over 16 to 20 seconds. Colours never
              change, and nothing flashes or spins. The demo is drawn on the v2 noon split. <OnHold />
            </>
          }
        >
          <LivingLight />
          <div className={m.lightGrid}>
            <div className={m.card}>
              <h3 className={ds.titleMd}>Drift paths</h3>
              <Orbits />
            </div>
            <div className={m.card}>
              <h3 className={ds.titleMd}>The recipe</h3>
              <SpecTable
                compact
                rows={[
                  ["Period", "16 s for dawn, haze and dusk; 20 s for noon"],
                  ["Travel", "At most 6% of the frame, on a closed loop"],
                  ["Scale", "Up to 106%, so edges never show"],
                  ["Colour", "Never changes; grain stays still"],
                  ["Where", "Behind heroes, slides and the close"],
                  ["Never", "Behind moving product pieces, or on text"],
                  ["Off screen", "Paused"],
                  ["Reduced motion", "Still, at the first frame"],
                ]}
              />
            </div>
          </div>
        </Section>

        <Section
          chapter="motion"
          id="reduced"
          lead="Every motion has a reduced version: the end state, shown at once. When a person asks their system for less motion, nothing travels, nothing breathes, and nothing is lost."
        >
          <ReducedSwitch />
          <SideBySide />
          <div style={{ marginTop: 28 }}>
            <SpecTable
              head={["Demo", "Full motion", "Reduced motion"]}
              rows={[
                [<>Noon line sweep <OnHold /></>, "Line travels, indigo follows, card lifts in", "The finished split, at once"],
                ["Durations and curves", "Dots travel on each curve", "Dots appear at the end of their track"],
                ["Button press and hover", "Sink, lift and step in 80 to 160ms", "Colour changes only, at once"],
                ["Toggle and menu", "Thumb slides, menu drops in", "New state at once"],
                ["Toast", "Rises from the bottom, sinks away", "Appears and disappears in place"],
                ["Verdict change", "Highlighter draws, strike draws", "The new verdict, at once"],
                ["Living light", "Breathes over 16 to 20 s", "Still"],
              ]}
            />
          </div>
          <Sub title="In code" note="One rule in CSS covers transitions and keyframes; JavaScript animations check the same setting.">
            <Code>{`@media (prefers-reduced-motion: reduce) {
  *, *::before, *::after {
    transition-duration: 0s !important;
    animation-duration: 0s !important;
    animation-iteration-count: 1 !important;
  }
}

// JavaScript: read the tokens, and the setting, before animating
const token = (n) => getComputedStyle(document.documentElement).getPropertyValue(n).trim();
const reduced = matchMedia("(prefers-reduced-motion: reduce)").matches;
el.animate(frames, {
  duration: reduced ? 0 : parseFloat(token("--duration-scene")),
  easing: token("--ease-enter"),
  fill: "forwards",
});`}</Code>
          </Sub>
          <Note title="Test it">
            Turn on the switch above, then go back up the page and replay the sweep, the curves and the micro-interactions. Each one should land
            on its end state without travelling.
          </Note>
        </Section>
      </MotionScope>
    </Shell>
  );
}
