"use client";

/*
 * Smooth scrolling for the landing pages: one Lenis instance on the window, started by
 * SmoothScroll (in the landing layout, so it lives across client navigations).
 *
 * Lenis animates the window's real scroll position, so ScrollTrigger and StringTune
 * (native "default" mode) keep reading native scroll and see Lenis's frames as ordinary
 * scroll events. Lenis runs on GSAP's ticker and tells ScrollTrigger after each frame.
 *
 * Programmatic scrolls go through scrollToY / scrollToElement here, so they ride the same
 * animation instead of fighting it with the browser's own smooth scroll. Without Lenis
 * (before it starts, or off the landing pages) they fall back to window.scrollTo.
 */
import type Lenis from "lenis";

let lenis: Lenis | null = null;

export const setLenis = (instance: Lenis | null) => {
  lenis = instance;
};

export const getLenis = () => lenis;

const calm = () => window.matchMedia("(prefers-reduced-motion: reduce)").matches;

type Glide = {
  immediate?: boolean;
  /** Seconds; Lenis's own glide when left out. */
  duration?: number;
  easing?: (t: number) => number;
  /** Wheel and touch can't interrupt the glide. */
  lock?: boolean;
  onComplete?: () => void;
};

/** Scrolls the page to a y position: animated, or at once under reduced motion or `immediate`. */
export function scrollToY(top: number, { immediate = false, duration, easing, lock = false, onComplete }: Glide = {}) {
  const now = immediate || calm();
  if (lenis) {
    lenis.scrollTo(top, { immediate: now, force: true, duration, easing, lock, onComplete });
    if (now) onComplete?.();
    return;
  }
  window.scrollTo({ top, behavior: now ? "auto" : "smooth" });
  if (onComplete) window.setTimeout(onComplete, now ? 0 : (duration ?? 0.8) * 1000);
}

/*
 * One section at a time may take the wheel (a pinned sequence that moves a step per gesture).
 * The gate gets each wheel's deltaY before Lenis does and returns true when it has used it:
 * Lenis then leaves that event alone and the page's own scroll is held off too.
 */
type WheelGate = (deltaY: number) => boolean;
let gate: WheelGate | null = null;

/** Takes the wheel; the returned function gives it back. */
export function takeWheel(g: WheelGate) {
  gate = g;
  return () => {
    if (gate === g) gate = null;
  };
}

/** Lenis's virtualScroll option: false means the gate used the event. */
export function wheelGate({ deltaY, event }: { deltaY: number; event: WheelEvent | TouchEvent }) {
  if (!gate || event.type !== "wheel" || event.ctrlKey) return true;
  if (!gate(deltaY)) return true;
  if (event.cancelable) event.preventDefault();
  return false;
}

/** Scrolls an element to the top of the view, honouring its scroll-margin-top (the header). */
export function scrollToElement(el: HTMLElement, { immediate = false }: { immediate?: boolean } = {}) {
  const now = immediate || calm();
  if (lenis) lenis.scrollTo(el, { immediate: now, force: true });
  else el.scrollIntoView({ behavior: now ? "auto" : "smooth", block: "start" });
}

/** Holds the page still (a menu or sheet over it); resumeScroll lets it go again. */
export const pauseScroll = () => lenis?.stop();
export const resumeScroll = () => lenis?.start();
