import { Band, Drawing, ds, SpecTable, Tag } from "../../_ds/components";
import a from "./a.module.css";
import { cx } from "./parts";
import h from "./sheet.module.css";

const ROWS: [string, string][] = [
  ["Validate", "Demand tested with real and synthetic customers"],
  ["Design", "A hardware prototype, drawn by Meridian"],
  ["Build", "Real units, made with Armature Labs"],
  ["Launch", "Pilot users, a changelog, the next version"],
];

/** The Armature Labs build sheet at 1440 × 900. */
export function BuildSheet() {
  return (
    <div className={cx(a.art, h.sheet)}>
      <div className={h.band}>
        <Band word="Physical products" />
      </div>
      <div className={cx(ds.spec, h.head)}>
        <span>Meridian × Armature Labs</span>
        <span>Hardware, from idea to unit</span>
        <span>Build sheet 001</span>
      </div>
      <div className={h.text}>
        <Tag>Coming with Armature Labs</Tag>
        <h3 className={ds.dLg}>Ideas you can hold.</h3>
        <p className={cx(ds.bodyMd, h.para)}>
          Meridian already designs hardware prototypes. With Armature Labs, the same loop goes one step further: the physical product gets built,
          too.
        </p>
        <div className={h.table}>
          <SpecTable rows={ROWS} />
        </div>
      </div>
      <figure className={h.drawing}>
        <figcaption className={h.drawingHead}>
          <span className={ds.titleLg}>SafeGuard Lanyard, exploded</span>
          <span className={ds.caption}>A real product built with Meridian, drawn for this sheet.</span>
        </figcaption>
        <div className={h.art}>
          <Drawing />
        </div>
      </figure>
      <div className={cx(ds.spec, h.block)}>
        <span>Drawn by Meridian</span>
        <span>Not to scale</span>
        <span>Rev A</span>
        <span className={h.partner}>
          <i>Armature Labs</i>
          partner’s logo here
        </span>
        <span>Sheet 1 of 1</span>
      </div>
    </div>
  );
}

/** The sheet's construction: the strict grid every build sheet sits on. */
export function SheetConstruction() {
  const W = 1440;
  const H = 900;
  const band = 120;
  const head = 56;
  const text = 520;
  const foot = 56;
  return (
    <div className={cx(a.art, h.cons)}>
      <svg viewBox={`0 0 ${W} ${H}`} className={h.consSvg} aria-hidden>
        <rect x={0.5} y={0.5} width={W - 1} height={H - 1} className={h.cLine} />
        <rect x={0.5} y={0.5} width={band} height={H - 1} className={h.cBand} />
        <line x1={band} y1={head} x2={W} y2={head} className={h.cLine} />
        <line x1={band} y1={H - foot} x2={W} y2={H - foot} className={h.cLine} />
        <line x1={band + text} y1={head} x2={band + text} y2={H - foot} className={h.cLine} />
        <line x1={band + 440} y1={0} x2={band + 440} y2={head} className={h.cLine} />
        <line x1={band + 880} y1={0} x2={band + 880} y2={head} className={h.cLine} />
        {[0.2, 0.4, 0.6, 0.8].map((f) => (
          <line key={f} x1={band + (W - band) * f} y1={H - foot} x2={band + (W - band) * f} y2={H} className={h.cLine} />
        ))}

        {/* dimensions */}
        <Dim x1={0} x2={band} y={H / 2} label="120" />
        <Dim x1={band} x2={band + text} y={H / 2 + 60} label="520 text column" />
        <Dim x1={band + text} x2={W} y={H / 2 + 60} label="the drawing: the rest" />
        <DimV y1={0} y2={head} x={W - 60} label="56" />
        <DimV y1={H - foot} y2={H} x={W - 60} label="56" />
      </svg>
      <span className={cx(ds.spec, h.cNote)} style={{ left: band + 24, top: 18 }}>
        Header: partnership, subject, sheet number
      </span>
      <span className={cx(ds.spec, h.cNote)} style={{ left: band + 24, top: H - foot + 18 }}>
        Title block: drawn by, scale, revision, partner, sheet
      </span>
      <span className={cx(ds.spec, h.cNote, h.cVert)} style={{ left: 44, top: 380 }}>
        Orange band, ink word
      </span>
    </div>
  );
}

function Dim({ x1, x2, y, label }: { x1: number; x2: number; y: number; label: string }) {
  return (
    <g className={h.dim}>
      <line x1={x1 + 6} y1={y} x2={x2 - 6} y2={y} />
      <path d={`M${x1 + 14} ${y - 6} L${x1 + 4} ${y} L${x1 + 14} ${y + 6}`} />
      <path d={`M${x2 - 14} ${y - 6} L${x2 - 4} ${y} L${x2 - 14} ${y + 6}`} />
      <line x1={x1} y1={y - 16} x2={x1} y2={y + 16} />
      <line x1={x2} y1={y - 16} x2={x2} y2={y + 16} />
      <text x={(x1 + x2) / 2} y={y - 14} textAnchor="middle">
        {label}
      </text>
    </g>
  );
}

function DimV({ y1, y2, x, label }: { y1: number; y2: number; x: number; label: string }) {
  return (
    <g className={h.dim}>
      <line x1={x} y1={y1 + 4} x2={x} y2={y2 - 4} />
      <text x={x - 12} y={(y1 + y2) / 2 + 6} textAnchor="end">
        {label}
      </text>
    </g>
  );
}
