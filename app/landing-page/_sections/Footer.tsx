"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import type { MouseEvent } from "react";
import ds from "../../_ds/ds.module.css";
import { COPYRIGHT, FOOTER, OPERATOR, ROUTES, withChannel, type FooterLink } from "../_config/site";
import { cx, goToHash } from "../_lib/dom";
import { Consent } from "../_site/Consent";
import l from "../landing.module.css";
import s from "./Footer.module.css";

/*
 * The footer: every link the current site has, in one place. The landing's own (sections, sign in,
 * Book a call, the email) and the marketing site's (About, Blog, FAQ, Contact, the four legal pages,
 * LinkedIn and X), now pages of this app. "Cookie settings" reopens the cookie banner, which the
 * footer also mounts (see _site/Consent), so every landing route carries it.
 *
 * After the closing, the page ends with the Lift (transitions.md 4.12): the dusk sheet lifts off
 * the footer while the footer's content settles in. --reveal is written by StringTune: 0 when the
 * footer's top meets the bottom of the screen, 1 when its bottom does, at the end of the page.
 * Footer.module.css applies it only when the footer follows that closing.
 */

function Arrow() {
  return (
    <svg className={s.arrow} viewBox="0 0 16 16" fill="none" aria-hidden>
      <path d="M5 11 11 5M6 5h5v5" stroke="currentColor" strokeWidth="1.25" strokeLinecap="round" strokeLinejoin="round" />
    </svg>
  );
}

function Item({ link, home, current }: { link: FooterLink; home: boolean; current: string }) {
  if (link.action === "cookies") {
    return (
      <button type="button" className={cx(s.link, s.button)} data-cookie-settings>
        {link.label}
      </button>
    );
  }
  if (link.href.startsWith("#")) {
    return home ? (
      <a href={link.href} className={s.link} onClick={goToHash}>
        {link.label}
      </a>
    ) : (
      <Link href={`${ROUTES.home}${link.href}`} className={s.link}>
        {link.label}
      </Link>
    );
  }
  if (link.href.startsWith("/")) {
    return (
      <Link href={link.href} className={s.link} aria-current={current === link.href ? "page" : undefined}>
        {link.label}
      </Link>
    );
  }
  if (link.external) {
    return (
      <a href={link.href} className={s.link} target="_blank" rel="noopener noreferrer">
        {link.label}
        <Arrow />
        <span className={l.srOnly}> (opens in a new tab)</span>
      </a>
    );
  }
  // The app (sign in) carries the affiliate channel; mail links stay as they are.
  const toApp = link.href.startsWith("http")
    ? (e: MouseEvent<HTMLAnchorElement>) => {
        e.currentTarget.href = withChannel(link.href);
      }
    : undefined;
  return (
    <a href={link.href} className={s.link} onClick={toApp}>
      {link.label}
    </a>
  );
}

export function Footer() {
  const pathname = usePathname();
  const home = pathname === ROUTES.home;

  const toTop = (e: MouseEvent<HTMLAnchorElement>) => goToHash(e);

  return (
    <>
      <footer
        className={s.footer}
        data-ground="paper"
        string="progress"
        string-key="--reveal"
        string-enter-el="top"
        string-enter-vp="bottom"
        string-exit-el="bottom"
        string-exit-vp="bottom"
      >
        <div className={cx(l.wrap, s.inner)}>
          <div className={s.brand}>
            <Link href={ROUTES.home} className={ds.wordmark} aria-label="Meridian, home">
              <span className={ds.mark} aria-hidden />
              Meridian
            </Link>
            <p className={s.line}>Meridian takes a founder from one sentence to a launched product.</p>
          </div>

          <nav className={s.groups} aria-label="Footer">
            {FOOTER.map((g) => (
              <div key={g.title} className={s.group}>
                <h2 className={s.groupTitle}>{g.title}</h2>
                <ul className={s.links}>
                  {g.links.map((link) => (
                    <li key={link.label}>
                      <Item link={link} home={home} current={pathname} />
                    </li>
                  ))}
                </ul>
              </div>
            ))}
          </nav>

          <div className={s.base}>
            <p className={s.copy}>{COPYRIGHT}</p>
            <p className={s.copy}>{OPERATOR}</p>
            {/* DRAFT */}
            <a href="#top" className={cx(s.link, s.toTop)} onClick={toTop}>
              Back to top
              <svg className={s.arrow} viewBox="0 0 16 16" fill="none" aria-hidden>
                <path d="M8 13V3M4 7l4-4 4 4" stroke="currentColor" strokeWidth="1.25" strokeLinecap="round" strokeLinejoin="round" />
              </svg>
            </a>
          </div>
        </div>
      </footer>
      <Consent />
    </>
  );
}
