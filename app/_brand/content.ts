/*
 * Meridian's own words, in one place, so every page says the same true things.
 * Sources: the live site (getmeridian.tech), marketing/llms.txt and the landing
 * handoff in the old repo, and the team's meeting notes.
 *
 * Anything marked `example` is an illustration and must be labelled as one
 * wherever it is shown. Nothing here is a testimonial, a customer logo or a
 * metric, because there are none to show yet.
 */

export const LINES = {
  buildAnything: "Build anything.",
  anIdea: "An idea is all you need.",
  know: "Know your idea, before you build.",
  validate: "Validate ideas. Launch your MVP. Get pilot users.",
  oneLoop: "One loop, idea to revenue.",
  sevenStages: "Seven stages, one chat. Astra carries your idea through each of them.",
  prompt: "Describe your business idea…",
  noAccount: "No account needed.",
} as const;

export const PRODUCT = {
  name: "Meridian",
  agent: "Astra",
  /** What Meridian is, in one sentence. */
  what: "Meridian takes a founder from one sentence to a launched product.",
  verdicts:
    "Astra gives every feature a verdict before any code is written: build, defer or kill, scored by expected commercial value.",
  customers: "Demand is tested with real and synthetic customers before anything is built.",
  date: "The Revenue Viability Date is a forecast of the day the product starts paying for itself.",
} as const;

export type Stage = {
  n: number;
  /** Full name, as on the live site. */
  name: string;
  /** One word for tight places. */
  short: string;
  line: string;
};

export const STAGES: Stage[] = [
  { n: 1, name: "Brainstorm idea", short: "idea", line: "Astra pressure-tests your idea in chat: market, moat, and who pays." },
  { n: 2, name: "Target ideal users", short: "users", line: "Builds a synthetic market synced to real users; finds who feels the pain most." },
  { n: 3, name: "Build positioning", short: "positioning", line: "Positions you against live competitors on a map, not a hunch." },
  { n: 4, name: "Shape workflows", short: "workflows", line: "Turns validated signals into product workflows and a feature pipeline." },
  { n: 5, name: "Develop MVP", short: "mvp", line: "Vibe-codes the MVP with coding agents from your validated spec." },
  { n: 6, name: "Deploy and release", short: "deploy", line: "One-click deploys, a production URL, and a changelog per release." },
  { n: 7, name: "Market to socials", short: "market", line: "Drafts launch posts and pushes them to LinkedIn and your channels." },
];

export type Verdict = "build" | "defer" | "kill";

export const VERDICTS: { id: Verdict; meaning: string }[] = [
  { id: "build", meaning: "Customers asked for it and it pays. It goes into the first version." },
  { id: "defer", meaning: "Wanted, but not yet. It waits until there is revenue." },
  { id: "kill", meaning: "Nobody asked for it. It is cut before it costs you a weekend." },
];

export type Showcase = {
  name: string;
  /** The idea as a founder would have typed it. */
  idea: string;
  line: string;
  status: "MVP shipped" | "Pilot live";
};

/** The three products on the live site's showcase. These are real. */
export const SHOWCASES: Showcase[] = [
  {
    name: "SafeGuard Lanyard",
    idea: "A lanyard that detects an assault and silently alerts the authorities",
    line: "An AI-powered IoT lanyard with a built-in camera and microphone that detects assaults in real time and silently alerts the authorities.",
    status: "MVP shipped",
  },
  {
    name: "InsightLink Navigator",
    idea: "Chat surveys that map how work links to outcomes",
    line: "AI-powered knowledge extraction through chat surveys, with value-chain process mapping that links work to outcomes.",
    status: "MVP shipped",
  },
  {
    name: "PledgeConnect Events",
    idea: "Founders pledging budgets together for go-to-market events",
    line: "A platform where founders pledge budgets together for targeted go-to-market events, with predictive ROI analytics.",
    status: "Pilot live",
  },
];

/** The live site's own suggestion chips. Always shown as examples. */
export const EXAMPLE_IDEAS = [
  "A booking tool for indie gyms",
  "D2C skincare brand",
  "AI tutor for CBSE math",
] as const;

/**
 * A sample run, for showing what verdicts look like. Invented for the page:
 * label it "Sample run on an example idea" wherever it appears.
 */
export const SAMPLE_RUN = {
  example: true,
  idea: "A booking tool for indie gyms",
  asked: "40 gym owners, real and synthetic",
  features: [
    { feature: "Class booking", verdict: "build" as Verdict, reason: "31 of the 40 asked for it first." },
    { feature: "Diet plans from trainers", verdict: "defer" as Verdict, reason: "3 of the 40 brought it up." },
    { feature: "AI form-check on the phone camera", verdict: "defer" as Verdict, reason: "Wanted, but it is a second product." },
    { feature: "A supplements marketplace", verdict: "kill" as Verdict, reason: "Thin margins and a crowded shelf." },
  ],
  /** Days from today to the example forecast. Show the result as "Example forecast". */
  viabilityInDays: 96,
} as const;

export const NAV = ["How it works", "Showcases"] as const;
