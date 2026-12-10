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

/** Scrolls the page to a y position: animated, or at once under reduced motion or `immediate`. */
export function scrollToY(top: number, { immediate = false }: { immediate?: boolean } = {}) {
  const now = immediate || calm();
  if (lenis) lenis.scrollTo(top, { immediate: now, force: true });
  else window.scrollTo({ top, behavior: now ? "auto" : "smooth" });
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
