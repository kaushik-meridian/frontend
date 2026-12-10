import type { Metadata } from "next";
import { DEMO_QUOTES } from "../../_config/testimonials";
import { MotionRoot } from "../../_lib/MotionRoot";
import { LandingStore } from "../../_lib/store";
import { Closing } from "../../_sections/Closing";
import { Footer } from "../../_sections/Footer";
import { Header } from "../../_sections/Header";
import { Marquee } from "../../_sections/Marquee";
import { Testimonials } from "../../_sections/Testimonials";
import l from "../../landing.module.css";

/*
 * Lab: the parity-pages stream's sections on their own route, so a half-finished file elsewhere
 * cannot break the checks. The testimonials carousel is shown with the demo quotes alone
 * (_config/testimonials.ts): invented for the demo MVP, nobody said them.
 */
export const metadata: Metadata = { title: "Lab: testimonials, marquee, closing · Meridian", robots: { index: false } };

export default function Page() {
  return (
    <div className={l.landing} data-landing>
      <a className={l.skip} href="#main">
        Skip to content
      </a>
      <LandingStore>
        <MotionRoot>
          <Header />
          <main id="main">
            <div style={{ height: "var(--l-header)" }} aria-hidden />
            <Marquee />
            <Testimonials items={DEMO_QUOTES} />
            <Closing />
          </main>
          <Footer />
        </MotionRoot>
      </LandingStore>
    </div>
  );
}
