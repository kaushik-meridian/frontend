"use client";

import Lenis from "lenis";
import "lenis/dist/lenis.css";
import { useEffect } from "react";
import { gsap, ScrollTrigger } from "./motion";
import { setLenis, wheelGate } from "./smooth";

/*
 * Starts Lenis for the landing pages and stops it when the visitor leaves them.
 *
 * - Driven by GSAP's ticker (autoRaf off), with lag smoothing off so a slow frame never
 *   makes the scroll jump; each Lenis frame updates ScrollTrigger.
 * - Wheel only: touch keeps the device's own scroll (syncTouch off, Lenis's default).
 * - Reduced motion: Lenis tracks the wheel 1:1 and programmatic scrolls jump (its default).
 * - Nested scrollers (the showcase card, sideways rails) scroll natively.
 * - Clicking an internal link stops any glide, so the next page starts still.
 * - A section can take the wheel for a while (takeWheel in smooth.ts): a pinned sequence.
 */
export function SmoothScroll() {
  useEffect(() => {
    gsap.registerPlugin(ScrollTrigger);
    const lenis = new Lenis({ allowNestedScroll: true, stopInertiaOnNavigate: true, virtualScroll: wheelGate });
    setLenis(lenis);

    const tick = (time: number) => lenis.raf(time * 1000);
    const onScroll = () => ScrollTrigger.update();
    lenis.on("scroll", onScroll);
    gsap.ticker.add(tick);
    gsap.ticker.lagSmoothing(0);

    return () => {
      gsap.ticker.remove(tick);
      // GSAP's defaults.
      gsap.ticker.lagSmoothing(500, 33);
      setLenis(null);
      lenis.destroy();
    };
  }, []);

  return null;
}
