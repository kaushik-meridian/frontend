"use client";

import { useId, useState, type ChangeEvent, type ReactNode } from "react";
import s from "./controls.module.css";

/*
 * Form controls: text field, text area, select, search, checkbox, radio,
 * toggle, segmented control and chips. Built only from DESIGN.md tokens.
 *
 * Every control works for real (uncontrolled by default, controlled when you
 * pass `value`/`checked` and `onChange`). The `state` prop draws a static
 * state ("hover", "focus") so a sheet can show every state side by side.
 */

const cx = (...c: (string | false | undefined | null)[]) => c.filter(Boolean).join(" ");

export type FieldState = "default" | "hover" | "focus";

const STATE: Record<FieldState, string | undefined> = { default: undefined, hover: s.isHover, focus: s.isFocus };

/* ---------- Small glyphs the controls draw themselves ---------- */

function Chevron() {
  return (
    <svg className={s.glyph} width="20" height="20" viewBox="0 0 24 24" fill="none" aria-hidden>
      <path d="m7 10 5 5 5-5" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round" />
    </svg>
  );
}

function Magnifier() {
  return (
    <svg className={s.glyph} width="20" height="20" viewBox="0 0 24 24" fill="none" aria-hidden>
      <circle cx="11" cy="11" r="6.25" stroke="currentColor" strokeWidth="1.5" />
      <path d="m15.75 15.75 4 4" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" />
    </svg>
  );
}

function Cross({ size = 16 }: { size?: number }) {
  return (
    <svg width={size} height={size} viewBox="0 0 24 24" fill="none" aria-hidden>
      <path d="M7 7l10 10M17 7 7 17" stroke="currentColor" strokeWidth="1.75" strokeLinecap="round" />
    </svg>
  );
}

function Tick({ size = 14 }: { size?: number }) {
  return (
    <svg width={size} height={size} viewBox="0 0 24 24" fill="none" aria-hidden>
      <path d="m5 12.5 4.5 4.5L19 7.5" stroke="currentColor" strokeWidth="2.6" strokeLinecap="round" strokeLinejoin="round" />
    </svg>
  );
}

function Alert() {
  return (
    <svg width="16" height="16" viewBox="0 0 24 24" fill="none" aria-hidden>
      <circle cx="12" cy="12" r="9" stroke="currentColor" strokeWidth="1.75" />
      <path d="M12 7.5v5.5" stroke="currentColor" strokeWidth="1.75" strokeLinecap="round" />
      <circle cx="12" cy="16.4" r="1.1" fill="currentColor" />
    </svg>
  );
}

/* ---------- Field: label, control, help or error ---------- */

export function Field({
  id,
  label,
  optional = false,
  help,
  error,
  counter,
  disabled = false,
  children,
  className,
}: {
  id: string;
  label: ReactNode;
  optional?: boolean;
  help?: ReactNode;
  error?: ReactNode;
  counter?: ReactNode;
  disabled?: boolean;
  children: ReactNode;
  className?: string;
}) {
  return (
    <div className={cx(s.field, disabled && s.fieldOff, className)}>
      <div className={s.labelRow}>
        <label htmlFor={id} className={s.label}>
          {label}
        </label>
        {optional && <span className={s.optional}>Optional</span>}
        {counter && <span className={s.counter}>{counter}</span>}
      </div>
      {children}
      {error ? (
        <p className={s.error} id={`${id}-msg`}>
          <Alert />
          <span>{error}</span>
        </p>
      ) : help ? (
        <p className={s.help} id={`${id}-msg`}>
          {help}
        </p>
      ) : null}
    </div>
  );
}

type InputBase = {
  label: ReactNode;
  help?: ReactNode;
  /** An error message. Says what went wrong and how to fix it. */
  error?: ReactNode;
  optional?: boolean;
  placeholder?: string;
  disabled?: boolean;
  state?: FieldState;
  name?: string;
  className?: string;
};

