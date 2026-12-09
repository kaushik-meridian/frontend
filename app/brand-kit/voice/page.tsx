import type { Metadata } from "next";
import type { ReactNode } from "react";
import { LINES, PRODUCT, SAMPLE_RUN } from "../../_brand/content";
import { Bubble, Button, Card, ds, Ground, NoonLine, PromptBar, Tag, TextInput, VerdictMark } from "../../_ds/components";
import { OnHold, Section, Shell, SpecTable, Sub } from "../_bk/bk";
import { CopyButton } from "./CopyButton";
import { VoiceCheck } from "./VoiceCheck";
import v from "./voice.module.css";

export const metadata: Metadata = {
  title: "Voice. Meridian brand guidelines",
};

const cx = (...k: (string | false | undefined)[]) => k.filter(Boolean).join(" ");
const words = (t: string) => t.trim().split(/\s+/).length;

export default function Page() {
  return (
    <Shell slug="voice">
      <Principles />
      <Tone />
      <Messaging />
      <Vocabulary />
      <Mechanics />
      <Examples />
    </Shell>
  );
}

/* ---------- 2.1 Voice principles ---------- */

const PRINCIPLES: { name: string; line: string; dos: string[]; donts: string[]; show: ReactNode; showNote: string }[] = [
  {
    name: "Plain",
    line: "Real words, short sentences, one idea in each. If a twelve-year-old would stumble on a word, change it.",
    dos: ["Describe your business idea in a sentence.", "Astra asks who pays before anything is built."],
    donts: ["Leverage our AI-powered ideation engine to unlock your vision.", "Synergise validated insights across your venture funnel."],
    show: <PromptBar />,
    showNote: "The prompt: seven words to start",
  },
  {
    name: "Warm",
    line: "On the founder’s side. Encouraging without gushing; patient with a first idea, never cute about it.",
    dos: ["Good start. Two questions before anything is built.", "An idea is all you need."],
    donts: ["Amazing idea!! You’re going to crush it.", "Hey superstar, ready to change the world?"],
    show: (
      <div className={v.chatShow}>
        <Bubble from="founder">{SAMPLE_RUN.idea}.</Bubble>
        <Bubble from="astra">Good start. Two questions before anything is built: who pays, and how do they book today?</Bubble>
      </div>
    ),
    showNote: "Astra’s first reply. Example",
  },
  {
    name: "Exact",
    line: "Numbers, names and dates instead of adjectives. Say who was asked and how many. Label anything invented.",
    dos: ["31 of the 40 asked for class booking first.", "Example forecast: 96 days to the Revenue Viability Date."],
    donts: ["Most users loved this feature.", "You’ll be profitable in no time."],
    show: (
      <div className={v.verdictShow}>
        <span className={v.feature}>
          <VerdictMark verdict="build">Class booking</VerdictMark>
        </span>
        <span className={ds.bodySm}>31 of the 40 asked for it first.</span>
      </div>
    ),
    showNote: "A verdict with its reason. Example",
  },
  {
    name: "Candid",
    line: "Say what the evidence says, kindly, including no. Say what is not known yet. Never hedge to be liked.",
    dos: ["Nobody asked for it. It is cut before it costs you a weekend.", "The date is a forecast, not a promise."],
    donts: ["This feature may potentially be deprioritised at a later stage.", "Guaranteed revenue in 90 days."],
    show: (
      <div className={v.verdictShow}>
        <span className={v.feature}>
          <VerdictMark verdict="kill">A supplements marketplace</VerdictMark>
        </span>
        <span className={ds.bodySm}>Thin margins and a crowded shelf.</span>
      </div>
    ),
    showNote: "A kill, and why. Example",
  },
];

