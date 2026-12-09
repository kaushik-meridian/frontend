"use client";

import { useEffect, useId, useMemo, useRef, useState, type ReactNode } from "react";
import s from "./overlays.module.css";

/*
 * Overlays: dialog, menu and command palette. Each has a static panel (for
 * showing at rest on a page) and a live version that opens, traps focus where
 * the platform does (the dialog uses <dialog>), and closes on Escape.
 */

const cx = (...c: (string | false | undefined | null)[]) => c.filter(Boolean).join(" ");

function Cross() {
  return (
    <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" aria-hidden>
      <path d="M6.5 6.5l11 11M17.5 6.5l-11 11" />
    </svg>
  );
}

function Tick() {
  return (
    <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.75" strokeLinecap="round" strokeLinejoin="round" aria-hidden>
      <path d="m5 12.5 4.5 4.5L19 7.5" />
    </svg>
  );
}

function Magnifier() {
  return (
    <svg width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" aria-hidden>
      <circle cx="11" cy="11" r="6.25" />
      <path d="m15.75 15.75 4 4" />
    </svg>
  );
}

/* ---------- Dialog ---------- */

/** The dialog's panel on its own: title, body, actions. Use inside <Dialog>, or alone to show it at rest. */
export function DialogPanel({
  title,
  children,
  actions,
  onClose,
  icon,
  width = 480,
  className,
  titleId,
}: {
  title: ReactNode;
  children?: ReactNode;
  actions?: ReactNode;
  onClose?: () => void;
  /** A tone glyph or icon above the title, for confirmations. */
  icon?: ReactNode;
  width?: number;
  className?: string;
  titleId?: string;
}) {
  return (
    <div className={cx(s.panel, className)} style={{ width }}>
      <div className={s.panelHead}>
        {icon && <span className={s.panelIcon}>{icon}</span>}
        <h2 className={s.panelTitle} id={titleId}>
          {title}
        </h2>
        <button type="button" className={s.x} onClick={onClose} aria-label="Close">
          <Cross />
        </button>
      </div>
      {children && <div className={s.panelBody}>{children}</div>}
      {actions && <div className={s.panelActions}>{actions}</div>}
    </div>
  );
}

/** A modal dialog on the native <dialog> element: focus is trapped, Escape closes it, the page behind is dimmed. */
export function Dialog({
  open,
  onClose,
  title,
  children,
  actions,
  icon,
  width,
}: {
  open: boolean;
  onClose: () => void;
  title: ReactNode;
  children?: ReactNode;
  actions?: ReactNode;
  icon?: ReactNode;
  width?: number;
}) {
  const ref = useRef<HTMLDialogElement>(null);
  const id = useId();
  useEffect(() => {
    const d = ref.current;
    if (!d) return;
    if (open && !d.open) d.showModal();
    if (!open && d.open) d.close();
  }, [open]);
  return (
    <dialog
      ref={ref}
      className={s.dialog}
      aria-labelledby={id}
      onClose={onClose}
      onClick={(e) => {
        if (e.target === e.currentTarget) onClose();
      }}
    >
      {open && (
        <DialogPanel title={title} titleId={id} actions={actions} onClose={onClose} icon={icon} width={width}>
          {children}
        </DialogPanel>
      )}
    </dialog>
  );
}

/** A dimmed page behind a panel, for drawing an open dialog at rest inside a frame. */
export function Scrim({ children, className }: { children: ReactNode; className?: string }) {
  return <div className={cx(s.scrim, className)}>{children}</div>;
}

/* ---------- Menu ---------- */

export type MenuItem =
  | { kind?: "item"; label: string; icon?: ReactNode; shortcut?: string; danger?: boolean; disabled?: boolean; checked?: boolean; hint?: string }
  | { kind: "separator" }
  | { kind: "title"; label: string };

/** A menu's list at rest. `active` draws one item highlighted (hover or keyboard). */
export function MenuPanel({
  items,
  active,
  onPick,
  width = 260,
  className,
  id,
}: {
  items: readonly MenuItem[];
  active?: string;
  onPick?: (label: string) => void;
  width?: number;
  className?: string;
  id?: string;
}) {
  return (
    <div className={cx(s.menu, className)} style={{ width }} role="menu" id={id}>
      {items.map((it, i) => {
        if (it.kind === "separator") return <div key={i} className={s.sep} role="separator" />;
        if (it.kind === "title")
          return (
            <div key={i} className={s.menuTitle}>
              {it.label}
            </div>
          );
        const hasCheck = it.checked !== undefined;
        return (
          <button
            key={i}
            type="button"
            role={hasCheck ? "menuitemcheckbox" : "menuitem"}
            aria-checked={hasCheck ? it.checked : undefined}
            disabled={it.disabled}
            data-label={it.label}
            className={cx(s.item, it.danger && s.danger, active === it.label && s.itemActive)}
            onClick={() => onPick?.(it.label)}
          >
            <span className={s.itemIcon}>{hasCheck ? it.checked ? <Tick /> : null : it.icon}</span>
            <span className={s.itemLabel}>
              {it.label}
              {it.hint && <span className={s.itemHint}>{it.hint}</span>}
            </span>
            {it.shortcut && <kbd className={s.kbd}>{it.shortcut}</kbd>}
          </button>
        );
      })}
    </div>
  );
}