export function TextField({
  label,
  help,
  error,
  optional,
  placeholder,
  disabled = false,
  state = "default",
  name,
  className,
  type = "text",
  value,
  defaultValue,
  onChange,
  onBlur,
  icon,
  trailing,
  autoComplete,
}: InputBase & {
  type?: "text" | "email" | "url" | "password" | "number";
  value?: string;
  defaultValue?: string;
  onChange?: (v: string) => void;
  onBlur?: (v: string) => void;
  icon?: ReactNode;
  trailing?: ReactNode;
  autoComplete?: string;
}) {
  const id = useId();
  return (
    <Field id={id} label={label} help={help} error={error} optional={optional} disabled={disabled} className={className}>
      <div className={cx(s.control, STATE[state], !!error && s.invalid, disabled && s.off)}>
        {icon && <span className={s.lead}>{icon}</span>}
        <input
          id={id}
          className={s.input}
          type={type}
          name={name}
          placeholder={placeholder}
          disabled={disabled}
          value={value}
          defaultValue={defaultValue}
          autoComplete={autoComplete}
          onChange={onChange ? (e: ChangeEvent<HTMLInputElement>) => onChange(e.target.value) : undefined}
          onBlur={onBlur ? (e) => onBlur(e.target.value) : undefined}
          aria-invalid={error ? true : undefined}
          aria-describedby={error || help ? `${id}-msg` : undefined}
        />
        {trailing && <span className={s.trail}>{trailing}</span>}
      </div>
    </Field>
  );
}

export function TextArea({
  label,
  help,
  error,
  optional,
  placeholder,
  disabled = false,
  state = "default",
  name,
  className,
  value,
  defaultValue,
  onChange,
  rows = 4,
  maxLength,
}: InputBase & {
  value?: string;
  defaultValue?: string;
  onChange?: (v: string) => void;
  rows?: number;
  /** Shows a live count beside the label. */
  maxLength?: number;
}) {
  const id = useId();
  const [own, setOwn] = useState(defaultValue ?? "");
  const text = value ?? own;
  return (
    <Field
      id={id}
      label={label}
      help={help}
      error={error}
      optional={optional}
      disabled={disabled}
      className={className}
      counter={maxLength ? `${text.length} of ${maxLength}` : undefined}
    >
      <div className={cx(s.control, s.area, STATE[state], !!error && s.invalid, disabled && s.off)}>
        <textarea
          id={id}
          className={s.textarea}
          name={name}
          rows={rows}
          placeholder={placeholder}
          disabled={disabled}
          maxLength={maxLength}
          value={text}
          onChange={(e) => {
            setOwn(e.target.value);
            onChange?.(e.target.value);
          }}
          aria-invalid={error ? true : undefined}
          aria-describedby={error || help ? `${id}-msg` : undefined}
        />
      </div>
    </Field>
  );
}

export function Select({
  label,
  help,
  error,
  optional,
  placeholder,
  disabled = false,
  state = "default",
  name,
  className,
  options,
  value,
  defaultValue,
  onChange,
}: InputBase & {
  options: readonly string[];
  value?: string;
  defaultValue?: string;
  onChange?: (v: string) => void;
}) {
  const id = useId();
  const [own, setOwn] = useState(defaultValue ?? "");
  const current = value ?? own;
  return (
    <Field id={id} label={label} help={help} error={error} optional={optional} disabled={disabled} className={className}>
      <div className={cx(s.control, s.selectBox, STATE[state], !!error && s.invalid, disabled && s.off, !current && s.empty)}>
        <select
          id={id}
          className={s.select}
          name={name}
          disabled={disabled}
          value={current}
          onChange={(e) => {
            setOwn(e.target.value);
            onChange?.(e.target.value);
          }}
          aria-invalid={error ? true : undefined}
          aria-describedby={error || help ? `${id}-msg` : undefined}
        >
          {placeholder && (
            <option value="" disabled>
              {placeholder}
            </option>
          )}
          {options.map((o) => (
            <option key={o} value={o}>
              {o}
            </option>
          ))}
        </select>
        <span className={s.trail}>
          <Chevron />
        </span>
      </div>
    </Field>
  );
}

