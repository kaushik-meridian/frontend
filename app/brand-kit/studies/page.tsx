import type { Metadata } from "next";
import type { ReactNode } from "react";
import Link from "next/link";
import { LightField } from "../../_brand/light/LightField";
import { LIGHT, type LightSpec, type RoomSpec } from "../../_brand/light/presets";
import { DayItPays, VerdictInLight } from "../../_ds/sections";
import { ds } from "../../_ds/components";
import { Figures } from "./Figures";
import s from "./studies.module.css";

export const metadata: Metadata = { title: "Hero studies · Meridian brand" };

/*
 * Hero story studies. Suggestions only: the client chooses the story.
 * Every frame is drawn at 1440 × 900 and scaled to the page.
 */

const SCALE = 1296 / 1440;
const cx = (...k: (string | false | undefined)[]) => k.filter(Boolean).join(" ");

/** Where a room's opening sits on the 1440 × 900 frame, so text can sit inside the light. */
function opening(a: { x?: number; y: number; w: number; h: number }) {
  const H = 900;
  const w = a.w * H;
  const h = a.h * H;
  return { left: 720 + (a.x ?? 0) * H - w / 2, top: a.y * H - h / 2, width: w, height: h };
}

const ROOM_A = { y: 0.44, w: 0.8, h: 0.15, r: 0.075 };
const ROOM_D = { y: 0.44, w: 0.92, h: 0.17, r: 0.05 };

const A: LightSpec = { ...(LIGHT.haze.spec as RoomSpec), aperture: ROOM_A, glow: 0.72, pool: 0.42 };

const B: LightSpec[] = [
  {
    mode: "room",
    wallTop: "#D08F7C",
    wallMid: "#F0AE92",
    floorFar: "#F6B596",
    floorNear: "#FAD3BC",
    core: "#FFE1CF",
    rim: "#FF8A6E",
    horizon: 0.6,
    aperture: { y: 0.56, w: 0.34, h: 0.06, r: 0.03 },
    bloom: 0.22,
    glow: 0.8,
    pool: 0.7,
  },
  {
    mode: "room",
    wallTop: "#B9E4F6",
    wallMid: "#D8F1FB",
    floorFar: "#E9F7FD",
    floorNear: "#FFF1F5",
    core: "#FFFFFF",
    rim: "#FFFFFF",
    horizon: 0.62,
    aperture: { y: 0.3, w: 0.36, h: 0.2, r: 0.04 },
    bloom: 0.14,
    glow: 0.6,
    pool: 0.35,
  },
  {
    mode: "room",
    wallTop: "#6B4FB8",
    wallMid: "#9C8AE6",
    floorFar: "#B9B0F4",
    floorNear: "#D6D2FF",
    core: "#FF86AE",
    rim: "#FF4F8B",
    horizon: 0.6,
    aperture: { y: 0.5, w: 0.3, h: 0.12, r: 0.05 },
    bloom: 0.2,
    glow: 0.8,
    pool: 0.4,
  },
];



const D: LightSpec = { ...(LIGHT.cyan.spec as RoomSpec), aperture: ROOM_D, glow: 0.65, pool: 0.2 };



function Nav({ onLight = false }: { onLight?: boolean }) {
  return (
    <div className={cx(s.nav, onLight && s.onLight)}>
      <span className={s.word}>Meridian</span>
      <span className={s.navLinks}>
        <span>How it works</span>
        <span>Pricing</span>
        <span>Armature</span>
        <span className={s.navCta}>Start with an idea</span>
      </span>
    </div>
  );
}

function Arrow() {
  return (
    <svg width="22" height="22" viewBox="0 0 20 20" fill="none" aria-hidden>
      <path d="M4 10h11M11 5l5 5-5 5" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" />
    </svg>
  );
}

function Study({
  letter,
  kept = false,
  title,
  premise,
  feel,
  why,
  risk,
  next,
  children,
}: {
  letter: string;
  /** Chosen by the client as a reusable section (not the hero). */
  kept?: boolean;
  title: string;
  premise: string;
  feel: string;
  why: string;
  risk: string;
  next: string;
  children: ReactNode;
}) {
  return (
    <section className={s.study} id={letter.toLowerCase()}>
      <header className={s.studyHead}>
        <span className={s.letter}>
          Suggestion {letter}
          {kept && <span className={s.kept}>Kept as a section component</span>}
        </span>
        <h2 className={ds.dSm} style={{ margin: 0 }}>
          {title}
        </h2>
        <p className={ds.bodyLg} style={{ margin: 0, color: "var(--color-ink-2)" }}>
          {premise}
        </p>
      </header>
      <div className={s.frameBox} style={{ width: 1440 * SCALE, height: 900 * SCALE }}>
        <div className={s.frame} style={{ transform: `scale(${SCALE})` }}>
          {children}
        </div>
      </div>
      <dl className={s.notes}>
        <div>
          <dt>What you should feel</dt>
          <dd>{feel}</dd>
        </div>
        <div>
          <dt>Why it might work</dt>
          <dd>{why}</dd>
        </div>
        <div>
          <dt>What could go wrong</dt>
          <dd>{risk}</dd>
        </div>
        <div>
          <dt>What it needs next</dt>
          <dd>{next}</dd>
        </div>
      </dl>
    </section>
  );
}

