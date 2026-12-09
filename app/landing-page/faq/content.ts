/*
 * Generated from product_intelligence_engine/marketing/faq.html by the parity-pages stream
 * (word for word; whitespace collapsed, curly quotes set, links pointed at the new routes).
 * Edit the words here; the layout is in ../_site.
 */

import { ROUTES as R, START_URL } from "../_config/site";
import type { FaqDoc } from "../_site/types";

export const faq: FaqDoc = {
  meta: { title: "FAQ · Meridian", description: "Answers to common questions about Meridian — the Autonomous Product OS, Astra, the Revenue Viability Date, how features are validated before you build, credits, privacy, and how Meridian differs from a roadmap tool." },
  kicker: "Frequently asked",
  title: "Questions, answered.",
  lead: `What Meridian is, who it’s for, and how Astra validates what pays before you build it. Still stuck? <a href="${R.contact}">Get in touch</a>.`,
  items: [
    {
      id: "what-is-meridian",
      q: "What is Meridian?",
      a: `Meridian is the Autonomous Product OS for pre-seed founders and early product teams. It runs one closed loop from idea to revenue — validate what pays first, then build it feature-by-feature in gates within runway — guided by Astra, an autonomous AI product agent. You can build anything; Meridian tells you what people will actually pay for, with a number instead of an opinion.`,
    },
    {
      id: "who-is-meridian-for",
      q: "Who is Meridian for?",
      a: `It’s built for the people closest to the value: pre-seed and early-stage founders, solo builders, and the first product managers on a team. If you can build but need to know what pays before you commit runway to it, Meridian is for you. Teams can run in builder or enterprise mode with role-based access for owners, managers, and individual contributors.`,
    },
    {
      id: "what-is-a-revenue-viability-date",
      q: "What is a Revenue Viability Date?",
      a: `The Revenue Viability Date is the point at which a product or feature becomes financially viable, given its validated demand, expected commercial value, and the cost to build it. It turns the vague question “should we build this?” into a date you can plan a runway around.`,
    },
    {
      id: "how-does-meridian-validate-features-before-i-build-them",
      q: "How does Meridian validate features before I build them?",
      a: `The Synchronizer builds a synthetic market kept in sync with your real users, so you can test signals and demand against a living sample instead of a guess. The Synthesizer then scores each candidate feature by Expected Commercial Value — ARR at stake against the cost to build — and returns a BUILD, DEFER, or KILL verdict. You validate first, then commit code only to what pays.`,
    },
    {
      id: "what-is-astra",
      q: "What is Astra?",
      a: `Astra is the autonomous AI product agent at the center of Meridian — one per venture. It runs the whole loop on your behalf: onboard, position, gather market signals, validate them, synthesize features, simulate the build, execute, and release. It keeps working between your sessions, but holds product decisions for your sign-off rather than building blindly.`,
    },
    {
      id: "do-i-need-to-write-code",
      q: "Do I need to write code?",
      a: `No. Meridian helps you decide what to build and plan how to build it, and the Vibe Builder can build tracks of validated features for you. If you’re a technical founder, you can connect your repository so Meridian indexes your real codebase; if you’re not, you can still validate, plan, and ship without writing code yourself.`,
    },
    {
      id: "is-there-a-free-tier-and-how-do-credits-work",
      q: "Is there a free tier, and how do credits work?",
      a: `You can start a venture for free, and new accounts receive a grant of starter credits. Credits meter the AI work Meridian does for you — market validation, feature synthesis, simulation, and builds — and are consumed based on the underlying compute each action uses. You top up as you scale; you’re never billed for work you didn’t run. For current pricing, start a venture or contact us.`,
    },
    {
      id: "how-is-this-different-from-a-roadmap-tool-like-productboard",
      q: "How is this different from a roadmap tool like Productboard?",
      a: `Roadmap tools help you organize and prioritize ideas you already have — they assume you know what to build. Meridian decides what is worth building: it validates demand against a synthetic-but-synced market, scores features by Expected Commercial Value, simulates the project plan, and then helps you build it in gates. It’s a decision and execution engine, not a backlog organizer.`,
    },
    {
      id: "can-i-import-existing-work",
      q: "Can I import existing work?",
      a: `Yes. You can connect a GitHub repository so Meridian indexes your real code into the feature graph, and you can pull existing boards in from Jira so prior planning becomes part of your venture. Integrations are managed per organization.`,
    },
    {
      id: "is-my-data-private",
      q: "Is my data private?",
      a: `Your venture data, repositories, and customer signals belong to you and are scoped to your organization. We use them to run Meridian for you, not to train shared models. We use PostHog for product analytics to understand and improve the experience. See our <a href="${R.privacy}">Privacy Policy</a> for the full detail on what’s collected, how it’s used, and your rights.`,
    },
  ],
  cta: {
    heading: "Ready to find out what pays?",
    text: "An idea is all you need. Start a venture and let Astra do the validation.",
    label: "Start your Venture",
    href: `${START_URL}`,
  },
};