/** A button that opens a menu. Arrow keys move, Enter picks, Escape or a click outside closes it. */
export function MenuButton({
  trigger,
  items,
  onPick,
  align = "start",
  width,
}: {
  /** Render the trigger; spread the props onto your button. */
  trigger: (p: { onClick: () => void; "aria-expanded": boolean; "aria-haspopup": "menu" }) => ReactNode;
  items: readonly MenuItem[];
  onPick?: (label: string) => void;
  align?: "start" | "end";
  width?: number;
}) {
  const [open, setOpen] = useState(false);
  const [active, setActive] = useState<string | undefined>();
  const box = useRef<HTMLDivElement>(null);
  const live = useMemo(() => items.flatMap((it) => (it.kind === undefined || it.kind === "item" ? (it.disabled ? [] : [it.label]) : [])), [items]);
  useEffect(() => {
    if (!open) return;
    const down = (e: MouseEvent) => {
      if (box.current && !box.current.contains(e.target as Node)) setOpen(false);
    };
    document.addEventListener("mousedown", down);
    return () => document.removeEventListener("mousedown", down);
  }, [open]);
  const pick = (label: string) => {
    setOpen(false);
    onPick?.(label);
  };
  return (
    <div
      ref={box}
      className={s.menuWrap}
      onKeyDown={(e) => {
        if (!open) return;
        if (e.key === "Escape") {
          setOpen(false);
          return;
        }
        if (e.key === "ArrowDown" || e.key === "ArrowUp") {
          e.preventDefault();
          const i = active ? live.indexOf(active) : -1;
          const n = e.key === "ArrowDown" ? (i + 1) % live.length : (i - 1 + live.length) % live.length;
          setActive(live[n]);
        }
        if (e.key === "Enter" && active) {
          e.preventDefault();
          pick(active);
        }
      }}
    >
      {trigger({
        onClick: () => {
          setOpen((o) => !o);
          setActive(undefined);
        },
        "aria-expanded": open,
        "aria-haspopup": "menu",
      })}
      {open && (
        <div className={cx(s.menuPop, align === "end" && s.menuPopEnd)} onMouseLeave={() => setActive(undefined)}>
          <MenuPanel items={items} active={active} onPick={pick} width={width} />
        </div>
      )}
    </div>
  );
}

/* ---------- Command palette ---------- */

export type Command = { id: string; label: string; group: string; icon?: ReactNode; meta?: string; shortcut?: string };

/**
 * A search box over every action and place. Type to filter, arrow keys to
 * move, Enter to run. Shown at rest with `query` and `active`, or live.
 */
export function CommandPalette({
  commands,
  query: initialQuery = "",
  active: initialActive,
  onRun,
  onClose,
  autoFocus = false,
  className,
}: {
  commands: readonly Command[];
  query?: string;
  active?: string;
  onRun?: (c: Command) => void;
  onClose?: () => void;
  autoFocus?: boolean;
  className?: string;
}) {
  const [q, setQ] = useState(initialQuery);
  const [activeId, setActiveId] = useState(initialActive);
  const list = useMemo(() => {
    const t = q.trim().toLowerCase();
    return t ? commands.filter((c) => c.label.toLowerCase().includes(t) || c.group.toLowerCase().includes(t)) : commands;
  }, [q, commands]);
  const current = list.find((c) => c.id === activeId) ?? list[0];
  const groups = useMemo(() => {
    const m = new Map<string, Command[]>();
    list.forEach((c) => m.set(c.group, [...(m.get(c.group) ?? []), c]));
    return [...m.entries()];
  }, [list]);
  const listId = useId();
  return (
    <div
      className={cx(s.palette, className)}
      onKeyDown={(e) => {
        if (e.key === "Escape") onClose?.();
        if (e.key === "ArrowDown" || e.key === "ArrowUp") {
          e.preventDefault();
          const i = current ? list.indexOf(current) : -1;
          const n = e.key === "ArrowDown" ? Math.min(list.length - 1, i + 1) : Math.max(0, i - 1);
          setActiveId(list[n]?.id);
        }
        if (e.key === "Enter" && current) onRun?.(current);
      }}
    >
      <div className={s.palSearch}>
        <Magnifier />
        <input
          className={s.palInput}
          value={q}
          placeholder="Search ideas, stages and actions"
          onChange={(e) => {
            setQ(e.target.value);
            setActiveId(undefined);
          }}
          autoFocus={autoFocus}
          role="combobox"
          aria-expanded
          aria-controls={listId}
          aria-activedescendant={current ? `${listId}-${current.id}` : undefined}
          aria-label="Search commands"
        />
        <kbd className={s.kbd}>esc</kbd>
      </div>
      <div className={s.palList} role="listbox" id={listId}>
        {groups.length === 0 && (
          <p className={s.palEmpty}>
            Nothing matches “{q}”. Try a stage, such as positioning, or an action, such as share.
          </p>
        )}
        {groups.map(([g, cs]) => (
          <div key={g} role="group" aria-label={g}>
            <div className={s.palGroup}>{g}</div>
            {cs.map((c) => (
              <div
                key={c.id}
                id={`${listId}-${c.id}`}
                role="option"
                aria-selected={c === current}
                className={cx(s.palItem, c === current && s.palOn)}
                onMouseMove={() => setActiveId(c.id)}
                onClick={() => onRun?.(c)}
              >
                <span className={s.itemIcon}>{c.icon}</span>
                <span className={s.itemLabel}>{c.label}</span>
                {c.meta && <span className={s.palMeta}>{c.meta}</span>}
                {c.shortcut && <kbd className={s.kbd}>{c.shortcut}</kbd>}
              </div>
            ))}
          </div>
        ))}
      </div>
      <div className={s.palFoot}>
        <span>
          <kbd className={s.kbd}>↑</kbd>
          <kbd className={s.kbd}>↓</kbd> to move
        </span>
        <span>
          <kbd className={s.kbd}>↵</kbd> to open
        </span>
        <span>
          <kbd className={s.kbd}>esc</kbd> to close
        </span>
      </div>
    </div>
  );
}
