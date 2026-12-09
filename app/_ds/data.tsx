import type { CSSProperties, ReactNode } from "react";
import s from "./data.module.css";

/*
 * Data display: table, badge, avatar and group, stat, list. Server-safe (no
 * hooks); interactive tables wrap <Table> in a client component.
 */

const cx = (...c: (string | false | undefined | null)[]) => c.filter(Boolean).join(" ");

/* ---------- Table ---------- */

export type Column = {
  label: ReactNode;
  align?: "left" | "right" | "center";
  width?: number | string;
  /** Show a sort control; "asc" or "desc" marks the sorted column. */
  sort?: "none" | "asc" | "desc";
  onSort?: () => void;
};

function SortGlyph({ dir }: { dir: "none" | "asc" | "desc" }) {
  return (
    <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.75" strokeLinecap="round" strokeLinejoin="round" aria-hidden>
      <path d="m8.5 9.5 3.5-3.5 3.5 3.5" opacity={dir === "desc" ? 0.3 : 1} />
      <path d="m8.5 14.5 3.5 3.5 3.5-3.5" opacity={dir === "asc" ? 0.3 : 1} />
    </svg>
  );
}

export function Table({
  columns,
  rows,
  selected = [],
  hover,
  dense = false,
  caption,
  className,
}: {
  columns: readonly Column[];
  rows: readonly ReactNode[][];
  /** Row indexes drawn as selected. */
  selected?: readonly number[];
  /** A row index drawn in its hover state (for state sheets). */
  hover?: number;
  dense?: boolean;
  caption?: ReactNode;
  className?: string;
}) {
  return (
    <div className={cx(s.tableBox, className)}>
      <table className={cx(s.table, dense && s.dense)}>
        {caption && <caption className={s.caption}>{caption}</caption>}
        <thead>
          <tr>
            {columns.map((c, i) => (
              <th
                key={i}
                style={{ width: c.width, textAlign: c.align }}
                aria-sort={c.sort === "asc" ? "ascending" : c.sort === "desc" ? "descending" : undefined}
              >
                {c.sort ? (
                  <button type="button" className={cx(s.sortBtn, c.sort !== "none" && s.sorted)} onClick={c.onSort}>
                    {c.label}
                    <SortGlyph dir={c.sort} />
                  </button>
                ) : (
                  c.label
                )}
              </th>
            ))}
          </tr>
        </thead>
        <tbody>
          {rows.map((r, i) => (
            <tr key={i} className={cx(selected.includes(i) && s.rowOn, hover === i && s.rowHover)} aria-selected={selected.includes(i) || undefined}>
              {r.map((cell, j) => (
                <td key={j} style={{ textAlign: columns[j]?.align }}>
                  {cell}
                </td>
              ))}
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  );
}

/* ---------- Badge ---------- */

export type BadgeTone = "neutral" | "indigo" | "ink" | "build" | "defer" | "kill" | "error" | "outline";

/**
 * Small labels. indigo: a real status. outline: "Example". build, defer and
 * kill: verdicts only. error: something failed. ink and neutral: counts and
 * plain facts.
 */
export function Badge({ tone = "neutral", dot = false, children, className }: { tone?: BadgeTone; dot?: boolean; children: ReactNode; className?: string }) {
  return (
    <span className={cx(s.badge, s[`b_${tone}`], className)}>
      {dot && <i className={s.dot} />}
      {children}
    </span>
  );
}

/** A number on a dot, for unread counts on an icon or avatar. */
export function Count({ n, max = 99 }: { n: number; max?: number }) {
  return <span className={s.count}>{n > max ? `${max}+` : n}</span>;
}

/* ---------- Avatar ---------- */

export type AvatarSize = 24 | 32 | 40 | 56;

const TINTS = ["t1", "t2", "t3", "t4"] as const;

const initials = (name: string) =>
  name
    .split(/\s+/)
    .filter(Boolean)
    .slice(0, 2)
    .map((w) => w[0]?.toUpperCase())
    .join("");

/**
 * A person shown by their initials (Meridian does not invent faces), or Astra.
 * Tints come from the indigo and neutral scales only, picked from the name.
 */
export function Avatar({
  name,
  size = 32,
  astra = false,
  status,
  className,
}: {
  name: string;
  size?: AvatarSize;
  /** Astra, the agent: indigo with a white A. */
  astra?: boolean;
  /** A small dot: online (indigo) or busy (ink). */
  status?: "online" | "busy";
  className?: string;
}) {
  const tint = TINTS[[...name].reduce((a, ch) => a + ch.charCodeAt(0), 0) % TINTS.length];
  return (
    <span
      className={cx(s.avatar, astra ? s.astra : s[tint], className)}
      style={{ "--av": `${size}px` } as CSSProperties}
      role="img"
      aria-label={astra ? "Astra" : name}
    >
      {astra ? "A" : initials(name)}
      {status && <i className={cx(s.status, status === "busy" && s.busy)} />}
    </span>
  );
}

export function AvatarGroup({ names, max = 4, size = 32 }: { names: readonly string[]; max?: number; size?: AvatarSize }) {
  const shown = names.slice(0, max);
  const rest = names.length - shown.length;
  return (
    <span className={s.group} style={{ "--av": `${size}px` } as CSSProperties}>
      {shown.map((n) => (
        <Avatar key={n} name={n} size={size} />
      ))}
      {rest > 0 && (
        <span className={cx(s.avatar, s.more)} style={{ "--av": `${size}px` } as CSSProperties} aria-label={`${rest} more`}>
          +{rest}
        </span>
      )}
    </span>
  );
}

/* ---------- Stat ---------- */

export function Stat({
  value,
  unit,
  label,
  note,
  size = "md",
  tone = "ink",
  className,
}: {
  value: ReactNode;
  unit?: ReactNode;
  label: ReactNode;
  note?: ReactNode;
  /** lg: display-lg numerals; md: display-md; sm: display-sm. */
  size?: "sm" | "md" | "lg";
  /** indigo for the one number that matters on a screen. */
  tone?: "ink" | "indigo";
  className?: string;
}) {
  return (
    <div className={cx(s.stat, s[`stat_${size}`], className)}>
      <span className={s.statLabel}>{label}</span>
      <span className={cx(s.statValue, tone === "indigo" && s.statIndigo)}>
        {value}
        {unit && <span className={s.statUnit}>{unit}</span>}
      </span>
      {note && <span className={s.statNote}>{note}</span>}
    </div>
  );
}

/* ---------- List ---------- */

export function List({ children, inset = false, className }: { children: ReactNode; inset?: boolean; className?: string }) {
  return <ul className={cx(s.list, inset && s.listInset, className)}>{children}</ul>;
}

export function ListItem({
  lead,
  title,
  meta,
  trailing,
  selected = false,
  hover = false,
  className,
}: {
  /** An icon, avatar or stage dot. */
  lead?: ReactNode;
  title: ReactNode;
  /** A second line in ink 2. */
  meta?: ReactNode;
  /** A badge, time, count or action at the right. */
  trailing?: ReactNode;
  selected?: boolean;
  hover?: boolean;
  className?: string;
}) {
  return (
    <li className={cx(s.li, selected && s.liOn, hover && s.liHover, className)}>
      {lead && <span className={s.liLead}>{lead}</span>}
      <span className={s.liText}>
        <span className={s.liTitle}>{title}</span>
        {meta && <span className={s.liMeta}>{meta}</span>}
      </span>
      {trailing && <span className={s.liTrail}>{trailing}</span>}
    </li>
  );
}