function Principles() {
  return (
    <Section
      chapter="voice"
      id="principles"
      lead="Meridian sounds like a friend who has built things before: plain, warm, exact and candid. Four principles, each shown where it matters most."
    >
      <div className={v.principles}>
        {PRINCIPLES.map((p) => (
          <article key={p.name} className={v.principle}>
            <div className={v.pText}>
              <h3 className={ds.dLg}>{p.name}</h3>
              <p className={cx(ds.bodyLg, v.muted)}>{p.line}</p>
              <div className={v.lines}>
                {p.dos.map((d) => (
                  <p key={d} className={v.lineDo}>
                    <b>Write</b>
                    <span>{d}</span>
                  </p>
                ))}
                {p.donts.map((d) => (
                  <p key={d} className={v.lineDont}>
                    <b>Not</b>
                    <span>{d}</span>
                  </p>
                ))}
              </div>
            </div>
            <figure className={v.pShow}>
              <Ground kind="haze" className={v.pStage}>
                {p.show}
              </Ground>
              <figcaption className={ds.caption}>{p.showNote}</figcaption>
            </figure>
          </article>
        ))}
      </div>
    </Section>
  );
}

/* ---------- 2.2 Tone by moment ---------- */

function Meter({ label, n }: { label: string; n: number }) {
  return (
    <span className={v.meter} aria-label={`${label} ${n} of 5`}>
      <span>{label}</span>
      <span className={v.meterDots}>
        {[1, 2, 3, 4, 5].map((i) => (
          <i key={i} className={i <= n ? v.on : undefined} />
        ))}
      </span>
    </span>
  );
}

const MOMENTS: { name: string; where: string; tone: string; energy: number; detail: number; example: ReactNode; avoid: string }[] = [
  {
    name: "Homepage",
    where: "Hero, section heads, the close",
    tone: "Bright, inviting, brief",
    energy: 4,
    detail: 1,
    example: (
      <div className={v.exHero}>
        <Ground kind="dawn" grain className={v.exHalf} />
        <Ground kind="noon" grain className={cx(v.exHalf, v.exRight)} />
        <NoonLine />
        <span className={cx(ds.dSm, v.exCross)}>
          <span>Build</span>
          <span className={v.onIndigo}>anything.</span>
        </span>
        <OnHold className={v.holdTag} />
      </div>
    ),
    avoid: "Feature lists, jargon, superlatives",
  },
  {
    name: "Product",
    where: "Astra in a run, labels, reasons",
    tone: "Calm, specific, on your side",
    energy: 2,
    detail: 4,
    example: (
      <div className={v.exPad}>
        <Bubble from="astra">I asked 40 gym owners, real and synthetic. 31 asked for class booking first.</Bubble>
      </div>
    ),
    avoid: "Cheerleading, hedging, scores without reasons",
  },
  {
    name: "Errors",
    where: "Forms, failed stages, lost connection",
    tone: "Plain and calm: what happened, what to do",
    energy: 1,
    detail: 4,
    example: (
      <div className={v.exPad}>
        <div className={v.banner}>
          <span>
            <b>Astra couldn’t finish Build positioning.</b> Your idea and answers are saved.
          </span>
          <Button variant="secondary">Try again</Button>
        </div>
      </div>
    ),
    avoid: "“Oops”, apologies, blame, codes without words",
  },
  {
    name: "Empty states",
    where: "No ideas, no runs, no results",
    tone: "Inviting, with one next step",
    energy: 3,
    detail: 2,
    example: (
      <div className={cx(v.exPad, v.empty)}>
        <span className={ds.titleMd}>No ideas yet.</span>
        <span className={cx(ds.bodySm, v.muted)}>Describe one in a sentence and Astra will take it from there.</span>
        <Button>Describe an idea</Button>
      </div>
    ),
    avoid: "“No data”, blank screens, more than one action",
  },
  {
    name: "Social",
    where: "Instagram, X, LinkedIn, Discord",
    tone: "Bright and concrete, one idea per post",
    energy: 4,
    detail: 3,
    example: (
      <div className={cx(v.exPad, v.post)}>
        <span className={v.postHead}>
          <i aria-hidden />
          <b>Meridian</b>
          <Tag>Example post</Tag>
        </span>
        <span className={ds.bodySm}>
          Before you spend your weekends building it, find out who would pay for it. Describe your idea in one sentence. No account needed.
        </span>
      </div>
    ),
    avoid: "Hype, hashtag walls, emoji as punctuation",
  },
  {
    name: "Partner and press",
    where: "Announcements, decks, bios",
    tone: "Exact, modest, agreed",
    energy: 2,
    detail: 5,
    example: (
      <div className={cx(v.exPad, v.press)}>
        <span className={ds.bodySm}>
          {PRODUCT.what} For physical products, it designs the casing and the circuit board. <b>Coming with Armature Labs:</b> prototypes, built.
        </span>
      </div>
    ),
    avoid: "Claims not yet agreed, figures we cannot source",
  },
];

