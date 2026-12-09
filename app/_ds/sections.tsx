import type { ReactNode } from "react";
import { LightField } from "../_brand/light/LightField";
import { LIGHT, type LightSpec, type RoomSpec } from "../_brand/light/presets";
import s from "./sections.module.css";
import ds from "./ds.module.css";

/*
 * Landing-page sections in the One Light world. Reusable anywhere below the hero.
 *
 *   <VerdictInLight />   Astra speaks from inside the light: build, defer, kill.  (hero study C)
 *   <DayItPays />        The Revenue Viability Date as one huge number in banded light.  (hero study E)
 *   <LightBox>           A crisp Turrell cuboid of white light holding one highlight.
 *   <StatInLight />      LightBox with a number and a line, e.g. "100+ founders".
 *
 * Both fill their container's width; `aspect` sets the height (width / height). Text sizes follow
 * the section through container units, clamped to the type tokens. Server-safe: the light itself
 * is a small client canvas (LightField).
 */

const cx = (...k: (string | false | undefined)[]) => k.filter(Boolean).join(" ");

/* ---------- C: the verdict, said in the light ---------- */

export function ExampleVerdict() {
  return (
    <>
      <mark className={ds.build}>Build</mark> the order flow first.{" "}
      <span className={ds.defer}>
        <b>Defer</b> the loyalty app
      </span>{" "}
      until month three.{" "}
      <span className={ds.kill}>
        <b>Kill</b> <s>the marketplace</s>
      </span>
      : two-sided, and slow to pay back.
    </>
  );
}

export function VerdictInLight({
  speaker = "Astra",
  children = <ExampleVerdict />,
  headline = (
    <>
      Honest answers, before
      <br />
      you spend a rupee.
    </>
  ),
  light = "lavender",
  aspect = 16 / 10,
  animate = true,
  className,
}: {
  speaker?: string;
  /** What is said inside the light. Keep it short enough to read in three seconds. */
  children?: ReactNode;
  headline?: ReactNode;
  /** A room preset from app/_brand/light/presets.ts. Pick one with a white or very light opening. */
  light?: string;
  /** Width / height of the section. */
  aspect?: number;
  animate?: boolean;
  className?: string;
}) {
  // The opening: 62.5% of the width, 30% of the height, centred at 46% from the top.
  const w = 0.625;
  const h = 0.3;
  const y = 0.46;
  const base = LIGHT[light]?.spec ?? LIGHT.lavender.spec;
  const spec: LightSpec =
    base.mode === "room" ? ({ ...base, horizon: 0.7, aperture: { y, w: w * aspect, h, r: 0.04 } } satisfies RoomSpec) : base;
  return (
    <section className={cx(s.scene, className)} style={{ aspectRatio: aspect }}>
      <div className={s.field}>
        <LightField spec={spec} animate={animate} />
      </div>
      <div
        className={s.opening}
        style={{ left: `${((1 - w) / 2) * 100}%`, width: `${w * 100}%`, top: `${(y - h / 2) * 100}%`, height: `${h * 100}%` }}
      >
        <span className={s.speaker}>{speaker}</span>
        <p className={s.said}>{children}</p>
      </div>
      {headline && <h2 className={cx(s.headline, s.headlineMd)}>{headline}</h2>}
    </section>
  );
}

/* ---------- E: the day it pays ---------- */

export function DayItPays({
  days = 112,
  unit = "days until this example pays for itself",
  note,
  headline = (
    <>
      Know the day
      <br />
      it pays.
    </>
  ),
  light = "skyspace",
  aspect = 16 / 10,
  animate = true,
  className,
}: {
  days?: number;
  unit?: ReactNode;
  /** A small line under the unit, e.g. the date itself. */
  note?: ReactNode;
  headline?: ReactNode;
  /** A bands or room preset from app/_brand/light/presets.ts. */
  light?: string;
  aspect?: number;
  animate?: boolean;
  className?: string;
}) {
  const spec = LIGHT[light]?.spec ?? LIGHT.skyspace.spec;
  return (
    <section className={cx(s.scene, className)} style={{ aspectRatio: aspect }}>
      <div className={s.field}>
        <LightField spec={spec} animate={animate} />
      </div>
      {headline && <h2 className={cx(s.headline, s.headlineLg)}>{headline}</h2>}
      <div className={s.date}>
        <div className={s.num}>{days}</div>
        <div className={s.unit}>{unit}</div>
        {note && <div className={s.note}>{note}</div>}
      </div>
    </section>
  );
}

/* ---------- A cuboid of light holding one highlight ---------- */

export function LightBox({
  children,
  headline,
  light = "cuboid",
  aspect = 16 / 10,
  w = 0.3,
  h = 0.44,
  x = 0.08,
  y = 0.5,
  depth = [0.13, 0.085],
  animate = true,
  className,
}: {
  children: ReactNode;
  headline?: ReactNode;
  /** A room preset with a white opening: cuboid (default, deep indigo, cinematic), lavender or rose. */
  light?: string;
  aspect?: number;
  /** The front face: width and height as fractions of the section, centre offset x (fraction of width) and y. */
  w?: number;
  h?: number;
  x?: number;
  y?: number;
  /** The side face that makes it a cuboid, in height units; [0, 0] for a flat opening. */
  depth?: [number, number];
  animate?: boolean;
  className?: string;
}) {
  const base = LIGHT[light]?.spec ?? LIGHT.lavender.spec;
  const spec: LightSpec =
    base.mode === "room"
      ? ({
          ...base,
          horizon: 0.74,
          aperture: { x: x * aspect, y, w: w * aspect, h, r: 0.006 },
          depth,
        } satisfies RoomSpec)
      : base;
  const dark = LIGHT[light]?.dark;
  return (
    <section className={cx(s.scene, dark && s.dark, className)} style={{ aspectRatio: aspect }}>
      <div className={s.field}>
        <LightField spec={spec} animate={animate} />
      </div>
      <div
        className={cx(s.opening, s.boxFace)}
        style={{ left: `${(0.5 + x - w / 2) * 100}%`, width: `${w * 100}%`, top: `${(y - h / 2) * 100}%`, height: `${h * 100}%` }}
      >
        {children}
      </div>
      {headline && <h2 className={cx(s.headline, s.headlineMd)}>{headline}</h2>}
    </section>
  );
}

export function StatInLight({
  value = "100+",
  label = "founders building with Meridian",
  note,
  headline,
  ...box
}: {
  value?: ReactNode;
  label?: ReactNode;
  note?: ReactNode;
  headline?: ReactNode;
} & Omit<Parameters<typeof LightBox>[0], "children" | "headline">) {
  return (
    <LightBox headline={headline} {...box}>
      <span className={s.statValue}>{value}</span>
      <span className={s.statLabel}>{label}</span>
      {note && <span className={s.statNote}>{note}</span>}
    </LightBox>
  );
}
