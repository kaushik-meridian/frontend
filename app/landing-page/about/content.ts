/*
 * Generated from product_intelligence_engine/marketing/about.html by the parity-pages stream
 * (word for word; whitespace collapsed, curly quotes set, links pointed at the new routes).
 * Edit the words here; the layout is in ../_site.
 */

import { START_URL } from "../_config/site";
import type { AboutDoc } from "../_site/types";

export const about: AboutDoc = {
  meta: { title: "About · Meridian", description: "Meridian is the Autonomous Product OS for pre-seed founders and early product teams — validate what pays first, then build feature-by-feature in gates within runway, guided by Astra, your AI product agent." },
  kicker: "About Meridian",
  title: ["Stop building the", "wrong thing."],
  lead: `Meridian is the Autonomous Product OS for pre-seed founders and early product teams. You can build anything — the hard part is knowing what people will pay for. Meridian answers that with a number, not an opinion.`,
  sections: [
    {
      id: "our-mission",
      heading: "Our mission",
      html: `<p>Most pre-seed teams die from building the wrong thing — shipping features nobody pays for until the runway runs out. Meridian exists to flip that order: <strong>validate what pays first, then build it feature-by-feature in gates</strong>, so your product is never more than one step away from customer proof.</p>
<p>Everything starts with a Venture. From there, Meridian runs one closed loop from idea to revenue — discover what generates value, synthesize it into buildable features, and help you ship within runway.</p>`,
    },
    {
      id: "meet-astra",
      heading: "Meet Astra",
      html: `<p><strong>Astra</strong> is the autonomous AI product agent at the center of Meridian. One per venture, it runs the whole loop — onboard, position, gather market signals, validate them, synthesize features, simulate the build, execute, and release — and it keeps working between your sessions. Astra never builds blindly: product features are held for your sign-off, and every recommendation comes anchored to evidence and a commercial number.</p>`,
    },
    {
      id: "the-value-engine",
      heading: "The value engine",
      html: `<p>Astra is powered by three probabilistic algorithms that tune the agent to deliver value — validate the market, synthesize the product, simulate the build.</p>`,
      parts: [
        { name: "Synchronizer", kind: "synthetic market validation", html: `It builds a synthetic market kept in sync with your real users, so you can test signals against a living sample instead of a guess.` },
        { name: "Synthesizer", kind: "feature synthesis and scoring", html: `It indexes market signals and your codebase into buildable features, then scores each one by <strong>Expected Commercial Value</strong> — ARR at stake against dev cost — and returns a BUILD, DEFER, or KILL verdict.` },
        { name: "Simulator", kind: "critical-path project planning", html: `It schedules the work across your team and capacity, simulating timeline, budget, and resource shocks before a single line is written.` },
      ],
    },
    {
      id: "the-revenue-viability-date",
      heading: "The Revenue Viability Date",
      html: `<p>Every product and feature in Meridian carries a <strong>Revenue Viability Date</strong> — the point at which it becomes financially viable given its validated demand, expected commercial value, and the cost to build it. It turns the vague question “should we build this?” into a date you can plan a runway around.</p>`,
    },
    {
      id: "who-its-for",
      heading: "Who it’s for",
      html: `<p>Meridian is built for the people closest to the value: pre-seed and early-stage founders, solo builders, and the first product managers on a team. If you can build but need to know what pays — and you need a number, not an opinion — this is for you. Teams can run in builder or enterprise mode with role-based access for owners, managers, and individual contributors.</p>`,
    },
  ],
  cta: {
    heading: "An idea is all you need",
    text: "Start a venture and let Astra validate what pays before you build it.",
    label: "Start your Venture",
    href: `${START_URL}`,
  },
};