/** A search field: a pill with a magnifier, a clear button once filled, and an optional shortcut hint. */
export function SearchField({
  label = "Search",
  placeholder = "Search ideas, runs and reports",
  shortcut,
  state = "default",
  disabled = false,
  value,
  defaultValue,
  onChange,
  size = 44,
  className,
}: {
  label?: string;
  placeholder?: string;
  shortcut?: string;
  state?: FieldState;
  disabled?: boolean;
  value?: string;
  defaultValue?: string;
  onChange?: (v: string) => void;
  size?: 36 | 44;
  className?: string;
}) {
  const [own, setOwn] = useState(defaultValue ?? "");
  const q = value ?? own;
  const set = (v: string) => {
    setOwn(v);
    onChange?.(v);
  };
  return (
    <div className={cx(s.control, s.search, size === 36 && s.search36, STATE[state], disabled && s.off, className)} role="search">
      <span className={s.lead}>
        <Magnifier />
      </span>
      <input
        className={s.input}
        type="search"
        aria-label={label}
        placeholder={placeholder}
        disabled={disabled}
        value={q}
        onChange={(e) => set(e.target.value)}
      />
      {q && !disabled ? (
        <button type="button" className={s.clear} onClick={() => set("")} aria-label="Clear search">
          <Cross size={14} />
        </button>
      ) : (
        shortcut && <kbd className={s.kbd}>{shortcut}</kbd>
      )}
    </div>
  );
}

/* ---------- Checkbox, radio, toggle ---------- */

type CheckBase = {
  label: ReactNode;
  description?: ReactNode;
  disabled?: boolean;
  state?: FieldState;
  name?: string;
  value?: string;
  className?: string;
};

export function Checkbox({
  label,
  description,
  disabled = false,
  state = "default",
  name,
  value,
  className,
  checked,
  defaultChecked,
  indeterminate = false,
  onChange,
}: CheckBase & {
  checked?: boolean;
  defaultChecked?: boolean;
  indeterminate?: boolean;
  onChange?: (on: boolean) => void;
}) {
  return (
    <label className={cx(s.check, STATE[state], disabled && s.checkOff, className)}>
      <input
        type="checkbox"
        className={s.native}
        name={name}
        value={value}
        disabled={disabled}
        checked={checked}
        defaultChecked={defaultChecked}
        onChange={onChange ? (e) => onChange(e.target.checked) : undefined}
        ref={(el) => {
          if (el) el.indeterminate = indeterminate;
        }}
        aria-checked={indeterminate ? "mixed" : undefined}
      />
      <span className={cx(s.box, indeterminate && s.boxMixed)} aria-hidden>
        <span className={s.tick}>
          <Tick />
        </span>
        <span className={s.dash} />
      </span>
      <CheckText label={label} description={description} />
    </label>
  );
}

export function Radio({
  label,
  description,
  disabled = false,
  state = "default",
  name,
  value,
  className,
  checked,
  defaultChecked,
  onChange,
}: CheckBase & {
  checked?: boolean;
  defaultChecked?: boolean;
  onChange?: (value: string) => void;
}) {
  return (
    <label className={cx(s.check, STATE[state], disabled && s.checkOff, className)}>
      <input
        type="radio"
        className={s.native}
        name={name}
        value={value}
        disabled={disabled}
        checked={checked}
        defaultChecked={defaultChecked}
        onChange={onChange ? (e) => onChange(e.target.value) : undefined}
      />
      <span className={cx(s.box, s.round)} aria-hidden>
        <span className={s.dot} />
      </span>
      <CheckText label={label} description={description} />
    </label>
  );
}

export function Toggle({
  label,
  description,
  disabled = false,
  state = "default",
  name,
  className,
  checked,
  defaultChecked,
  onChange,
  labelFirst = false,
}: CheckBase & {
  checked?: boolean;
  defaultChecked?: boolean;
  onChange?: (on: boolean) => void;
  /** Put the label on the left and the switch on the right, as in settings lists. */
  labelFirst?: boolean;
}) {
  return (
    <label className={cx(s.check, s.toggleRow, labelFirst && s.labelFirst, STATE[state], disabled && s.checkOff, className)}>
      <input
        type="checkbox"
        role="switch"
        className={s.native}
        name={name}
        disabled={disabled}
        checked={checked}
        defaultChecked={defaultChecked}
        onChange={onChange ? (e) => onChange(e.target.checked) : undefined}
      />
      <span className={s.track} aria-hidden>
        <span className={s.knob} />
      </span>
      <CheckText label={label} description={description} />
    </label>
  );
}

