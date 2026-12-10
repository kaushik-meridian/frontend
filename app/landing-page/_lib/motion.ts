/*
 * The landing page's motion tokens, read once from the brand kit's CSS variables
 * (app/design-tokens.css: --duration-*, --ease-*) so GSAP and CSS always agree.
 * Name the token, never the number (DESIGN.md, Motion).
 *
 * Who does what:
 *   GSAP        timelines, pinning, Flip, SVG line drawing, text splitting (SplitText)
 *   StringTune  scroll-linked CSS variables (string="progress"), parallax, magnetic buttons
 *   CSS         hovers, presses, the logo marquee, anything that is only a state change
 *   Lenis       smooths wheel scrolling (SmoothScroll.tsx, smooth.ts)
 * One scroll position: the window's. Lenis animates the real scroll, StringTune runs in its
 * native ("default") mode and ScrollTrigger reads the same native position.
 */
import gsap from "gsap";
import { CustomEase } from "gsap/CustomEase";
import { DrawSVGPlugin } from "gsap/DrawSVGPlugin";
import { Flip } from "gsap/Flip";
import { ScrollTrigger } from "gsap/ScrollTrigger";
import { SplitText } from "gsap/SplitText";

export type MotionTokens = {
  /** Names of GSAP eases made from the kit's three curves. */
  ease: { standard: string; enter: string; exit: string };
  /** Seconds. */
  dur: { instant: number; fast: number; base: number; slow: number; scene: number };
  /** Pixels a piece rises as it enters (DESIGN.md: 28). */
  rise: number;
  /** Seconds between neighbours in a group. */
  stagger: number;
};

let tokens: MotionTokens | null = null;

const seconds = (v: string, fallback: number) => {
  const t = v.trim();
  if (!t) return fallback;
  return t.endsWith("ms") ? parseFloat(t) / 1000 : parseFloat(t);
};

function ease(name: string, css: string, fallback: string) {
  const m = css.match(/cubic-bezier\(([^)]+)\)/);
  if (!m) return fallback;
  CustomEase.create(name, m[1].replace(/\s+/g, ""));
  return name;
}

/** Registers the plugins and reads the tokens. Safe to call many times; client only. */
export function motion(): MotionTokens {
  if (tokens) return tokens;
  gsap.registerPlugin(ScrollTrigger, Flip, SplitText, DrawSVGPlugin, CustomEase);
  ScrollTrigger.config({ ignoreMobileResize: true });
  const root = getComputedStyle(document.documentElement);
  const scope = document.querySelector<HTMLElement>("[data-landing]");
  const local = scope ? getComputedStyle(scope) : root;
  const v = (n: string) => root.getPropertyValue(n);
  tokens = {
    ease: {
      standard: ease("m-standard", v("--ease-standard"), "power2.out"),
      enter: ease("m-enter", v("--ease-enter"), "expo.out"),
      exit: ease("m-exit", v("--ease-exit"), "power3.in"),
    },
    dur: {
      instant: seconds(v("--duration-instant"), 0.08),
      fast: seconds(v("--duration-fast"), 0.16),
      base: seconds(v("--duration-base"), 0.24),
      slow: seconds(v("--duration-slow"), 0.42),
      scene: seconds(v("--duration-scene"), 0.7),
    },
    rise: parseFloat(local.getPropertyValue("--motion-rise")) || 28,
    stagger: seconds(local.getPropertyValue("--motion-stagger"), 0.08),
  };
  gsap.defaults({ ease: tokens.ease.enter, duration: tokens.dur.slow });
  // In development only: lets a test count what is still running after leaving the page, and
  // run the trigger-cascade check (design/landing/qa/).
  if (process.env.NODE_ENV !== "production") {
    (window as unknown as { __landingMotion?: unknown }).__landingMotion = { gsap, ScrollTrigger, settleScrollTriggers };
  }
  return tokens;
}

export const prefersReducedMotion = () =>
  typeof window !== "undefined" && window.matchMedia("(prefers-reduced-motion: reduce)").matches;

/** Phones and small tablets get simpler choreography and no pinning. */
export const isCompact = () => typeof window !== "undefined" && window.matchMedia("(max-width: 1023px)").matches;

/**
 * Gives every ScrollTrigger still waiting for its first refresh that refresh now, one at a
 * time, in the order they were made. useGsap calls it before each run (for anything left
 * pending elsewhere) and after it (for the triggers that run made). Inside a run, call it
 * yourself between making `once` timelines and the next tween that has a scrollTrigger
 * (BentoMotion: the tiles, then the week bars).
 *
 * Why (GSAP 3.15.1, ScrollTrigger refresh(), its first while loop): a trigger that drives a
 * timeline waits one tick for its first refresh. A trigger made after it refreshes at once,
 * and that refresh walks back over every earlier trigger, refreshing the pending ones inside
 * its own, and each of those walks back over the ones before it. When the page is already
 * scrolled past them (Firefox restores the scroll position before React hydrates), each
 * `once` trigger kills itself at the end of its nested refresh, while the outer loop corrects
 * its index for one removal only and reads past the end of the list: "TypeError: can't access
 * property 'end', curTrigger is undefined". The error escapes the layout effect and Next shows
 * its error page instead of the landing page. Refreshed one at a time, no refresh finds a
 * pending trigger behind it, so nothing nests.
 */
export function settleScrollTriggers(only?: readonly ScrollTrigger[]) {
  // A full refresh is running and refreshes everything itself, in order (not in GSAP's types).
  if ((ScrollTrigger as unknown as { isRefreshing?: boolean }).isRefreshing) return;
  for (const t of only ?? ScrollTrigger.getAll()) {
    // `end` stays unset until a trigger's first refresh: GSAP's own test for this case.
    if (!t.end) t.refresh();
  }
}

/**
 * SplitText.create for text React renders. Use it instead of SplitText.create, inside useGsap.
 *
 * SplitText reverts by writing back the markup it saved (`innerHTML`), so after a revert the
 * element holds copies of React's nodes while React still holds the originals. Reverts happen
 * on every effect cleanup: React's dev double mount, a dependency change, and a client
 * navigation that keeps the page alive in a hidden Activity (cacheComponents). The next time
 * React changes those children it removes or inserts against a node that is no longer there:
 * "NotFoundError: Failed to execute 'removeChild' on 'Node'". This puts React's own nodes back
 * after each revert, so React and the page agree again.
 *
 * Split only text whose markup React never changes while it is split: a heading, a quote. A
 * split element must not hold state-driven children. In development, hot-editing the markup
 * inside a split element can still throw that error once; reload the page.
 */
export function splitText(target: Element | Element[], vars: SplitText.Vars) {
  const els = Array.isArray(target) ? target : [target];
  const kept = els.map((el) => [el, Array.from(el.childNodes)] as const);
  const split = SplitText.create(els, vars);
  const revert = split.revert.bind(split);
  // An own property, so gsap.context's revert and SplitText's own re-split (autoSplit) both call it.
  split.revert = () => {
    // Not split: nothing was written back, and React may have changed the children since.
    if (!split.isSplit) return;
    revert();
    for (const [el, nodes] of kept) {
      // React's nodes are out of the page now (SplitText detached or rewrapped them). If one is
      // back somewhere else, React moved it: leave SplitText's copy in place.
      if (nodes.every((n) => n.parentNode === el || !n.isConnected)) el.replaceChildren(...nodes);
    }
  };
  return split;
}

export { gsap, ScrollTrigger, Flip, SplitText };
