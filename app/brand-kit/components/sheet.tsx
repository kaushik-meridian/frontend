import type { CSSProperties, ReactNode } from "react";
import { Ground } from "../../_ds/components";
import c from "./c.module.css";

/*
 * State sheets: a component's variants down the side and its states across
 * the top, every cell a live component drawn in that state.
 */

const cx = (...k: (string | false | undefined)[]) => k.filter(Boolean).join(" ");

export type SheetRow = { name: ReactNode; token?: string; note?: ReactNode; cells: ReactNode[] };

export function Sheet({
  cols,
  rows,
  ground = "white",
  label = 176,
  cell = 104,
  align = "center",
  className,
}: {
  cols: ReactNode[];
  rows: SheetRow[];
  ground?: "white" | "noon" | "paper";
  /** Width of the row-name column. */
  label?: number;
  /** Minimum cell height. */
  cell?: number;
  align?: "center" | "start";
  className?: string;
}) {
  const style = {
    gridTemplateColumns: `${label}px repeat(${cols.length}, minmax(0, 1fr))`,
    "--cell": `${cell}px`,
  } as CSSProperties;
  const body = (
    <div className={cx(c.sheet, align === "start" && c.sheetStart)} style={style}>
      <span className={c.sheetCorner} />
      {cols.map((h, i) => (
        <span key={i} className={c.sheetHead}>
          {h}
        </span>
      ))}
      {rows.map((r, i) => (
        <div key={i} className={c.sheetRow}>
          <div className={c.sheetName}>
            <span>{r.name}</span>
            {r.token && <code>{r.token}</code>}
            {r.note && <span className={c.sheetNote}>{r.note}</span>}
          </div>
          {r.cells.map((cellNode, j) => (
            <div key={j} className={c.sheetCell}>
              {cellNode}
            </div>
          ))}
        </div>
      ))}
    </div>
  );
  if (ground === "noon")
    return (
      <Ground kind="noon" grain className={cx(c.sheetBox, c.sheetOnIndigo, className)}>
        {body}
      </Ground>
    );
  return <div className={cx(c.sheetBox, ground === "paper" ? c.sheetPaper : c.sheetWhite, className)}>{body}</div>;
}

/** A dash for cells where a state does not apply. */
export const NA = () => <span className={c.na}>Not used</span>;

/** A labelled measurement line for anatomy drawings. */
export function Dim({ children, style, vertical = false }: { children: ReactNode; style: CSSProperties; vertical?: boolean }) {
  return (
    <span className={cx(c.dim, vertical && c.dimV)} style={style}>
      <i />
      <b>{children}</b>
    </span>
  );
}

/** A two-up block: a large demo on the left, its rules and specification on the right. */
export function Pair({ children, ratio = "1.25fr 1fr" }: { children: ReactNode; ratio?: string }) {
  return (
    <div className={c.pair} style={{ gridTemplateColumns: ratio }}>
      {children}
    </div>
  );
}

/** A titled stage on a gradient ground, for live demos. */
export function Live({
  ground = "haze",
  title,
  hint,
  children,
  pad = 56,
  minHeight,
}: {
  ground?: "haze" | "dawn" | "dusk" | "noon" | "mist" | "white";
  title?: ReactNode;
  hint?: ReactNode;
  children: ReactNode;
  pad?: number;
  minHeight?: number;
}) {
  const inner = (
    <>
      {(title || hint) && (
        <div className={c.liveHead}>
          {title && <span className={c.liveTitle}>{title}</span>}
          {hint && <span className={c.liveHint}>{hint}</span>}
        </div>
      )}
      <div className={c.liveBody}>{children}</div>
    </>
  );
  const style = { padding: pad, minHeight } as CSSProperties;
  if (ground === "mist" || ground === "white")
    return (
      <div className={cx(c.live, ground === "mist" ? c.liveMist : c.liveWhite)} style={style}>
        {inner}
      </div>
    );
  return (
    <Ground kind={ground} grain className={cx(c.live, ground === "noon" && c.liveOnIndigo)} style={style}>
      {inner}
    </Ground>
  );
}
