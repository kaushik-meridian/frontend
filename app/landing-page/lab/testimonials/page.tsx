import type { Metadata } from "next";
import type { Testimonial } from "../../_config/testimonials";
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
 * cannot break the checks. The testimonials slider is shown with SAMPLE entries: they are not
 * quotes, nobody said them, and each is labelled "Sample, not a real quote". They live here and
 * never in _config/testimonials.ts, which stays empty until real, permitted quotes arrive.
 */
export const metadata: Metadata = { title: "Lab: testimonials, marquee, closing · Meridian", robots: { index: false } };

const SAMPLES: Testimonial[] = [
  {
    quote:
      "A founder’s own words go here, exactly as they said them: what they set out to build, and what changed once Astra’s verdicts were in.",
    name: "Founder name",
    role: "Founder, their product",
    sample: true,
  },
  {
    quote: "A short quote sits like this, in one breath.",
    name: "Second founder",
    role: "Role, company",
    sample: true,
  },
  {
    quote:
      "A longer quote shows how the slider holds four lines: the problem they started with, what real and synthetic customers told them before any code, and where the product is today.",
    name: "Third founder",
    role: "Role, company",
    sample: true,
  },
];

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
            <Testimonials items={SAMPLES} />
            <Closing />
          </main>
          <Footer />
        </MotionRoot>
      </LandingStore>
    </div>
  );
}
