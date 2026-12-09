"use client";

import { useState, type ReactNode } from "react";
import { LINES, SAMPLE_RUN, type Showcase, type Verdict } from "../_brand/content";
import { Arrow, Bubble, DateReadout, Ground, Spinner, Tag, VerdictList } from "./components";
import s from "./product.module.css";

/*
 * Product pieces: the parts only Meridian has. The prompt with its states,
 * chat with Astra, verdict cards and tallies, the date card, the showcase
 * card and the app frame the product's screens are built in.
 */

const cx = (...c: (string | false | undefined | null)[]) => c.filter(Boolean).join(" ");

/* ---------- Prompt ---------- */

export type PromptState = "default" | "hover" | "focus" | "sending" | "disabled";

function Clip() {
  return (
    <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round" aria-hidden>
      <path d="m19 11.5-6.9 6.9a4.5 4.5 0 0 1-6.4-6.4l7.1-7.1a3 3 0 0 1 4.2 4.2l-7 7a1.5 1.5 0 0 1-2.1-2.1l6.5-6.5" />
    </svg>
  );
}

/**
 * The prompt: a white pill, the placeholder in ink 2, a indigo send circle.
 * Works on its own (type, press Enter); pass onSubmit to receive the idea.
 */
export function Prompt({
  defaultValue = "",
  placeholder = LINES.prompt,
  state = "default",
  note = LINES.noAccount,
  size = "hero",
  attach = false,
  onSubmit,
  busy,
  className,
  label = "Your business idea",
}: {
  defaultValue?: string;
  placeholder?: string;
  /** A static state for state sheets; real focus and hover also work. */
  state?: PromptState;
  /** The caption under it. Pass false for none. */
  note?: ReactNode | false;
  /** hero: 66px, for the website and the start screen. compact: 56px, for chat. */
  size?: "hero" | "compact";
  attach?: boolean;
  onSubmit?: (idea: string) => void;
  /** Controlled sending state. */
  busy?: boolean;
  className?: string;
  label?: string;
}) {
  const [text, setText] = useState(defaultValue);
  const sending = busy ?? state === "sending";
  const disabled = state === "disabled";
  return (
    <div className={cx(s.promptWrap, className)}>
      <form
        className={cx(s.prompt, size === "compact" && s.promptCompact, state === "hover" && s.isHover, state === "focus" && s.isFocus, disabled && s.promptOff)}
        onSubmit={(e) => {
          e.preventDefault();
          if (!text.trim() || sending || disabled) return;
          onSubmit?.(text.trim());
        }}
      >
        {attach && (
          <button type="button" className={s.attach} aria-label="Attach a file" disabled={disabled}>
            <Clip />
          </button>
        )}
        <input
          className={s.promptInput}
          value={text}
          onChange={(e) => setText(e.target.value)}
          placeholder={placeholder}
          aria-label={label}
          readOnly={sending}
          disabled={disabled}
        />
        <button type="submit" className={s.send} aria-label={sending ? "Sending" : "Send"} disabled={disabled} aria-busy={sending || undefined}>
          {sending ? <Spinner size={20} /> : <Arrow />}
        </button>
      </form>
      {note !== false && note && <p className={cx(s.promptNote, size === "compact" && s.promptNoteCompact)}>{note}</p>}
    </div>
  );
}

/* ---------- Chat ---------- */

export function Message({ from, time, children, status }: { from: "astra" | "founder"; time?: string; children: ReactNode; status?: ReactNode }) {
  return (
    <div className={cx(s.msg, from === "founder" ? s.msgFounder : s.msgAstra)}>
      <Bubble from={from}>{children}</Bubble>
      {(time || status) && (
        <span className={s.msgMeta}>
          {status}
          {time}
        </span>
      )}
    </div>
  );
}

/** Astra is working: three dots that breathe, and what it is doing in words. */
export function Thinking({ children = "Astra is asking 40 gym owners" }: { children?: ReactNode }) {
  return (
    <div className={s.thinking} role="status">
      <span className={s.dots} aria-hidden>
        <i />
        <i />
        <i />
      </span>
      <span>{children}</span>
    </div>
  );
}

/** A divider in a chat thread: a day, or a stage starting. */
export function ChatDivider({ children }: { children: ReactNode }) {
  return (
    <div className={s.divider}>
      <span>{children}</span>
    </div>
  );
}

/** An item Astra produced, shown inside the chat as a small card. */
export function ArtifactChip({ icon, title, meta }: { icon?: ReactNode; title: ReactNode; meta?: ReactNode }) {
  return (
    <div className={s.artifact}>
      {icon && <span className={s.artifactIcon}>{icon}</span>}
      <span className={s.artifactText}>
        <span className={s.artifactTitle}>{title}</span>
        {meta && <span className={s.artifactMeta}>{meta}</span>}
      </span>
    </div>
  );
}

