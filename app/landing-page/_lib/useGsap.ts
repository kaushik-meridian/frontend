"use client";

import { useEffect, useLayoutEffect, useState, type DependencyList, type RefObject } from "react";
import { gsap, motion, prefersReducedMotion, ScrollTrigger, settleScrollTriggers, type MotionTokens } from "./motion";

const useIsoLayoutEffect = typeof window === "undefined" ? useEffect : useLayoutEffect;

/** True when the visitor asked their system for less motion. Updates if they change it. */
export function useReducedMotion() {
  const [reduced, setReduced] = useState(false);
  useEffect(() => {
    const q = window.matchMedia("(prefers-reduced-motion: reduce)");
    const sync = () => setReduced(q.matches);
    sync();
    q.addEventListener("change", sync);
    return () => q.removeEventListener("change", sync);
  }, []);
  return reduced;
}

/**
 * Runs GSAP inside a gsap.context scoped to one element, and reverts everything
 * (tweens, ScrollTriggers, SplitText, inline styles) when the component unmounts or
 * the dependencies change. Nothing leaks, and React strict mode's double mount is safe.
 *
 * The callback gets the motion tokens and whether motion is reduced. Under reduced
 * motion, set end states and return: nothing should travel.
 *
 * ScrollTriggers still waiting for their first refresh are settled before the callback
 * runs, and the ones it made are settled after it (settleScrollTriggers in motion.ts: the
 * Firefox "curTrigger is undefined" crash). Split text with splitText(), not SplitText.create.
 */
export function useGsap(
  scope: RefObject<Element | null>,
  run: (ctx: { m: MotionTokens; reduced: boolean; root: Element }) => void | (() => void),
  deps: DependencyList = [],
) {
  const reduced = useReducedMotion();
  useIsoLayoutEffect(() => {
    const root = scope.current;
    if (!root) return;
    const m = motion();
    // Anything another section left pending, outside this context: callbacks those triggers
    // fire belong to their own sections, not to this one's cleanup.
    settleScrollTriggers();
    let extra: void | (() => void);
    const ctx = gsap.context(() => {
      const before = new Set(ScrollTrigger.getAll());
      extra = run({ m, reduced: reduced || prefersReducedMotion(), root });
      // Only the triggers this run made: the next section's first trigger then finds none pending.
      settleScrollTriggers(ScrollTrigger.getAll().filter((t) => !before.has(t)));
    }, root);
    return () => {
      if (typeof extra === "function") extra();
      ctx.revert();
    };
  }, [reduced, ...deps]);
}