function Tone() {
  return (
    <Section
      chapter="voice"
      id="tone"
      lead="One voice, many moments. The voice never changes; the tone moves with what the reader is doing, from a bright first line to a calm error."
    >
      <div className={v.tone}>
        <div className={v.toneHead}>
          <span>Moment</span>
          <span>Tone</span>
          <span>Sounds like</span>
          <span>Avoid</span>
        </div>
        {MOMENTS.map((m) => (
          <div key={m.name} className={v.toneRow}>
            <div className={v.toneName}>
              <h3 className={ds.titleLg}>{m.name}</h3>
              <span className={ds.caption}>{m.where}</span>
            </div>
            <div className={v.toneDial}>
              <span className={ds.bodyMd}>{m.tone}</span>
              <Meter label="Energy" n={m.energy} />
              <Meter label="Detail" n={m.detail} />
            </div>
            <div className={v.toneEx}>{m.example}</div>
            <p className={cx(ds.bodySm, v.muted)}>{m.avoid}</p>
          </div>
        ))}
      </div>
      <p className={cx(ds.caption, v.note)}>Every example in this chapter is an illustration written to these rules. The gym idea and its numbers are a sample run, not a customer.</p>
    </Section>
  );
}

/* ---------- 2.3 Messaging ---------- */

const ONE_LINE = PRODUCT.what;
const FIFTY =
  "Meridian takes a founder from one sentence to a launched product. Describe an idea and Astra, Meridian’s AI agent, tests demand with real and synthetic customers, gives every feature a verdict before code is written, ships the MVP, drafts the launch posts and forecasts the day it pays for itself.";

function Messaging() {
  return (
    <Section
      chapter="voice"
      id="messaging"
      lead="Meridian’s own lines, from the live site, arranged by the job each one does. Use them as written; they are the brand’s most repeated words."
    >
      <div className={v.house}>
        <div className={v.roof}>
          <Ground kind="dawn" grain className={v.roofHalf} />
          <Ground kind="noon" grain className={cx(v.roofHalf, v.roofRight)} />
          <NoonLine />
          <span className={v.roofKey}>Signature</span>
          <h3 className={cx(ds.dLg, v.roofLine)}>
            <span>Build</span>
            <span className={v.onIndigo}>anything.</span>
          </h3>
          <OnHold className={v.holdTag} />
        </div>
        <div className={v.promise}>
          <span className={v.key}>Promise</span>
          <p className={ds.dLg}>{LINES.know}</p>
        </div>
        <div className={v.pillars}>
          {(
            [
              ["Validate ideas.", "Real and synthetic customers are asked first. Every feature gets a verdict: build, defer or kill."],
              ["Launch your MVP.", "Coding agents build from the validated spec. One-click deploy, a live URL, a changelog per release."],
              ["Get pilot users.", "Launch posts drafted and published to LinkedIn and other channels."],
            ] as const
          ).map(([t, d]) => (
            <div key={t} className={v.pillar}>
              <p className={ds.dSm}>{t}</p>
              <p className={cx(ds.bodySm, v.muted)}>{d}</p>
            </div>
          ))}
        </div>
        <div className={v.base}>
          <span className={v.key}>Steered by</span>
          <p className={ds.titleLg}>The Revenue Viability Date: the day the product starts paying for itself.</p>
        </div>
      </div>

      <Sub title="The lines and their jobs" note="Set in the voice they are written in. Each has one job; don’t swap them around.">
        <div className={v.lineTable}>
          {(
            [
              [LINES.buildAnything, "Signature", "The hero, the close, a launch video’s last frame"],
              [LINES.know, "Promise", "Under the hero, decks, the first line of a bio"],
              [LINES.anIdea, "Invitation", "Next to the prompt, empty states, social"],
              [LINES.validate, "What it does", "Feature sections, partner pages, the app store"],
              [LINES.oneLoop, "The shape", "How-it-works sections, diagrams"],
              [LINES.sevenStages, "How it works", "The stages section, onboarding"],
              [LINES.prompt, "The way in", "The prompt bar’s placeholder, only"],
              [LINES.noAccount, "The reassurance", "Under every prompt bar"],
            ] as const
          ).map(([line, job, use]) => (
            <div key={line} className={v.lineRow}>
              <p className={ds.dSm}>{line}</p>
              <span className={v.lineJob}>{job}</span>
              <span className={cx(ds.bodySm, v.muted)}>{use}</span>
            </div>
          ))}
        </div>
      </Sub>

      <Sub title="Boilerplate" note="For bios, press, directories and partner pages. Word counts are counted from the text itself.">
        <div className={v.boiler}>
          <figure className={v.boilerCard}>
            <div className={v.boilerHead}>
              <span className={ds.titleMd}>One line</span>
              <span className={ds.caption}>{words(ONE_LINE)} words</span>
              <CopyButton text={ONE_LINE} />
            </div>
            <p className={ds.dSm}>{ONE_LINE}</p>
          </figure>
          <figure className={v.boilerCard}>
            <div className={v.boilerHead}>
              <span className={ds.titleMd}>Fifty words</span>
              <span className={ds.caption}>{words(FIFTY)} words</span>
              <CopyButton text={FIFTY} />
            </div>
            <p className={ds.bodyLg}>{FIFTY}</p>
          </figure>
        </div>
      </Sub>
    </Section>
  );
}