/* ---------- Verdicts ---------- */

type Row = { feature: string; verdict: Verdict; reason: string };

/** The three counts above a verdict list, each in its own mark. */
export function VerdictTally({ rows = SAMPLE_RUN.features }: { rows?: readonly Row[] }) {
  const n = (v: Verdict) => rows.filter((r) => r.verdict === v).length;
  return (
    <div className={s.tally}>
      <span className={s.tallyItem}>
        <b className={s.tallyNum}>{n("build")}</b>
        <mark className={s.tBuild}>build</mark>
      </span>
      <span className={s.tallyItem}>
        <b className={s.tallyNum}>{n("defer")}</b>
        <span className={s.tDefer}>defer</span>
      </span>
      <span className={s.tallyItem}>
        <b className={s.tallyNum}>{n("kill")}</b>
        <span className={s.tKill}>kill</span>
      </span>
    </div>
  );
}

/** A sample run's verdicts on one card: the idea, who was asked, the tally and the list. */
export function VerdictCard({
  idea = SAMPLE_RUN.idea,
  asked = SAMPLE_RUN.asked,
  rows = SAMPLE_RUN.features,
  example = true,
  children,
  className,
}: {
  idea?: string;
  asked?: string;
  rows?: readonly Row[];
  example?: boolean;
  /** Replace the list, for example with the interactive VerdictPlayground. */
  children?: ReactNode;
  className?: string;
}) {
  return (
    <div className={cx(s.card, className)}>
      <div className={s.cardHead}>
        <div className={s.cardTitleBox}>
          <span className={s.cardKicker}>Verdicts</span>
          <span className={s.cardTitle}>{idea}</span>
          <span className={s.cardMeta}>Asked {asked}</span>
        </div>
        {example && <Tag>Sample run on an example idea</Tag>}
      </div>
      <VerdictTally rows={rows} />
      {children ?? <VerdictList rows={rows} />}
    </div>
  );
}

/* ---------- Date ---------- */

export function DateCard({ days = SAMPLE_RUN.viabilityInDays, compact = false, className }: { days?: number; compact?: boolean; className?: string }) {
  return (
    <div className={cx(s.card, className)}>
      <div className={s.cardHead}>
        <span className={s.cardKicker}>Revenue Viability Date</span>
        <Tag>Example forecast</Tag>
      </div>
      <DateReadout days={days} compact={compact} />
    </div>
  );
}

/* ---------- Showcase ---------- */

/**
 * One of the real products built with Meridian: the founder's idea before the
 * noon line, the product after it, with its line and its real status.
 * wide: a full-width row. tall: a narrow card for grids of three.
 */
export function ShowcaseCard({ showcase, layout = "wide", className }: { showcase: Showcase; layout?: "wide" | "tall"; className?: string }) {
  if (layout === "tall")
    return (
      <article className={cx(s.showTall, className)}>
        <Ground kind="noon" grain className={s.showTallTop}>
          <span className={s.showLabel}>{showcase.status}</span>
          <span className={s.showName}>{showcase.name}</span>
        </Ground>
        <div className={s.showTallBody}>
          <span className={s.showLabelInk}>The idea</span>
          <span className={s.showIdea}>“{showcase.idea}”</span>
          <p className={s.showText}>{showcase.line}</p>
        </div>
      </article>
    );
  return (
    <article className={cx(s.showcase, className)}>
      <Ground kind="dawn" grain className={s.showBefore}>
        <span className={s.showLabelInk}>The idea, as a founder typed it</span>
        <span className={s.showIdeaLg}>“{showcase.idea}”</span>
      </Ground>
      <Ground kind="noon" grain className={s.showAfter}>
        <span className={s.showHead}>
          <span className={s.showLabel}>The product</span>
          <Tag kind="status">{showcase.status}</Tag>
        </span>
        <span className={s.showNameLg}>{showcase.name}</span>
        <span className={s.showLine2}>{showcase.line}</span>
      </Ground>
      <span className={s.showLine} aria-hidden />
    </article>
  );
}

/* ---------- App frame ---------- */

/** The product's frame: side nav on mist at the left, everything else on paper. */
export function AppFrame({ side, children, className }: { side: ReactNode; children: ReactNode; className?: string }) {
  return (
    <div className={cx(s.app, className)}>
      <div className={s.appSide}>{side}</div>
      <div className={s.appMain}>{children}</div>
    </div>
  );
}
