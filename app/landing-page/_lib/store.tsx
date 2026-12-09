"use client";

import { createContext, useCallback, useContext, useEffect, useMemo, useRef, useState, type ReactNode } from "react";
import { fetchShowcases, type Showcase } from "./api";

/*
 * What the sections share: the showcase feed (fetched once), which showcase is open,
 * and a line of text to put in the hero's prompt ("Fork & start this project").
 */

type FeedState =
  | { status: "loading"; showcases: Showcase[]; starred: Showcase[] }
  | { status: "ready"; showcases: Showcase[]; starred: Showcase[] }
  | { status: "error"; showcases: Showcase[]; starred: Showcase[] };

type Store = {
  feed: FeedState;
  retry: () => void;
  open: Showcase | null;
  /** The element the detail view grew from, so it can shrink back into it. */
  openFrom: HTMLElement | null;
  openShowcase: (s: Showcase | null, from?: HTMLElement | null) => void;
  seed: { text: string; at: number } | null;
  seedPrompt: (text: string) => void;
};

const Ctx = createContext<Store | null>(null);

const EMPTY: Showcase[] = [];

export function LandingStore({ children }: { children: ReactNode }) {
  const [feed, setFeed] = useState<FeedState>({ status: "loading", showcases: EMPTY, starred: EMPTY });
  const [attempt, setAttempt] = useState(0);
  const [open, setOpen] = useState<Showcase | null>(null);
  const [openFrom, setOpenFrom] = useState<HTMLElement | null>(null);
  const [seed, setSeed] = useState<{ text: string; at: number } | null>(null);
  const seedCount = useRef(0);

  useEffect(() => {
    const ctl = new AbortController();
    fetchShowcases(ctl.signal)
      .then((data) => {
        setFeed({ status: "ready", ...data });
        // A link to ?showcase=<slug> opens that showcase once the feed is in.
        const slug = new URLSearchParams(window.location.search).get("showcase");
        const item = slug ? data.showcases.find((s) => s.slug === slug) : undefined;
        if (item) setOpen(item);
      })
      .catch((err) => {
        if (ctl.signal.aborted) return;
        console.warn("Showcases could not be loaded", err);
        setFeed({ status: "error", showcases: EMPTY, starred: EMPTY });
      });
    return () => ctl.abort();
  }, [attempt]);

  const retry = useCallback(() => {
    setFeed({ status: "loading", showcases: EMPTY, starred: EMPTY });
    setAttempt((n) => n + 1);
  }, []);

  // Keep the address shareable while a showcase is open: ?showcase=<slug>.
  const openShowcase = useCallback((s: Showcase | null, from: HTMLElement | null = null) => {
    if (s) setOpenFrom(from);
    setOpen(s);
    try {
      const url = new URL(window.location.href);
      if (s) url.searchParams.set("showcase", s.slug);
      else url.searchParams.delete("showcase");
      window.history.replaceState({}, "", `${url.pathname}${url.search}${url.hash}`);
    } catch {
      /* the address bar is a nicety */
    }
  }, []);

  const seedPrompt = useCallback((text: string) => {
    seedCount.current += 1;
    setSeed({ text, at: seedCount.current });
  }, []);

  const value = useMemo<Store>(
    () => ({ feed, retry, open, openFrom, openShowcase, seed, seedPrompt }),
    [feed, retry, open, openFrom, openShowcase, seed, seedPrompt],
  );
  return <Ctx.Provider value={value}>{children}</Ctx.Provider>;
}

export function useLanding() {
  const v = useContext(Ctx);
  if (!v) throw new Error("useLanding must be used inside <LandingStore>");
  return v;
}
