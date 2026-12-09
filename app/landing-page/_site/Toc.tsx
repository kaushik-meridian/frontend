"use client";

import { useEffect, useState, type MouseEvent } from "react";
import { goToHash } from "../_lib/dom";
import d from "./doc.module.css";

type Item = { id: string; num: string; label: string };

/*
 * The contents of a legal page, beside it on wide screens. The section being read is marked
 * (ink and an indigo stroke); a click scrolls to it smoothly, at once under reduced motion,
 * and moves keyboard focus with it.
 */
export function Toc({ items }: { items: Item[] }) {
  const [current, setCurrent] = useState(items[0]?.id ?? "");

  useEffect(() => {
    const els = items.map((i) => document.getElementById(i.id)).filter(Boolean) as HTMLElement[];
    // A section is current while it crosses a band a third of the way down the screen.
    const seen = new Map<string, boolean>();
    const io = new IntersectionObserver(
      (entries) => {
        for (const e of entries) seen.set(e.target.id, e.isIntersecting);
        const first = items.find((i) => seen.get(i.id));
        if (first) setCurrent(first.id);
      },
      { rootMargin: "-28% 0px -62% 0px" },
    );
    els.forEach((el) => io.observe(el));
    return () => io.disconnect();
  }, [items]);

  const go = (e: MouseEvent<HTMLAnchorElement>, id: string) => {
    goToHash(e);
    setCurrent(id);
  };

  return (
    <nav className={d.toc} aria-label="On this page">
      {/* DRAFT */}
      <p className={d.tocTitle}>On this page</p>
      <ol className={d.tocList}>
        {items.map((i) => (
          <li key={i.id}>
            <a href={`#${i.id}`} className={d.tocLink} aria-current={current === i.id ? "true" : undefined} onClick={(e) => go(e, i.id)}>
              <span className={d.tocNum}>{i.num}</span>
              <span>{i.label}</span>
            </a>
          </li>
        ))}
      </ol>
    </nav>
  );
}
