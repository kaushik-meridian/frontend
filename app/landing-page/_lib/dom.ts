import type { MouseEvent } from "react";

export const cx = (...parts: Array<string | false | null | undefined>) => parts.filter(Boolean).join(" ");

/** Scrolls to an in-page section smoothly (at once under reduced motion) and keeps the hash. */
export function goToHash(e: MouseEvent<HTMLAnchorElement>) {
  const href = e.currentTarget.getAttribute("href") ?? "";
  if (!href.startsWith("#")) return;
  const target = href === "#top" ? document.body : document.getElementById(href.slice(1));
  if (!target) return;
  e.preventDefault();
  const calm = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
  if (href === "#top") window.scrollTo({ top: 0, behavior: calm ? "auto" : "smooth" });
  else target.scrollIntoView({ behavior: calm ? "auto" : "smooth", block: "start" });
  window.history.replaceState({}, "", href === "#top" ? window.location.pathname + window.location.search : href);
  // Move keyboard focus with the view.
  if (href !== "#top") {
    const el = target as HTMLElement;
    if (!el.hasAttribute("tabindex")) el.setAttribute("tabindex", "-1");
    el.focus({ preventScroll: true });
  }
}
