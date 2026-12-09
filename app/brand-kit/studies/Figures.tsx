/* Small people facing the light (pins 48–50). Pure SVG, server-safe. */

export type Figure = { x: number; y: number; h: number; lean?: number };

const BODY =
  "M7.2 13.2C9 12.3 15 12.3 16.8 13.2C18.5 14 18.9 16.3 19 19L19.6 36.5C19.6 37.8 18.3 38.2 17.8 37L17 27L16.6 40L16.2 70.5L12.9 70.5L12.3 44L11.7 44L11.1 70.5L7.8 70.5L7.4 40L7 27L6.2 37C5.7 38.2 4.4 37.8 4.4 36.5L5 19C5.1 16.3 5.5 14 7.2 13.2Z";

export function Figures({ items, tone = "var(--color-ink)" }: { items: Figure[]; tone?: string }) {
  return (
    <svg
      aria-hidden
      style={{ position: "absolute", inset: 0, width: "100%", height: "100%", overflow: "visible" }}
      viewBox="0 0 1440 900"
      preserveAspectRatio="none"
    >
      <defs>
        <filter id="fig-soft" x="-20%" y="-20%" width="140%" height="140%">
          <feGaussianBlur stdDeviation="0.6" />
        </filter>
        <filter id="fig-pool" x="-100%" y="-300%" width="300%" height="700%">
          <feGaussianBlur stdDeviation="5" />
        </filter>
      </defs>
      {items.map((f, i) => {
        const s = f.h / 72;
        return (
          <g key={i} transform={`translate(${f.x - 12 * s} ${f.y - 70 * s}) scale(${s})`}>
            <ellipse cx="12" cy="70.5" rx="9" ry="1.6" fill={tone} opacity="0.18" filter="url(#fig-pool)" />
            <g filter="url(#fig-soft)" fill={tone} opacity="0.92" transform={f.lean ? `skewX(${f.lean})` : undefined}>
              <ellipse cx="12" cy="6.4" rx="3.7" ry="4.4" />
              <rect x="10.6" y="9.6" width="2.8" height="3.4" rx="1" />
              <path d={BODY} />
            </g>
          </g>
        );
      })}
    </svg>
  );
}