/* ---------- 2.4 Vocabulary ---------- */

const SAY: [string, string, string][] = [
  ["founder, you", "user, entrepreneur, solopreneur", "Speak to the person, not the account"],
  ["idea", "concept, venture, vision", "It is what they type"],
  ["Astra", "the bot, our AI, copilot, assistant", "The agent has a name; use it"],
  ["build, defer, kill", "approve, reject, deprioritise, score", "The three verdicts, always these words"],
  ["Revenue Viability Date, then “the date”", "RVD, break-even date, profit date", "One named idea, written in full first"],
  ["real and synthetic customers", "AI personas, fake users, simulated users", "Both, and in that order"],
  ["asked", "surveyed, polled, sampled", "Plain, and true of both kinds"],
  ["build, launch, ship", "leverage, unlock, supercharge, unleash", "Verbs that say what happens"],
  ["showcases", "case studies, success stories, clients", "Real products, shown as they are"],
  ["Example, Example forecast", "demo, mock, illustrative purposes only", "The label every invented piece carries"],
  ["No account needed.", "No sign-up required!", "Calm, and without the exclamation"],
  ["Coming with Armature Labs", "powered by, in partnership with", "Until both sides announce more"],
];

function Vocabulary() {
  return (
    <Section
      chapter="voice"
      id="vocabulary"
      lead="Say this, not that. The words Meridian uses are the plainest true ones; the words it avoids are the ones every startup uses."
    >
      <div className={v.say}>
        <div className={v.sayHead}>
          <span>Say</span>
          <span>Not</span>
          <span>Why</span>
        </div>
        {SAY.map(([s, n, why]) => (
          <div key={s} className={v.sayRow}>
            <span className={v.sayYes}>{s}</span>
            <span className={v.sayNo}>{n}</span>
            <span className={cx(ds.bodySm, v.muted)}>{why}</span>
          </div>
        ))}
      </div>

      <Sub title="Never" note="Words that promise without saying anything. If one slips in, cut it; the sentence is almost always better without it.">
        <p className={v.never}>
          {["revolutionary", "game-changing", "seamless", "magic", "effortless", "cutting-edge", "disrupt", "10x", "journey", "simply", "just", "oops", "unleash", "supercharge"].map(
            (w) => (
              <span key={w}>{w}</span>
            ),
          )}
        </p>
      </Sub>

      <Sub title="Check a line" note="Type or paste copy. It flags the words above and the mechanical rules in the next section; tone still needs a person.">
        <VoiceCheck />
      </Sub>
    </Section>
  );
}

/* ---------- 2.5 Writing mechanics ---------- */