export default function Studies() {
  const a = opening(ROOM_A);
  const d = opening(ROOM_D);
  return (
    <main className={s.page}>
      <Link href="/brand-kit" className={s.back}>
        ← Brand guidelines
      </Link>
      <div className={s.intro}>
        <h1 className={ds.dLg} style={{ margin: 0 }}>
          Hero studies
        </h1>
        <p className={s.introLead}>
          Five stories a first screen could tell, in the One Light world. The hero itself is yours to design; these are
          material to react to. C and E are kept as reusable sections for further down the landing page:{" "}
          <code>VerdictInLight</code> and <code>DayItPays</code> in <code>app/_ds/sections.tsx</code>.
        </p>
      </div>

      <Study
        letter="A"
        title="One light"
        premise="Lost in a haze of ideas, one light comes on. It is where you type."
        feel="Relief and calm, then a small click: that glowing shape is waiting for me."
        why="It makes the prompt the emotional centre instead of a form field. The people say others are already here."
        risk="The quietest of the five. Says little about what Meridian does until you read."
        next="Real figures (photographed or rendered), the light dilating when you type, the room changing colour per showcase."
      >
        <div className={s.layer}>
          <LightField spec={A} animate />
        </div>
        <Figures
          items={[
            { x: 640, y: 600, h: 118 },
            { x: 840, y: 618, h: 168 },
            { x: 1010, y: 596, h: 112 },
            { x: 1290, y: 660, h: 196 },
          ]}
        />
        <Nav />
        <div className={s.inLight} style={{ ...a, padding: "0 40px 0 52px" }}>
          <span className={s.typed}>
            A tiffin service for office workers in Pune
            <i className={s.caret} />
          </span>
          <span className={s.sendDot}>
            <Arrow />
          </span>
        </div>
        <div className={s.bottomLeft}>
          <h1 className={ds.dLg} style={{ margin: 0 }}>
            An idea is all
            <br />
            you need.
          </h1>
          <p className={s.sub}>Type it into the light. Meridian tells you what to build, when it pays, and builds it.</p>
        </div>
      </Study>

      <Study
        letter="B"
        title="A day of light"
        premise="Meridian means noon. A company's life told as one day: the idea at dawn, the decision at noon, the first sale at dusk."
        feel="Time passing in your favour; a long day of work compressed into one look."
        why="It turns the name into a story, and gives every later page its own hour of light."
        risk="Three panels can read as a menu. Needs motion (one room moving through the day) to become one story."
        next="One continuous room whose light travels from dawn to dusk as you scroll."
      >
        <div className={s.day}>
          {B.map((spec, i) => (
            <div key={i} className={s.dayPanel}>
              <LightField spec={spec} animate />
              <div className={cx(s.dayLabel, i === 2 && s.onLight)}>
                <div className={s.dayTime}>{["06:10", "12:00", "18:40"][i]}</div>
                <div className={s.dayWord}>{["The idea", "The verdict", "The first sale"][i]}</div>
              </div>
            </div>
          ))}
        </div>
        <Nav />
        <div className={s.topLeft}>
          <h1 className={ds.dLg} style={{ margin: 0 }}>
            Every company
            <br />
            has a dawn.
          </h1>
        </div>
      </Study>

      <Study
        letter="C"
        kept
        title="The truth, kindly"
        premise="Someone has your back. Astra speaks from inside the light and tells you, plainly, what to build and what to drop."
        feel="Being looked after by someone who knows more than you and will not flatter you."
        why="Honesty is Meridian's real difference: build, defer, kill. It sells the product's judgement, not its speed."
        risk="Text-heavy for a first screen. The verdict has to be short enough to read in three seconds."
        next="Astra's voice tested with founders; the strike-through of 'kill' animated as it is said."
      >
        <VerdictInLight aspect={1440 / 900} className={s.fill} />
      </Study>

      <Study
        letter="D"
        title="It becomes real"
        premise="Say it, see it built. The light fills with your company being made, step by step; physical products follow with Armature."
        feel="Momentum and pride: something of mine is being made right now."
        why="Shows the whole product promise on one screen, and leaves room for the hardware story."
        risk="Progress bars can feel like every AI builder. The making must feel crafted, not loading."
        next="A real build sequence (screens appearing inside the light), and the Armature hand-off drawn as a sheet."
      >
        <div className={s.layer}>
          <LightField spec={D} animate />
        </div>
        <Figures tone="var(--color-ink)" items={[{ x: 720, y: 640, h: 190 }]} />
        <Nav />
        <div className={s.build} style={{ ...d, alignContent: "center" }}>
          {["Idea", "Verdict", "Date", "Build", "Launch"].map((w, i) => (
            <div key={w} className={cx(s.buildStep, i < 3 && s.buildDone, i === 3 && s.buildNow)}>
              {i < 3 ? "✓ " : ""}
              {w}
            </div>
          ))}
        </div>
        <div className={s.bottomLeft}>
          <h1 className={ds.dLg} style={{ margin: 0 }}>
            Say it.
            <br />
            See it built.
          </h1>
        </div>
        <div className={s.chips}>
          <span className={s.chip}>Software today</span>
          <span className={s.chip}>Physical products with Armature Labs, soon</span>
        </div>
      </Study>

      <Study
        letter="E"
        kept
        title="The day it pays"
        premise="Ambition with a date on it. The first thing you see is the number of days until your idea pays for itself."
        feel="Certainty, and a little thrill: this could actually work, and here is when."
        why="No other builder promises a date. It is the most concrete, most quotable claim Meridian has."
        risk="A number without context looks like a gimmick; it must be clearly an example until you type your own."
        next="The number counting down as the founder edits the idea; the bands of light stepping as weeks pass."
      >
        <DayItPays aspect={1440 / 900} className={s.fill} />
      </Study>
    </main>
  );
}
