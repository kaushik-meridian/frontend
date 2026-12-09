import type { ReactNode } from "react";

/*
 * An exploded drawing of the SafeGuard Lanyard, a real product built with
 * Meridian, drawn for this page in the manner of a build sheet. Each layer is
 * drawn flat in its own plane and projected isometrically.
 */

const K = 0.866;
const H = 0.5;
const ISO = `matrix(${K} ${H} ${-K} ${H} 0 0)`;
const iso = (x: number, y: number): [number, number] => [(x - y) * K, (x + y) * H];

/** The device footprint in plane units, and its centre. */
const W = 150;
const L = 230;
const [CXO, CYO] = iso(W / 2, L / 2);

const CX = 250;
const TOP = 70;
const GAP = 112;
const SLAB = 9;
const LABEL_X = 520;

type Layer = {
  name: string;
  note: string;
  /** The plane box used for the slab and the callout anchor. */
  box: { x: number; y: number; w: number; h: number; r: number };
  extra?: ReactNode;
  under?: ReactNode;
};

const LAYERS: Layer[] = [
  {
    name: "Front shell",
    note: "Lens window and a small alert light",
    box: { x: 0, y: 0, w: W, h: L, r: 30 },
    extra: (
      <>
        <rect x={50} y={16} width={50} height={8} rx={4} />
        <circle cx={75} cy={64} r={22} />
        <circle cx={75} cy={196} r={5} />
      </>
    ),
  },
  {
    name: "Camera and microphone",
    note: "Built in, always ready",
    box: { x: 33, y: 28, w: 84, h: 78, r: 12 },
    extra: (
      <>
        <circle cx={75} cy={64} r={17} />
        <circle cx={75} cy={64} r={9} />
        <circle cx={104} cy={92} r={4} />
        <path d="M44 40h14M44 48h10" />
      </>
    ),
  },
  {
    name: "Main board",
    note: "Detects an assault in real time",
    box: { x: 14, y: 22, w: 122, h: 190, r: 14 },
    extra: (
      <>
        <rect x={50} y={92} width={50} height={50} rx={5} />
        <path d="M60 102h30M60 112h30M60 122h30M60 132h18" />
        <rect x={28} y={40} width={22} height={14} rx={2} />
        <rect x={100} y={40} width={18} height={26} rx={2} />
        <rect x={30} y={160} width={16} height={16} rx={2} />
        <path d="M70 172v14h10v-10h10v10h10v-10h10v18" />
      </>
    ),
  },
  {
    name: "Radio and battery",
    note: "Silently alerts the authorities",
    box: { x: 22, y: 96, w: 106, h: 96, r: 12 },
    extra: (
      <>
        <path d="M40 118h26M53 105v26" />
        <path d="M86 116h26M86 128h26M86 140h18" />
      </>
    ),
  },
  {
    name: "Back shell and clip",
    note: "Worn on a lanyard",
    box: { x: 0, y: 0, w: W, h: L, r: 30 },
    under: <rect x={55} y={-28} width={40} height={36} rx={10} />,
    extra: <rect x={30} y={70} width={90} height={110} rx={16} strokeDasharray="5 5" />,
  },
];

function Plane({ children }: { children: ReactNode }) {
  return <g transform={ISO}>{children}</g>;
}

function LayerShape({ layer, i }: { layer: Layer; i: number }) {
  const { box } = layer;
  const tx = CX - CXO;
  const ty = TOP + i * GAP - CYO + 60;
  const [ax, ay] = iso(box.x + box.w, box.y);
  const anchorX = tx + ax;
  const anchorY = ty + ay + SLAB / 2;
  const labelY = anchorY;
  return (
    <g>
      <g transform={`translate(${tx} ${ty + SLAB})`}>
        <Plane>
          {layer.under}
          <rect x={box.x} y={box.y} width={box.w} height={box.h} rx={box.r} className="slab" />
        </Plane>
      </g>
      <g transform={`translate(${tx} ${ty})`}>
        <Plane>
          {layer.under}
          <rect x={box.x} y={box.y} width={box.w} height={box.h} rx={box.r} className="face" />
          <g className="detail">{layer.extra}</g>
        </Plane>
      </g>
      <path d={`M${anchorX} ${anchorY}H${LABEL_X - 12}`} className="callout" />
      <circle cx={anchorX} cy={anchorY} r={3.5} className="dot" />
      <text x={LABEL_X} y={labelY - 4} className="name">
        {layer.name}
      </text>
      <text x={LABEL_X} y={labelY + 15} className="note">
        {layer.note}
      </text>
    </g>
  );
}

export function LanyardDiagram({ className }: { className?: string }) {
  const [lx, ly] = iso(75, 64);
  const axisX = CX - CXO + lx;
  const y0 = TOP - CYO + 60 + ly;
  const y1 = TOP + 4 * GAP - CYO + 60 + ly;
  return (
    <svg viewBox="0 0 800 700" className={className} role="img" aria-label="Exploded drawing of the SafeGuard Lanyard">
      <path d={`M${axisX} ${y0 - 40}V${y1 + 30}`} className="axis" />
      {LAYERS.map((layer, i) => ({ layer, i }))
        .reverse()
        .map(({ layer, i }) => (
          <LayerShape key={layer.name} layer={layer} i={i} />
        ))}
    </svg>
  );
}
