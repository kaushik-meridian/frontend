"use client";

import { useState, type ReactNode } from "react";
import { NAV, STAGES } from "../_brand/content";
import { Wordmark } from "./components";
import s from "./nav.module.css";

/*
 * Navigation: the website's top nav, the app bar, the side nav, tabs,
 * breadcrumb, pagination and the stage stepper. Tokens only.
 */

const cx = (...c: (string | false | undefined | null)[]) => c.filter(Boolean).join(" ");

function ChevronLeft() {
  return (
    <svg width="20" height="20" viewBox="0 0 24 24" fill="none" aria-hidden>
      <path d="m14.5 6-6 6 6 6" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round" />
    </svg>
  );
}

function ChevronRight() {
  return (
    <svg width="20" height="20" viewBox="0 0 24 24" fill="none" aria-hidden>
      <path d="m9.5 6 6 6-6 6" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round" />
    </svg>
  );
}

function Tick() {
  return (
    <svg width="14" height="14" viewBox="0 0 24 24" fill="none" aria-hidden>
      <path d="m5 12.5 4.5 4.5L19 7.5" stroke="currentColor" strokeWidth="2.6" strokeLinecap="round" strokeLinejoin="round" />
    </svg>
  );
}

/* ---------- Website top nav ---------- */

export function TopNav({
  links = NAV,
  current,
  action,
  onIndigo = false,
  className,
}: {
  links?: readonly string[];
  current?: string;
  action?: ReactNode;
  onIndigo?: boolean;
  className?: string;
}) {
  return (
    <header className={cx(s.top, onIndigo && s.topOnIndigo, className)}>
      <Wordmark onIndigo={onIndigo} />
      <nav className={s.topLinks} aria-label="Main">
        {links.map((l) => (
          <a key={l} href="#" className={cx(s.topLink, l === current && s.topOn)} aria-current={l === current ? "page" : undefined} onClick={(e) => e.preventDefault()}>
            {l}
          </a>
        ))}
        {action}
      </nav>
    </header>
  );
}

/* ---------- App bar ---------- */

export function AppBar({ title, crumbs, meta, actions, className }: { title?: ReactNode; crumbs?: ReactNode; meta?: ReactNode; actions?: ReactNode; className?: string }) {
  return (
    <div className={cx(s.appBar, className)}>
      <div className={s.appBarText}>
        {crumbs}
        {title && <h2 className={s.appTitle}>{title}</h2>}
      </div>
      {meta && <div className={s.appMeta}>{meta}</div>}
      {actions && <div className={s.appActions}>{actions}</div>}
    </div>
  );
}

/* ---------- Side nav ---------- */

export type SideItem = { id: string; label: string; icon?: ReactNode; count?: number };

export function SideNav({
  items,
  value,
  defaultValue,
  onChange,
  hover,
  header,
  action,
  groups,
  footer,
  className,
}: {
  items: readonly SideItem[];
  value?: string;
  defaultValue?: string;
  onChange?: (id: string) => void;
  /** Draw this item in its hover state (for state sheets). */
  hover?: string;
  header?: ReactNode;
  action?: ReactNode;
  /** Extra titled lists under the main items, such as recent ideas. */
  groups?: { title: string; items: readonly SideItem[] }[];
  footer?: ReactNode;
  className?: string;
}) {
  const [own, setOwn] = useState(defaultValue ?? items[0]?.id);
  const current = value ?? own;
  const pick = (id: string) => {
    setOwn(id);
    onChange?.(id);
  };
  const row = (it: SideItem) => (
    <li key={it.id}>
      <button
        type="button"
        className={cx(s.sideItem, it.id === current && s.sideOn, hover === it.id && s.sideHover)}
        aria-current={it.id === current ? "page" : undefined}
        onClick={() => pick(it.id)}
      >
        {it.icon && <span className={s.sideIcon}>{it.icon}</span>}
        <span className={s.sideLabel}>{it.label}</span>
        {it.count !== undefined && <span className={s.sideCount}>{it.count}</span>}
      </button>
    </li>
  );
  return (
    <nav className={cx(s.side, className)} aria-label="App">
      {header && <div className={s.sideHead}>{header}</div>}
      {action && <div className={s.sideAction}>{action}</div>}
      <ul className={s.sideList}>{items.map(row)}</ul>
      {groups?.map((g) => (
        <div key={g.title} className={s.sideGroup}>
          <p className={s.sideGroupTitle}>{g.title}</p>
          <ul className={s.sideList}>{g.items.map(row)}</ul>
        </div>
      ))}
      {footer && <div className={s.sideFoot}>{footer}</div>}
    </nav>
  );
}

/* ---------- Tabs ---------- */

export type Tab = { id: string; label: string; count?: number; disabled?: boolean };

export function Tabs({
  tabs,
  value,
  defaultValue,
  onChange,
  hover,
  focus,
  label = "Sections",
  className,
}: {
  tabs: readonly Tab[];
  value?: string;
  defaultValue?: string;
  onChange?: (id: string) => void;
  hover?: string;
  focus?: string;
  label?: string;
  className?: string;
}) {
  const [own, setOwn] = useState(defaultValue ?? tabs[0]?.id);
  const current = value ?? own;
  const pick = (id: string) => {
    setOwn(id);
    onChange?.(id);
  };
  const live = tabs.filter((t) => !t.disabled);
  return (
    <div
      role="tablist"
      aria-label={label}
      className={cx(s.tabs, className)}
      onKeyDown={(e) => {
        if (e.key !== "ArrowRight" && e.key !== "ArrowLeft") return;
        const i = live.findIndex((t) => t.id === current);
        const next = live[(i + (e.key === "ArrowRight" ? 1 : live.length - 1)) % live.length];
        pick(next.id);
        (e.currentTarget.querySelector(`[data-tab="${next.id}"]`) as HTMLElement | null)?.focus();
      }}
    >
      {tabs.map((t) => (
        <button
          key={t.id}
          type="button"
          role="tab"
          data-tab={t.id}
          aria-selected={t.id === current}
          tabIndex={t.id === current ? 0 : -1}
          disabled={t.disabled}
          className={cx(s.tab, t.id === current && s.tabOn, hover === t.id && s.tabHover, focus === t.id && s.tabFocus)}
          onClick={() => pick(t.id)}
        >
          {t.label}
          {t.count !== undefined && <span className={s.tabCount}>{t.count}</span>}
        </button>
      ))}
    </div>
  );
}

