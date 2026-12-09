"use client";

import { useEffect, useRef, useState, type ReactNode } from "react";
import { Spinner } from "./components";
import s from "./feedback.module.css";

/*
 * Feedback: toast, banner, tooltip, progress, spinner, skeleton.
 * Success is the lime mark and waiting the lilac mark (DESIGN.md: there is
 * no green and no yellow). Error red is for errors only.
 */

export { Spinner };

const cx = (...c: (string | false | undefined | null)[]) => c.filter(Boolean).join(" ");

export type Tone = "info" | "success" | "waiting" | "error";

function ToneGlyph({ tone }: { tone: Tone }) {
  return (
    <span className={cx(s.glyph, s[`g_${tone}`])} aria-hidden>
      <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.4" strokeLinecap="round" strokeLinejoin="round">
        {tone === "success" && <path d="m5 12.5 4.5 4.5L19 7.5" />}
        {tone === "error" && <path d="M12 6.5v7M12 17.5v.01" />}
        {tone === "info" && <path d="M12 11v6.5M12 6.75v.01" />}
        {tone === "waiting" && <path d="M12 7v5l3 2" />}
      </svg>
    </span>
  );
}

function Close({ onClick, label = "Dismiss" }: { onClick?: () => void; label?: string }) {
  return (
    <button type="button" className={s.close} onClick={onClick} aria-label={label}>
      <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.75" strokeLinecap="round" aria-hidden>
        <path d="M7 7l10 10M17 7 7 17" />
      </svg>
    </button>
  );
}

/* ---------- Toast ---------- */

export function Toast({
  tone = "success",
  title,
  children,
  action,
  onAction,
  onClose,
  className,
}: {
  tone?: Tone;
  title: ReactNode;
  children?: ReactNode;
  /** A single text action, such as Undo or View. */
  action?: string;
  onAction?: () => void;
  onClose?: () => void;
  className?: string;
}) {
  return (
    <div className={cx(s.toast, className)} role={tone === "error" ? "alert" : "status"}>
      <ToneGlyph tone={tone} />
      <div className={s.toastText}>
        <span className={s.toastTitle}>{title}</span>
        {children && <span className={s.toastBody}>{children}</span>}
      </div>
      {action && (
        <button type="button" className={s.toastAction} onClick={onAction}>
          {action}
        </button>
      )}
      <Close onClick={onClose} />
    </div>
  );
}

export type ToastItem = { id: number; tone: Tone; title: string; body?: string; action?: string };

/** A stack of toasts in the bottom right of its container. Each leaves after `ttl` ms. */
export function ToastStack({ items, onDismiss, ttl = 5000 }: { items: ToastItem[]; onDismiss: (id: number) => void; ttl?: number }) {
  return (
    <div className={s.stack} aria-live="polite">
      {items.map((t) => (
        <TimedToast key={t.id} item={t} onDismiss={onDismiss} ttl={ttl} />
      ))}
    </div>
  );
}

function TimedToast({ item, onDismiss, ttl }: { item: ToastItem; onDismiss: (id: number) => void; ttl: number }) {
  const [leaving, setLeaving] = useState(false);
  const cb = useRef(onDismiss);
  useEffect(() => {
    cb.current = onDismiss;
  });
  useEffect(() => {
    const a = window.setTimeout(() => setLeaving(true), ttl);
    const b = window.setTimeout(() => cb.current(item.id), ttl + 240);
    return () => {
      window.clearTimeout(a);
      window.clearTimeout(b);
    };
  }, [item.id, ttl]);
  return (
    <Toast
      tone={item.tone}
      title={item.title}
      action={item.action}
      className={cx(s.enter, leaving && s.leave)}
      onAction={() => onDismiss(item.id)}
      onClose={() => {
        setLeaving(true);
        window.setTimeout(() => onDismiss(item.id), 240);
      }}
    >
      {item.body}
    </Toast>
  );
}

/* ---------- Banner ---------- */

