import type { CSSProperties, ReactNode } from "react";
import { LINES, SAMPLE_RUN, STAGES, type Verdict } from "../_brand/content";
import { LanyardDiagram } from "../brand/Diagram";
import s from "./ds.module.css";

/*
 * Meridian design system components (see /DESIGN.md). Server components;
 * the interactive versions are in interactive.tsx.
 */

const cx = (...c: (string | false | undefined)[]) => c.filter(Boolean).join(" ");

export { s as ds };

/* ---------- Brand ---------- */

export function Mark({ onIndigo = false, size }: { onIndigo?: boolean; size?: number }) {
  return <span className={cx(s.mark, onIndigo && s.markOnIndigo)} style={size ? { fontSize: size } : undefined} aria-hidden />;
}

export function Wordmark({ onIndigo = false, size }: { onIndigo?: boolean; size?: number }) {
  return (
    <span className={cx(s.wordmark, onIndigo && s.wordmarkOnIndigo)} style={size ? { fontSize: size } : undefined}>
      <Mark onIndigo={onIndigo} />
      Meridian
    </span>
  );
}

/* ---------- Actions ---------- */

export type ButtonVariant =
  | "primary"
  | "primaryActive"
  | "onIndigo"
  | "secondary"
  | "secondaryOnIndigo"
  | "quiet"
  | "quietOnIndigo"
  | "destructive";

export type ButtonSize = 36 | 48 | 56;

/** A static state, so every state can be shown side by side. Real buttons get these from the pointer and keyboard. */
export type ButtonState = "default" | "hover" | "pressed" | "focus";

const STATE_CLASS: Record<ButtonState, string | undefined> = {
  default: undefined,
  hover: s.isHover,
  pressed: s.isPressed,
  focus: s.isFocus,
};

const SIZE_CLASS: Record<ButtonSize, string | undefined> = { 36: s.size36, 48: undefined, 56: s.size56 };

/** A small rotating ring in the current colour. Used by loading buttons, lists and cards. */
export function Spinner({ size = 18, label }: { size?: number; label?: string }) {
  return <span className={s.spinner} style={{ width: size, height: size }} role={label ? "status" : undefined} aria-label={label} aria-hidden={label ? undefined : true} />;
}

export function Button({
  variant = "primary",
  size = 48,
  state = "default",
  icon,
  iconAfter,
  loading = false,
  disabled = false,
  full = false,
  type = "button",
  onClick,
  className,
  children,
  ...aria
}: {
  variant?: ButtonVariant;
  size?: ButtonSize;
  state?: ButtonState;
  /** An icon before the label (20px; 18px at size 36). */
  icon?: ReactNode;
  /** An icon after the label. Use for "opens elsewhere" or a menu chevron, not as decoration. */
  iconAfter?: ReactNode;
  loading?: boolean;
  disabled?: boolean;
  /** Fill the width of the parent. */
  full?: boolean;
  type?: "button" | "submit" | "reset";
  onClick?: () => void;
  className?: string;
  children: ReactNode;
  "aria-label"?: string;
  "aria-haspopup"?: "menu" | "dialog" | "listbox" | true;
  "aria-expanded"?: boolean;
}) {
  const v = variant === "primaryActive" ? s.primary : s[variant];
  const st = variant === "primaryActive" ? s.isPressed : STATE_CLASS[state];
  return (
    <button
      type={type}
      className={cx(s.btn, v, SIZE_CLASS[size], st, loading && s.isLoading, full && s.btnFull, className)}
      disabled={disabled}
      aria-busy={loading || undefined}
      onClick={onClick}
      {...aria}
    >
      {loading ? <Spinner size={size === 36 ? 16 : 18} /> : icon}
      <span>{children}</span>
      {!loading && iconAfter}
    </button>
  );
}

/** A round button holding one icon. Always give it a label for screen readers. */
export function IconButton({
  label,
  icon,
  variant = "secondary",
  size = 48,
  state = "default",
  disabled = false,
  loading = false,
  onClick,
  className,
}: {
  label: string;
  icon: ReactNode;
  variant?: Exclude<ButtonVariant, "primaryActive">;
  size?: ButtonSize;
  state?: ButtonState;
  disabled?: boolean;
  loading?: boolean;
  onClick?: () => void;
  className?: string;
}) {
  return (
    <button
      type="button"
      className={cx(s.btn, s.iconBtn, s[variant], SIZE_CLASS[size], STATE_CLASS[state], loading && s.isLoading, className)}
      disabled={disabled}
      aria-label={label}
      aria-busy={loading || undefined}
      onClick={onClick}
    >
      {loading ? <Spinner size={size === 36 ? 16 : 18} /> : icon}
    </button>
  );
}

export function Arrow() {
  return (
    <svg width="20" height="20" viewBox="0 0 20 20" fill="none" aria-hidden>
      <path d="M4 10h11M11 5l5 5-5 5" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" />
    </svg>
  );
}

export function SendButton({
  disabled = false,
  loading = false,
  type = "button",
  onClick,
  label = "Send",
}: {
  disabled?: boolean;
  loading?: boolean;
  type?: "button" | "submit";
  onClick?: () => void;
  label?: string;
} = {}) {
  return (
    <button type={type} className={s.send} aria-label={label} disabled={disabled} aria-busy={loading || undefined} onClick={onClick}>
      {loading ? <Spinner size={20} /> : <Arrow />}
    </button>
  );
}

export function PromptBar({ note = true, value }: { note?: boolean; value?: string }) {
  return (
    <div>
      <div className={s.prompt}>
        <input className={s.promptInput} placeholder={LINES.prompt} defaultValue={value} aria-label="Your business idea" />
        <SendButton />
      </div>
      {note && <p className={s.promptNote}>{LINES.noAccount}</p>}
    </div>
  );
}

