"use client";

import { useEffect, type ReactNode } from "react";
import { motion, prefersReducedMotion, ScrollTrigger } from "./motion";

/*
 * Starts StringTune for the landing page only, and stops it when the visitor leaves.
 *
 * StringTune smooths desktop scrolling by default (modeDesktop "smooth"). Here both
 * modes are set to "default", the browser's own scroll, so GSAP's ScrollTrigger and
 * StringTune read one scroll position. Lenis (SmoothScroll.tsx) is the one smoother: it
 * animates that native position, so neither library needs to know about it.
 *
 * The library is loaded after the first paint, so the hero never waits on it.
 * Its job on this page: string="progress" (an element's scroll travel as --progress),
 * string="parallax" and string="magnetic".
 */
export function MotionRoot({ children }: { children: ReactNode }) {
  useEffect(() => {
    motion();
    let stopped = false;
    let destroy: (() => void) | undefined;
    let remeasure: (() => void) | undefined;

    // Both libraries remember where each element sits. The page grows after load (the showcase
    // feed, fonts, pictures), so they are told to measure again whenever its height changes.
    let timer = 0;
    let lastHeight = document.documentElement.scrollHeight;
    const watch = new ResizeObserver(() => {
      const h = document.documentElement.scrollHeight;
      if (h === lastHeight) return;
      lastHeight = h;
      window.clearTimeout(timer);
      timer = window.setTimeout(() => {
        if (stopped) return;
        remeasure?.();
        ScrollTrigger.refresh();
      }, 120);
    });
    const scope = document.querySelector("[data-landing]");
    if (scope) watch.observe(scope);

    // StringTune recomputes on scroll events. After a jump (an anchor link, a restored scroll
    // position on reload) there may be none, which would leave a section mid-entrance. So when a
    // tracked element comes into view, the page is nudged to make it read the position again.
    const nudge = () => {
      requestAnimationFrame(() => window.dispatchEvent(new Event("scroll")));
      window.setTimeout(() => !stopped && window.dispatchEvent(new Event("scroll")), 160);
    };
    const seen = new IntersectionObserver((entries) => entries.some((e) => e.isIntersecting) && nudge());
    document.querySelectorAll('[string="progress"]').forEach((el) => seen.observe(el));

    const start = async () => {
      const mod = await import("@fiddle-digital/string-tune");
      if (stopped) return;
      const st = mod.StringTune.getInstance();
      st.scrollDesktopMode = "default";
      st.scrollMobileMode = "default";
      st.use(mod.StringProgress);
      if (!prefersReducedMotion()) {
        st.use(mod.StringParallax);
        st.use(mod.StringMagnetic);
      }
      st.start(60);
      destroy = () => st.destroy();
      remeasure = () => {
        st.onResize(true);
        nudge();
      };
      nudge();
      // Layout may have moved while the library loaded.
      ScrollTrigger.refresh();
    };

    const idle = window.requestIdleCallback ?? ((cb: () => void) => window.setTimeout(cb, 200));
    const cancelIdle = window.cancelIdleCallback ?? window.clearTimeout;
    const handle = idle(() => void start());

    // Web fonts change line breaks; measure again once they are in.
    document.fonts?.ready.then(() => !stopped && ScrollTrigger.refresh());

    return () => {
      stopped = true;
      cancelIdle(handle as number);
      window.clearTimeout(timer);
      watch.disconnect();
      seen.disconnect();
      destroy?.();
    };
  }, []);

  return <>{children}</>;
}