/* ---------- Breadcrumb ---------- */

export function Breadcrumb({ items, className }: { items: readonly string[]; className?: string }) {
  return (
    <nav aria-label="Breadcrumb" className={className}>
      <ol className={s.crumbs}>
        {items.map((it, i) => {
          const last = i === items.length - 1;
          return (
            <li key={it}>
              {last ? (
                <span aria-current="page" className={s.crumbNow}>
                  {it}
                </span>
              ) : (
                <>
                  <a href="#" className={s.crumb} onClick={(e) => e.preventDefault()}>
                    {it}
                  </a>
                  <span className={s.crumbSep} aria-hidden>
                    <ChevronRight />
                  </span>
                </>
              )}
            </li>
          );
        })}
      </ol>
    </nav>
  );
}

/* ---------- Pagination ---------- */

function pageList(page: number, pages: number): (number | "gap")[] {
  if (pages <= 7) return Array.from({ length: pages }, (_, i) => i + 1);
  const out: (number | "gap")[] = [1];
  const from = Math.max(2, page - 1);
  const to = Math.min(pages - 1, page + 1);
  if (from > 2) out.push("gap");
  for (let i = from; i <= to; i++) out.push(i);
  if (to < pages - 1) out.push("gap");
  out.push(pages);
  return out;
}

export function Pagination({
  pages,
  page,
  defaultPage = 1,
  onChange,
  total,
  perPage = 10,
  noun = "ideas",
  className,
}: {
  pages: number;
  page?: number;
  defaultPage?: number;
  onChange?: (p: number) => void;
  /** With a total, a "Showing 11 to 20 of 42 ideas" line appears on the left. */
  total?: number;
  perPage?: number;
  noun?: string;
  className?: string;
}) {
  const [own, setOwn] = useState(defaultPage);
  const p = page ?? own;
  const go = (n: number) => {
    const v = Math.min(pages, Math.max(1, n));
    setOwn(v);
    onChange?.(v);
  };
  return (
    <nav className={cx(s.pager, className)} aria-label="Pages">
      {total !== undefined && (
        <span className={s.pagerInfo}>
          Showing {(p - 1) * perPage + 1} to {Math.min(total, p * perPage)} of {total} {noun}
        </span>
      )}
      <div className={s.pagerNums}>
        <button type="button" className={s.pageArrow} onClick={() => go(p - 1)} disabled={p === 1} aria-label="Previous page">
          <ChevronLeft />
        </button>
        {pageList(p, pages).map((n, i) =>
          n === "gap" ? (
            <span key={`gap${i}`} className={s.pageGap} aria-hidden>
              …
            </span>
          ) : (
            <button key={n} type="button" className={cx(s.pageNum, n === p && s.pageOn)} aria-current={n === p ? "page" : undefined} onClick={() => go(n)}>
              {n}
            </button>
          ),
        )}
        <button type="button" className={s.pageArrow} onClick={() => go(p + 1)} disabled={p === pages} aria-label="Next page">
          <ChevronRight />
        </button>
      </div>
    </nav>
  );
}

/* ---------- Stepper: the seven stages, across ---------- */

export function Stepper({
  current,
  defaultCurrent = 3,
  onChange,
  steps = STAGES.map((st) => st.name),
  compact = false,
  interactive = false,
  className,
}: {
  current?: number;
  defaultCurrent?: number;
  onChange?: (n: number) => void;
  /** Make the steps clickable (also on when onChange is given). */
  interactive?: boolean;
  steps?: readonly string[];
  /** Short names and a tighter row, for app bars. */
  compact?: boolean;
  className?: string;
}) {
  const [own, setOwn] = useState(defaultCurrent);
  const now = current ?? own;
  const names = compact ? STAGES.map((st) => (st.short === "mvp" ? "MVP" : st.short[0].toUpperCase() + st.short.slice(1))).slice(0, steps.length) : steps;
  return (
    <ol className={cx(s.stepper, compact && s.stepperCompact, className)} style={{ gridTemplateColumns: `repeat(${steps.length}, minmax(0, 1fr))` }}>
      {names.map((name, i) => {
        const n = i + 1;
        const state = n < now ? s.stepDone : n === now ? s.stepNow : s.stepNext;
        const body = (
          <>
            <span className={s.stepDot}>{n < now ? <Tick /> : n}</span>
            <span className={s.stepName}>{n === now ? <mark className={s.stepMark}>{name}</mark> : name}</span>
          </>
        );
        return (
          <li key={name} className={cx(s.step, state)} aria-current={n === now ? "step" : undefined}>
            {interactive || onChange ? (
              <button
                type="button"
                className={s.stepBtn}
                onClick={() => {
                  setOwn(n);
                  onChange?.(n);
                }}
              >
                {body}
              </button>
            ) : (
              <div className={s.stepBtn}>{body}</div>
            )}
          </li>
        );
      })}
    </ol>
  );
}