export function TextInput({
  label,
  placeholder,
  value,
  state = "default",
  message,
}: {
  label: string;
  placeholder?: string;
  value?: string;
  state?: "default" | "focus" | "error";
  message?: string;
}) {
  return (
    <label className={s.field}>
      <span className={s.fieldLabel}>{label}</span>
      <input
        className={cx(s.input, state === "focus" && s.inputFocus, state === "error" && s.inputError)}
        placeholder={placeholder}
        defaultValue={value}
        aria-invalid={state === "error" || undefined}
      />
      {message && <span className={s.fieldMessage}>{message}</span>}
    </label>
  );
}

/* ---------- Tags ---------- */

export function Tag({ kind = "example", children }: { kind?: "example" | "status"; children: ReactNode }) {
  return <span className={cx(s.tag, kind === "example" ? s.tagExample : s.tagStatus)}>{children}</span>;
}

/* ---------- Cards ---------- */

export function Card({
  children,
  compact = false,
  lifted = false,
  className,
}: {
  children: ReactNode;
  compact?: boolean;
  lifted?: boolean;
  className?: string;
}) {
  return <div className={cx(s.card, compact && s.cardCompact, lifted && s.lifted, className)}>{children}</div>;
}

/* ---------- Verdicts ---------- */

export function VerdictMark({ verdict, children }: { verdict: Verdict; children: ReactNode }) {
  if (verdict === "build") return <mark className={s.build}>{children}</mark>;
  if (verdict === "defer")
    return (
      <span className={s.defer}>
        <b>defer</b> {children}
      </span>
    );
  return (
    <span className={s.kill}>
      <b>kill</b> <s>{children}</s>
    </span>
  );
}

export function VerdictList({ rows = SAMPLE_RUN.features }: { rows?: readonly { feature: string; verdict: Verdict; reason: string }[] }) {
  return (
    <ul className={s.verdicts}>
      {rows.map((r) => (
        <li key={r.feature} className={s.verdictRow}>
          <span className={s.feature}>
            <VerdictMark verdict={r.verdict}>{r.feature}</VerdictMark>
          </span>
          <span className={s.reason}>{r.reason}</span>
        </li>
      ))}
    </ul>
  );
}

/* ---------- Stages ---------- */

export function StageSteps({ current = 3 }: { current?: number }) {
  return (
    <ol className={s.stages}>
      {STAGES.map((st) => (
        <li key={st.n} className={cx(s.stage, st.n < current && s.stageDone, st.n === current && s.stageNow)}>
          <span className={s.step}>{st.n}</span>
          <span>{st.n === current ? <mark className={s.build}>{st.name}</mark> : st.name}</span>
        </li>
      ))}
    </ol>
  );
}

/* ---------- Date ---------- */

export function DateReadout({ days = SAMPLE_RUN.viabilityInDays, compact = false }: { days?: number; compact?: boolean }) {
  const weeks = Math.ceil(days / 7);
  return (
    <div>
      <div className={cx(s.numeral, s.dateNum)} style={compact ? { fontSize: 112 } : undefined}>
        {days}
        <span>days</span>
      </div>
      <p className={s.caption} style={{ margin: "16px 0 18px" }}>
        to the Revenue Viability Date: the day this example starts paying for itself.
      </p>
      <div className={s.weeks} aria-hidden>
        {Array.from({ length: weeks }, (_, i) => (
          <i key={i} className={i === weeks - 1 ? s.weekNow : undefined} style={{ height: `${24 + (i / (weeks - 1)) * 76}%` }} />
        ))}
      </div>
    </div>
  );
}

/* ---------- Chat ---------- */

export function Bubble({ from, children }: { from: "astra" | "founder"; children: ReactNode }) {
  return (
    <div className={cx(s.bubble, from === "astra" ? s.astra : s.founder)}>
      {from === "astra" && <span className={s.speaker}>Astra</span>}
      {children}
    </div>
  );
}

export function Chat({ children }: { children: ReactNode }) {
  return <div className={s.chat}>{children}</div>;
}

/* ---------- Build sheet ---------- */

export function Band({ word = "Physical products" }: { word?: string }) {
  return (
    <div className={s.band}>
      <span className={s.bandWord}>{word}</span>
      <svg width="40" height="40" viewBox="0 0 48 48" aria-hidden>
        <path d="M10 38 38 10M16 10h22v22" fill="none" stroke="currentColor" strokeWidth="5" strokeLinecap="square" />
      </svg>
    </div>
  );
}

export function SpecTable({ head = ["Stage", "Output"], rows }: { head?: [string, string]; rows: [string, string][] }) {
  return (
    <table className={cx(s.spec, s.specTable)}>
      <thead>
        <tr>
          <th>{head[0]}</th>
          <th>{head[1]}</th>
        </tr>
      </thead>
      <tbody>
        {rows.map(([a, b]) => (
          <tr key={a}>
            <td>{a}</td>
            <td>{b}</td>
          </tr>
        ))}
      </tbody>
    </table>
  );
}

export function Drawing() {
  return <LanyardDiagram className={s.drawing} />;
}

/* ---------- Grounds ---------- */

export function Ground({
  kind,
  grain = false,
  className,
  children,
  style,
}: {
  kind: "dawn" | "noon" | "haze" | "dusk";
  grain?: boolean;
  className?: string;
  children?: ReactNode;
  style?: CSSProperties;
}) {
  return (
    <div className={cx(s[kind], className)} style={{ position: "relative", ...style }}>
      {grain && <div className={s.grain} />}
      {children}
    </div>
  );
}

export function NoonLine() {
  return <div className={s.noonLine} />;
}