const RULES: { name: string; rule: string; good: ReactNode; bad: ReactNode }[] = [
  {
    name: "Sentence case",
    rule: "Everywhere: headlines, buttons, labels, tags, menus. Capitals only for the first word and for names.",
    good: <Button>Start building</Button>,
    bad: <Button variant="secondary">Start Building Now</Button>,
  },
  {
    name: "Full stops",
    rule: "A headline that is a sentence ends with a full stop. Buttons, labels and tags never do. No exclamation marks, anywhere.",
    good: <span className={ds.dSm}>Build anything.</span>,
    bad: <span className={ds.dSm}>Build anything!</span>,
  },
  {
    name: "Numbers",
    rule: "Numerals for anything counted or measured. Words for one to nine in running prose that is not data. Use the reader’s grouping: 1,20,000 in India, 120,000 elsewhere.",
    good: <span className={v.mono}>31 of the 40 · Seven stages</span>,
    bad: <span className={v.mono}>thirty-one of forty · 7 Stages</span>,
  },
  {
    name: "Dates and times",
    rule: "Day, month, year, with no ordinals: 8 December 2026; in tight places, 8 Dec. Times in 24 hours with the zone when it matters: 10:45 IST.",
    good: <span className={v.mono}>8 December 2026, 10:45 IST</span>,
    bad: <span className={v.mono}>12/08/26, 10.45am</span>,
  },
  {
    name: "Money",
    rule: "Symbol first, no space: ₹499, $12. Say the period in words: ₹499 a month.",
    good: <span className={v.mono}>₹499 a month</span>,
    bad: <span className={v.mono}>INR 499/- p.m.</span>,
  },
  {
    name: "The Example label",
    rule: "Every invented example, number, screen or sample run carries a visible label at its top: “Example”, “Example forecast” or “Sample run on an example idea”.",
    good: (
      <Card compact className={v.exCard}>
        <Tag>Example forecast</Tag>
        <span className={cx(ds.dSm, v.indigo)}>96 days</span>
      </Card>
    ),
    bad: (
      <Card compact className={v.exCard}>
        <span className={cx(ds.dSm, v.indigo)}>96 days</span>
        <span className={ds.caption}>Our average founder</span>
      </Card>
    ),
  },
  {
    name: "Quotes and dashes",
    rule: "Curly quotes and apostrophes: “it’s”. Where others reach for a dash, use a colon or a full stop. Write “and”, not “&”.",
    good: <span className={v.mono}>One loop: idea to revenue.</span>,
    bad: <span className={v.mono}>One loop - idea &amp; revenue</span>,
  },
  {
    name: "Spelling",
    rule: "British English: colour, centre, licence, organise. No serial comma: plain, warm and exact.",
    good: <span className={v.mono}>Colour, centre and licence</span>,
    bad: <span className={v.mono}>Color, center, and license</span>,
  },
];

function Mechanics() {
  return (
    <Section
      chapter="voice"
      id="mechanics"
      lead="The small rules that make a hundred pages sound like one writer. Each is shown right and wrong."
    >
      <div className={v.rules}>
        {RULES.map((r) => (
          <div key={r.name} className={v.ruleRow}>
            <div className={v.ruleText}>
              <h3 className={ds.titleLg}>{r.name}</h3>
              <p className={cx(ds.bodySm, v.muted)}>{r.rule}</p>
            </div>
            <figure className={v.ruleCell}>
              <div className={v.ruleStage}>{r.good}</div>
              <figcaption className={v.yes}>Do</figcaption>
            </figure>
            <figure className={v.ruleCell}>
              <div className={cx(v.ruleStage, v.ruleBad)}>{r.bad}</div>
              <figcaption className={v.no}>Don’t</figcaption>
            </figure>
          </div>
        ))}
      </div>
    </Section>
  );
}

/* ---------- 2.6 Before and after ---------- */