export function Banner({
  tone = "info",
  title,
  children,
  action,
  onClose,
  className,
}: {
  tone?: Tone;
  title?: ReactNode;
  children: ReactNode;
  action?: ReactNode;
  onClose?: () => void;
  className?: string;
}) {
  return (
    <div className={cx(s.banner, s[`b_${tone}`], className)} role={tone === "error" ? "alert" : "status"}>
      <ToneGlyph tone={tone} />
      <div className={s.bannerText}>
        {title && <span className={s.bannerTitle}>{title}</span>}
        <span>{children}</span>
      </div>
      {action && <div className={s.bannerAction}>{action}</div>}
      {onClose && <Close onClick={onClose} />}
    </div>
  );
}

/* ---------- Tooltip ---------- */

export function Tooltip({
  label,
  side = "top",
  open = false,
  children,
}: {
  label: ReactNode;
  side?: "top" | "bottom" | "left" | "right";
  /** Show it without hover (for state sheets). */
  open?: boolean;
  children: ReactNode;
}) {
  return (
    <span className={cx(s.tipWrap, open && s.tipOpen)}>
      {children}
      <span role="tooltip" className={cx(s.tip, s[`tip_${side}`])}>
        {label}
      </span>
    </span>
  );
}

/* ---------- Progress ---------- */

export function Progress({
  value,
  max = 100,
  label,
  detail,
  indeterminate = false,
  size = 6,
  onIndigo = false,
  className,
}: {
  value?: number;
  max?: number;
  label?: ReactNode;
  /** Right-aligned, such as "24 of 40". Defaults to a percentage. */
  detail?: ReactNode;
  indeterminate?: boolean;
  size?: 4 | 6 | 8;
  onIndigo?: boolean;
  className?: string;
}) {
  const pct = Math.max(0, Math.min(100, ((value ?? 0) / max) * 100));
  return (
    <div className={cx(s.progress, onIndigo && s.progressOnIndigo, className)}>
      {(label || detail) && (
        <div className={s.progressHead}>
          <span>{label}</span>
          <span className={s.progressDetail}>{detail ?? (indeterminate ? null : `${Math.round(pct)}%`)}</span>
        </div>
      )}
      <div
        className={s.track}
        style={{ height: size }}
        role="progressbar"
        aria-valuemin={0}
        aria-valuemax={max}
        aria-valuenow={indeterminate ? undefined : value}
        aria-label={typeof label === "string" ? label : "Progress"}
      >
        <span className={cx(s.fill, indeterminate && s.indeterminate)} style={indeterminate ? undefined : { width: `${pct}%` }} />
      </div>
    </div>
  );
}

/** Progress in steps: one segment per step, done in ink, current in indigo. */
export function StepProgress({ steps = 7, current = 3, className }: { steps?: number; current?: number; className?: string }) {
  return (
    <div className={cx(s.segments, className)} role="progressbar" aria-valuemin={1} aria-valuemax={steps} aria-valuenow={current}>
      {Array.from({ length: steps }, (_, i) => (
        <span key={i} className={i + 1 < current ? s.segDone : i + 1 === current ? s.segNow : undefined} />
      ))}
    </div>
  );
}

/* ---------- Skeleton ---------- */

export function Skeleton({
  width = "100%",
  height = 14,
  round = false,
  radius,
  className,
}: {
  width?: number | string;
  height?: number;
  round?: boolean;
  radius?: string;
  className?: string;
}) {
  return <span className={cx(s.skeleton, className)} style={{ width, height, borderRadius: round ? "var(--radius-full)" : radius }} aria-hidden />;
}

/** Lines of text loading: the last line is shorter, as real text is. */
export function SkeletonText({ lines = 3, gap = 10 }: { lines?: number; gap?: number }) {
  return (
    <span className={s.skelLines} style={{ gap }} aria-hidden>
      {Array.from({ length: lines }, (_, i) => (
        <Skeleton key={i} width={i === lines - 1 ? "62%" : "100%"} />
      ))}
    </span>
  );
}
