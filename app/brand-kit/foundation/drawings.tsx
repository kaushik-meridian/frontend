import f from "./foundation.module.css";

/*
 * Three small line drawings for "read three ways", in the drawing style of
 * DESIGN.md: ink outlines at 1.3 px, dashed 1 px paths in ink 2, callouts
 * ending in a 3.5 px dot, no colour inside the drawing.
 */

const pt = (cx: number, cy: number, r: number, deg: number) => [cx + r * Math.cos((deg * Math.PI) / 180), cy - r * Math.sin((deg * Math.PI) / 180)] as const;

export function TimeDrawing() {
  const am = pt(150, 150, 110, 148);
  const pm = pt(150, 150, 110, 32);
  return (
    <svg viewBox="0 0 300 196" className={f.drawing} role="img" aria-label="The sun's path across a day, highest at noon on the meridian">
      <path className={f.dPath} d="M40 150A110 110 0 0 1 260 150" />
      <line className={f.dLine} x1="20" y1="150" x2="280" y2="150" />
      <line className={f.dLine} x1="150" y1="14" x2="150" y2="166" />
      <circle className={f.dFace} cx={am[0]} cy={am[1]} r="5" />
      <circle className={f.dFace} cx={pm[0]} cy={pm[1]} r="5" />
      <circle className={f.dFace} cx="150" cy="40" r="11" />
      <text className={f.dLabel} x="160" y="20">
        noon
      </text>
      <text className={f.dLabel} x="84" y="180" textAnchor="middle">
        a.m.
      </text>
      <text className={f.dLabel} x="216" y="180" textAnchor="middle">
        p.m.
      </text>
      <text className={f.dNote} x="84" y="194" textAnchor="middle">
        before
      </text>
      <text className={f.dNote} x="216" y="194" textAnchor="middle">
        after
      </text>
    </svg>
  );
}

export function PlaceDrawing() {
  return (
    <svg viewBox="0 0 300 196" className={f.drawing} role="img" aria-label="A stride across a meridian line, one foot on each side">
      <path className={f.dFace} d="M24 150 64 70H236L276 150Z" />
      <line className={f.dHeavy} x1="150" y1="70" x2="150" y2="150" />
      <line className={f.dPath} x1="150" y1="56" x2="150" y2="70" />
      <line className={f.dPath} x1="150" y1="150" x2="150" y2="166" />
      <g transform="rotate(-8 126 120)">
        <ellipse className={f.dFace} cx="126" cy="120" rx="8.5" ry="17" />
        <line className={f.dDetail} x1="119" y1="124" x2="133" y2="124" />
      </g>
      <g transform="rotate(8 174 98)">
        <ellipse className={f.dFace} cx="174" cy="98" rx="8.5" ry="17" />
        <line className={f.dDetail} x1="167" y1="102" x2="181" y2="102" />
      </g>
      <line className={f.dCallout} x1="150" y1="86" x2="206" y2="40" />
      <circle className={f.dDot} cx="150" cy="86" r="3.5" />
      <text className={f.dLabel} x="210" y="38">
        0°
      </text>
      <text className={f.dLabel} x="84" y="180" textAnchor="middle">
        one side
      </text>
      <text className={f.dLabel} x="216" y="180" textAnchor="middle">
        the other
      </text>
    </svg>
  );
}

export function PeakDrawing() {
  const rise = [168, 152, 136, 120, 104].map((d, i) => ({ p: pt(150, 160, 120, d), r: 1.6 + i * 0.5 }));
  return (
    <svg viewBox="0 0 300 196" className={f.drawing} role="img" aria-label="A star rising along an arc, highest where it crosses the meridian">
      <path className={f.dPath} d="M30 160A120 120 0 0 1 270 160" />
      <line className={f.dLine} x1="20" y1="160" x2="280" y2="160" />
      <line className={f.dLine} x1="150" y1="14" x2="150" y2="172" />
      {rise.map(({ p, r }, i) => (
        <circle key={i} className={f.dDot} cx={p[0]} cy={p[1]} r={r} />
      ))}
      <circle className={f.dFace} cx="150" cy="40" r="8" />
      <circle className={f.dDot} cx="150" cy="40" r="3.5" />
      <line className={f.dCallout} x1="158" y1="40" x2="196" y2="40" />
      <text className={f.dLabel} x="202" y="38">
        culmination
      </text>
      <text className={f.dNote} x="202" y="54">
        the highest point
      </text>
      <text className={f.dLabel} x="84" y="186" textAnchor="middle">
        rising
      </text>
    </svg>
  );
}