const REWRITES: { where: string; before: ReactNode; after: ReactNode; why: string[] }[] = [
  {
    where: "Homepage hero",
    before: <p className={cx(ds.titleLg, v.bText)}>Unleash the power of AI to supercharge your startup journey!</p>,
    after: <p className={ds.dSm}>{LINES.know}</p>,
    why: ["Plain", "One promise, not four buzzwords"],
  },
  {
    where: "Verdict reason",
    before: <p className={cx(ds.bodyMd, v.bText)}>Priority score 0.32. Not recommended at this time.</p>,
    after: (
      <span className={v.pair}>
        <span className={v.feature}>
          <VerdictMark verdict="defer">Diet plans from trainers</VerdictMark>
        </span>
        <span className={ds.bodySm}>3 of the 40 brought it up.</span>
      </span>
    ),
    why: ["Exact", "Who was asked and how many"],
  },
  {
    where: "Error",
    before: <p className={cx(ds.bodyMd, v.bText)}>Oops! Something went wrong 😕 Please try again later.</p>,
    after: (
      <div className={v.banner}>
        <span>
          <b>Astra couldn’t finish Build positioning.</b> Your idea and answers are saved.
        </span>
        <Button variant="secondary">Try again</Button>
      </div>
    ),
    why: ["Candid", "What happened, what is safe, what to do"],
  },
  {
    where: "Empty state",
    before: <p className={cx(ds.bodyMd, v.bText)}>No data found.</p>,
    after: (
      <span className={v.pair}>
        <span className={ds.titleMd}>No ideas yet.</span>
        <span className={ds.bodySm}>Describe one in a sentence and Astra will take it from there.</span>
      </span>
    ),
    why: ["Warm", "An invitation and one next step"],
  },
  {
    where: "Form error",
    before: <TextInput label="Email" value="founder@" state="error" message="INVALID INPUT" />,
    after: <TextInput label="Email" value="founder@" state="error" message="That email is missing its domain, like @gmail.com." />,
    why: ["Plain", "Say what is wrong and how to fix it"],
  },
  {
    where: "Forecast",
    before: <p className={cx(ds.bodyMd, v.bText)}>You’ll be profitable in 3 months! 💰</p>,
    after: (
      <span className={v.pair}>
        <Tag>Example forecast</Tag>
        <span className={ds.bodyMd}>96 days to the Revenue Viability Date: the day this product starts paying for itself.</span>
      </span>
    ),
    why: ["Exact", "A forecast, labelled, with its name"],
  },
  {
    where: "Social post",
    before: <p className={cx(ds.bodyMd, v.bText)}>🚀 HUGE NEWS: we’re revolutionizing how startups get built!!! #AI #startup #founders</p>,
    after: (
      <p className={ds.bodyMd}>Before you spend your weekends building it, find out who would pay for it. Describe your idea in one sentence. No account needed.</p>
    ),
    why: ["Bright", "One concrete idea per post"],
  },
  {
    where: "Partner announcement",
    before: <p className={cx(ds.bodyMd, v.bText)}>Meridian partners with Armature Labs to disrupt hardware manufacturing forever.</p>,
    after: (
      <p className={ds.bodyMd}>
        Meridian already designs hardware prototypes. <b>Coming with Armature Labs:</b> the physical product gets built, too.
      </p>
    ),
    why: ["Candid", "Only what has been agreed"],
  },
];

function Examples() {
  return (
    <Section
      chapter="voice"
      id="examples"
      lead="Eight rewrites, from a hero line to a form error. The before is the copy any startup could have written; the after is Meridian."
    >
      <div className={v.rewrites}>
        <div className={v.rwHead}>
          <span>Where</span>
          <span>Before</span>
          <span>After</span>
        </div>
        {REWRITES.map((r) => (
          <div key={r.where} className={v.rw}>
            <div className={v.rwWhere}>
              <h3 className={ds.titleMd}>{r.where}</h3>
              <span className={v.rwWhy}>
                <b>{r.why[0]}</b> {r.why[1]}
              </span>
            </div>
            <div className={cx(v.rwCell, v.rwBefore)}>{r.before}</div>
            <div className={cx(v.rwCell, v.rwAfter)}>{r.after}</div>
          </div>
        ))}
      </div>
      <SpecTable
        compact
        head={["Before you publish", ""]}
        rows={[
          ["Read it aloud", "Would a person who has built things say it this way?"],
          ["Count the claims", "Each one true today, sourced, or labelled as an example"],
          ["Find the number", "Could a word be replaced by a count, a name or a date?"],
          ["Check the label", "Every invented screen, figure and run says “Example”"],
        ]}
      />
    </Section>
  );
}