function CheckText({ label, description }: { label: ReactNode; description?: ReactNode }) {
  return (
    <span className={s.checkText}>
      <span className={s.checkLabel}>{label}</span>
      {description && <span className={s.checkDesc}>{description}</span>}
    </span>
  );
}

/* ---------- Segmented control ---------- */

export type SegmentOption = { value: string; label: ReactNode; icon?: ReactNode };

/** Two to five equal choices that switch a view. A radio group underneath, so arrow keys work. */
export function Segmented({
  options,
  value,
  defaultValue,
  onChange,
  label,
  size = 40,
  disabled = false,
  hover,
  focus = false,
  name,
  className,
}: {
  options: readonly SegmentOption[];
  value?: string;
  defaultValue?: string;
  onChange?: (v: string) => void;
  label: string;
  size?: 36 | 40 | 48;
  disabled?: boolean;
  /** Draw this option in its hover state (for state sheets). */
  hover?: string;
  /** Draw the focus ring (for state sheets). */
  focus?: boolean;
  name?: string;
  className?: string;
}) {
  const auto = useId();
  const [own, setOwn] = useState(defaultValue ?? options[0]?.value);
  const current = value ?? own;
  const index = Math.max(
    0,
    options.findIndex((o) => o.value === current),
  );
  return (
    <div
      role="radiogroup"
      aria-label={label}
      className={cx(s.segmented, focus && s.segFocus, disabled && s.segOff, className)}
      style={{ gridTemplateColumns: `repeat(${options.length}, minmax(0, 1fr))`, height: size }}
    >
      <span className={s.segThumb} style={{ width: `calc((100% - 8px) / ${options.length})`, transform: `translateX(${index * 100}%)` }} aria-hidden />
      {options.map((o) => (
        <label key={o.value} className={cx(s.segItem, o.value === current && s.segOn, hover === o.value && s.segHover)}>
          <input
            type="radio"
            className={s.native}
            name={name ?? auto}
            value={o.value}
            checked={o.value === current}
            disabled={disabled}
            onChange={() => {
              setOwn(o.value);
              onChange?.(o.value);
            }}
          />
          {o.icon}
          <span>{o.label}</span>
        </label>
      ))}
    </div>
  );
}

/* ---------- Chips ---------- */

export type ChipKind = "filter" | "input" | "suggestion";

/**
 * filter: toggles on and off (shows a tick and an optional count).
 * input: a value someone entered, with a remove button.
 * suggestion: a starting point to click, such as an example idea.
 */
export function Chip({
  kind = "filter",
  selected,
  defaultSelected = false,
  count,
  icon,
  disabled = false,
  state = "default",
  onClick,
  onRemove,
  children,
  className,
}: {
  kind?: ChipKind;
  selected?: boolean;
  defaultSelected?: boolean;
  count?: number;
  icon?: ReactNode;
  disabled?: boolean;
  state?: FieldState;
  onClick?: () => void;
  onRemove?: () => void;
  children: ReactNode;
  className?: string;
}) {
  const [own, setOwn] = useState(defaultSelected);
  const on = kind === "filter" ? (selected ?? own) : false;
  if (kind === "input") {
    return (
      <span className={cx(s.chip, s.chipInput, STATE[state], disabled && s.chipOff, className)}>
        {icon}
        <span>{children}</span>
        <button type="button" className={s.chipX} onClick={onRemove} disabled={disabled} aria-label={`Remove ${typeof children === "string" ? children : "item"}`}>
          <Cross size={14} />
        </button>
      </span>
    );
  }
  return (
    <button
      type="button"
      className={cx(s.chip, kind === "suggestion" && s.chipSuggest, on && s.chipOn, STATE[state], className)}
      aria-pressed={kind === "filter" ? on : undefined}
      disabled={disabled}
      onClick={() => {
        if (kind === "filter") setOwn((v) => !v);
        onClick?.();
      }}
    >
      {kind === "filter" && on ? (
        <span className={s.chipTick}>
          <Tick size={14} />
        </span>
      ) : (
        icon
      )}
      <span>{children}</span>
      {count !== undefined && <span className={s.chipCount}>{count}</span>}
    </button>
  );
}

/** A small keyboard key, for shortcuts in menus, search and the command palette. */
export function Kbd({ children }: { children: ReactNode }) {
  return <kbd className={s.kbd}>{children}</kbd>;
}
