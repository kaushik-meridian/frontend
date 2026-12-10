import type { MouseEvent } from "react";
import { scrollToElement, scrollToY } from "./smooth";

export const cx = (...parts: Array<string | false | null | undefined>) => parts.filter(Boolean).join(" ");

/** Scrolls to an in-page section smoothly (at once under reduced motion) and keeps the hash. */
export function goToHash(e: MouseEvent<HTMLAnchorElement>) {
  const href = e.currentTarget.getAttribute("href") ?? "";
  if (!href.startsWith("#")) return;
  const target = href === "#top" ? document.body : document.getElementById(href.slice(1));
  if (!target) return;
  e.preventDefault();
  if (href === "#top") scrollToY(0);
  else scrollToElement(target);
  window.history.replaceState({}, "", href === "#top" ? window.location.pathname + window.location.search : href);
  // Move keyboard focus with the view.
  if (href !== "#top") {
    const el = target as HTMLElement;
    if (!el.hasAttribute("tabindex")) el.setAttribute("tabindex", "-1");
    el.focus({ preventScroll: true });
  }
}
