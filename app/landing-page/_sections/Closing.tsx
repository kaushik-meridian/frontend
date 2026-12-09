"use client";

import { useRef, useState, type FormEvent } from "react";
import ds from "../../_ds/ds.module.css";
import { BOOKING_URL, bookingEmbedUrl } from "../_config/site";
import { requestDemo } from "../_lib/api";
import { cx } from "../_lib/dom";
import { gsap, SplitText } from "../_lib/motion";
import { useGsap } from "../_lib/useGsap";
import l from "../landing.module.css";
import s from "./Closing.module.css";

/*
 * The close: book a call. Same flow and words as the current page's "Schedule a demo"
 * (ProContact.jsx): the email goes to the team, then Calendly opens in place with the email
 * filled in. The booking opens even if the first step fails, and there is always a plain link
 * to the same Calendly page.
 *
 * Centred over the dusk ground, whose light rises from below the middle (DESIGN.md: the close,
 * the end of the day). The headline rises out of its masks line by line as the section comes in;
 * the rest follows. Never submit this form in a test: it posts to the real backend.
 *
 * Two scroll transitions (design/landing/reanimate/transitions.md):
 *   - Dusk rises (4.11). The ground is the kit's dusk in two layers (ds.duskSides, ds.duskRim over
 *     paper). As the section arrives, the rim light rises 16svh and brightens, the side lights rise
 *     6svh: --dusk, written by StringTune, 0 when the top meets the bottom of the screen, 1 at the top.
 *   - Lift (4.12). At the end of the page the dusk sheet lifts off the footer: its bottom corners
 *     round and its sides draw in. Its bottom can never reach the top of the screen, so --lift is
 *     scrubbed by ScrollTrigger from "bottom bottom" to the end of the page ("max"). The footer's
 *     content settles in on the same stretch (Footer.module.css).
 * Both move only the ground layer; the section itself never moves, so it can be measured.
 */
export function Closing() {
  const root = useRef<HTMLElement>(null);
  const [email, setEmail] = useState("");
  const [busy, setBusy] = useState(false);
  const [sent, setSent] = useState(false);

  const submit = async (e: FormEvent) => {
    e.preventDefault();
    const value = email.trim().toLowerCase();
    if (!value.includes("@") || busy) return;
    setBusy(true);
    try {
      await requestDemo(value);
    } catch {
      /* the slot is what matters */
    } finally {
      setBusy(false);
      setSent(true);
    }
  };

  useGsap(root, ({ m, reduced, root: el }) => {
    if (reduced) return;
    const head = el.querySelector<HTMLElement>("[data-head]");
    if (head) {
      const split = SplitText.create(head, { type: "lines", mask: "lines", aria: "none" });
      gsap.from(split.lines, {
        yPercent: 108,
        duration: m.dur.scene,
        ease: m.ease.enter,
        stagger: m.stagger * 1.5,
        scrollTrigger: { trigger: head, start: "top 85%", once: true },
      });
    }
    gsap.from(el.querySelectorAll("[data-rise]"), {
      y: m.rise,
      autoAlpha: 0,
      duration: m.dur.slow,
      ease: m.ease.enter,
      stagger: m.stagger * 1.5,
      scrollTrigger: { trigger: el, start: "top 55%", once: true },
    });

    // Lift: linear, attached to the hand, done exactly at the end of the page.
    const ground = el.querySelector("[data-lift]");
    if (ground) {
      gsap.fromTo(
        ground,
        { "--lift": 0 },
        { "--lift": 1, ease: "none", scrollTrigger: { trigger: el, start: "bottom bottom", end: "max", scrub: true } },
      );
    }
  });

  return (
    <section
      ref={root}
      id="book"
      data-ground="dusk"
      data-warm="enter"
      className={cx(l.section, s.section)}
      aria-labelledby="book-title"
      string="progress"
      string-key="--dusk"
      string-enter-el="top"
      string-enter-vp="bottom"
      string-exit-el="top"
      string-exit-vp="top"
    >
      <div className={s.ground} aria-hidden data-lift>
        <div className={cx(s.light, s.sides, ds.duskSides)} />
        <div className={cx(s.light, s.rim, ds.duskRim)} />
        <div className={cx(ds.grain, s.grain)} />
      </div>
      <div className={cx(l.wrap, s.inner)}>
        <p className={l.kicker} data-rise>
          Contact us
        </p>
        <h2 id="book-title" className={cx(l.xl, s.title)} data-head>
          See your idea <br className={s.br} />
          become a business.
        </h2>
        <p className={cx(l.lead, s.lead)} data-rise>
          Thirty minutes with our team. Bring an idea; leave with a validation plan.
        </p>

        {sent ? (
          <div className={s.booking}>
            <p className={s.ok} role="status">
              Pick a slot that works for you.
            </p>
            <div className={s.frame}>
              <iframe
                className={s.calendly}
                title="Book a call with Meridian"
                src={bookingEmbedUrl(email.trim().toLowerCase(), typeof window === "undefined" ? "" : window.location.hostname)}
                loading="lazy"
              />
            </div>
          </div>
        ) : (
          <div className={s.ask} data-rise>
            <form className={cx(ds.prompt, s.form)} onSubmit={submit}>
              <label htmlFor="book-email" className={l.srOnly}>
                Work email
              </label>
              <input
                id="book-email"
                className={ds.promptInput}
                type="email"
                required
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                placeholder="you@company.com"
                autoComplete="email"
              />
              <button type="submit" className={cx(ds.btn, ds.primary, s.submit)} disabled={busy}>
                {busy ? "Opening…" : "Book a call"}
                {!busy && (
                  <svg viewBox="0 0 20 20" fill="none" aria-hidden>
                    <path d="M4 10h12m-5-5 5 5-5 5" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round" />
                  </svg>
                )}
              </button>
            </form>
            <a className={s.direct} href={BOOKING_URL} target="_blank" rel="noopener noreferrer">
              or pick a time directly on Calendly
              <svg viewBox="0 0 16 16" fill="none" aria-hidden>
                <path d="M5 11 11 5M6 5h5v5" stroke="currentColor" strokeWidth="1.25" strokeLinecap="round" strokeLinejoin="round" />
              </svg>
              <span className={l.srOnly}> (opens in a new tab)</span>
            </a>
          </div>
        )}
      </div>
    </section>
  );
}
