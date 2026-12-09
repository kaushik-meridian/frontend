import type { Metadata } from "next";
import type { ReactNode } from "react";
import { EXAMPLE_IDEAS, LINES, PRODUCT, SAMPLE_RUN, SHOWCASES, STAGES } from "../../_brand/content";
import { Bubble, Card, DateReadout, ds, Ground, NoonLine, PromptBar, StageSteps, Tag, VerdictList, VerdictMark } from "../../_ds/components";
import { Frame, Note, OnHold, Section, Shell, SpecTable, Specimen, Sub } from "../_bk/bk";
import { Lockup, LogoMark } from "../logo/mark";
import { PeakDrawing, PlaceDrawing, TimeDrawing } from "./drawings";
import f from "./foundation.module.css";
import { NoonSplit } from "./NoonSplit";

export const metadata: Metadata = {
  title: "Foundation. Meridian brand guidelines",
};

const cx = (...k: (string | false | undefined)[]) => k.filter(Boolean).join(" ");

export default function Page() {
  return (
    <Shell slug="foundation">
      <Idea />
      <Purpose />
      <Positioning />
      <Personality />
      <Audiences />
      <Architecture />
      <p className={cx(ds.caption, f.sources)}>
        Sources for this chapter: the team’s meeting notes of 4 December 2026, the live site at getmeridian.tech, the product’s own marketing
        text, and the design brief (<code>design/01-brief.md</code>). Nothing here is a customer claim or a metric.
      </p>
    </Shell>
  );
}

/* ---------- 1.1 The brand idea ---------- */

const SPLIT_ROWS = [
  { feature: "Class booking", verdict: "build" as const, reason: "31 of 40 asked first." },
  { feature: "Diet plans", verdict: "defer" as const, reason: "3 of 40 raised it." },
  { feature: "Supplements", verdict: "kill" as const, reason: "A crowded shelf." },
];

function Idea() {
  return (
    <Section
      chapter="foundation"
      id="idea"
      lead={
        <>
          <p>
            Version 3’s idea is One Light: a room of coloured light with one opening, and the opening is where something happens. You type, Astra
            speaks, a date appears. The founders are still choosing the hero story.
          </p>
          <p>
            Kept below from v2: one line divides everything Meridian makes. Before it, an idea: a sentence, paper, early light. After it, a product:
            flat indigo, clear and finished. The line is noon, the moment the sun crosses the meridian. <OnHold />
          </p>
        </>
      }
    >
      <NoonSplit
        before={
          <div className={f.am}>
            <div className={f.sideHead}>
              <span className={ds.label}>Before the line</span>
              <span className={ds.dMd}>An idea</span>
            </div>
            <div className={f.amBody}>
              <PromptBar value={SAMPLE_RUN.idea} />
            </div>
            <Tag>Example idea</Tag>
          </div>
        }
        after={
          <div className={f.pm}>
            <div className={f.sideHead}>
              <span className={ds.label}>After the line</span>
              <span className={ds.dMd}>A product</span>
            </div>
            <Card lifted className={f.pmCard}>
              <div className={f.pmCardHead}>
                <span className={ds.label}>{SAMPLE_RUN.idea}</span>
                <Tag>Sample run on an example idea</Tag>
              </div>
              <VerdictList rows={SPLIT_ROWS} />
              <div className={f.pmDate}>
                <span className={cx(ds.dMd, f.indigo)}>{SAMPLE_RUN.viabilityInDays} days</span>
                <span className={ds.caption}>to the Revenue Viability Date. Example forecast.</span>
              </div>
            </Card>
          </div>
        }
      />
      <p className={cx(ds.caption, f.hint)}>Drag the line, or focus it and use the arrow keys. The idea and the sample run are examples.</p>

      <Sub title="Read three ways" note="The name carries the idea already. These are what the word means; nothing is invented for the brand.">
        <div className={f.three}>
          <figure>
            <TimeDrawing />
            <figcaption>
              <h4 className={ds.titleMd}>Time: a.m. and p.m.</h4>
              <p className={cx(ds.bodySm, f.muted)}>
                Meridian comes from the Latin for midday. It is the m in a.m. and p.m.: ante meridiem, before midday, and post meridiem, after it. Read
                loosely: before Meridian, an idea; after, a product.
              </p>
            </figcaption>
          </figure>
          <figure>
            <PlaceDrawing />
            <figcaption>
              <h4 className={ds.titleMd}>Place: a line you cross</h4>
              <p className={cx(ds.bodySm, f.muted)}>
                A meridian runs from pole to pole, and every place on it has noon at the same moment. At Greenwich people stand across line zero with a
                foot on each side. Many of the people Meridian is for live like that: a job on one side, an idea on the other.
              </p>
            </figcaption>
          </figure>
          <figure>
            <PeakDrawing />
            <figcaption>
              <h4 className={ds.titleMd}>Peak: culmination</h4>
              <p className={cx(ds.bodySm, f.muted)}>
                A star is at its highest when it crosses the meridian; astronomers call the moment culmination. The agent is called Astra, Latin for
                stars. The two names already tell one story.
              </p>
            </figcaption>
          </figure>
        </div>
      </Sub>

      <Sub
        title="Where the line lives"
        onHold
        note="In v2 the line was the brand’s signature, not a divider: once per page or slide at most, and a headline may cross it. In v3 it is a small accent."
      >
        <div className={f.lives}>
          <Specimen name="In the mark" note="The circle, cut by it" ground="paper" height={220}>
            <LogoMark d={88} />
          </Specimen>
          <Frame w={1440} h={900} scale={0.2445} label="On a page: the website’s first view">
            <div className={f.miniPage}>
              <Ground kind="dawn" grain className={f.miniHalf} />
              <Ground kind="noon" grain className={cx(f.miniHalf, f.miniRight)} />
              <NoonLine />
              <div className={f.miniNav}>
                <Lockup size={21} />
                <span className={f.miniNavR}>Start building</span>
              </div>
              <h4 className={cx(ds.dXl, f.cross, f.miniHero)}>
                <span>Build</span>
                <span className={f.onIndigo}>anything.</span>
              </h4>
              <div className={f.miniPrompt}>
                <PromptBar />
              </div>
              <p className={cx(ds.bodyLg, f.onIndigo, f.miniPm)}>{LINES.validate}</p>
            </div>
          </Frame>
          <Frame w={1920} h={1080} scale={0.2037} label="On a slide: a title slide">
            <div className={f.miniPage}>
              <Ground kind="dawn" grain className={f.miniHalf} />
              <Ground kind="noon" grain className={cx(f.miniHalf, f.miniRight)} />
              <NoonLine />
              <div className={f.slideTop}>
                <Lockup size={28} />
              </div>
              <h4 className={cx(ds.dXl, f.cross, f.miniSlideLine)}>
                <span>
                  Know your
                  <br />
                  idea,
                </span>
                <span className={f.onIndigo}>
                  before you
                  <br />
                  build.
                </span>
              </h4>
            </div>
          </Frame>
        </div>
      </Sub>
    </Section>
  );
}

/* ---------- 1.2 Purpose and promise ---------- */

function Purpose() {
  return (
    <Section
      chapter="foundation"
      id="purpose"
      lead="Why Meridian exists, what it promises, and what the promise stands on. Each statement is built from the product as it is and the team’s own words."
    >
      <div className={f.statements}>
        <div className={f.stRow}>
          <span className={f.stKey}>Purpose</span>
          <p className={ds.dMd}>To let anyone with an idea find out whether it is worth building, and then build it.</p>
          <span className={f.stWhy}>Why we exist</span>
        </div>
        <Ground kind="dawn" grain className={cx(f.stRow, f.stPromise)}>
          <span className={f.stKey}>Promise</span>
          <p className={ds.dLg}>{LINES.know}</p>
          <span className={f.stWhy}>What every founder gets. A line from the live site.</span>
        </Ground>
        <div className={f.stRow}>
          <span className={f.stKey}>Belief</span>
          <p className={ds.dMd}>{LINES.anIdea}</p>
          <span className={f.stWhy}>Why anyone can start. Also from the live site.</span>
        </div>
      </div>

      <Sub title="Why it matters" note="From the team’s notes and the design brief, 4 and 7 December 2026.">
        <div className={f.why}>
          <p className={ds.bodyLg}>
            The people Meridian is for are often young, have an idea and little money, and may still have a job. In the team’s words, “people are
            already doing side jobs and salaried people want to make an informed decision.” Their scarcest thing is time. So the most useful thing
            Meridian can give is an honest answer before the building starts, and then the building.
          </p>
          <blockquote className={f.quote}>
            <p className={ds.dSm}>“Right direction, compass to bring your product.”</p>
            <footer className={ds.caption}>Meeting notes, 4 December 2026</footer>
          </blockquote>
        </div>
      </Sub>

      <Sub title="What the promise stands on" note="Six things the product does today. Each is shown as it appears in the product; samples are labelled.">
        <div className={f.bento}>
          <div className={cx(f.tile, f.span7)}>
            <TileHead title="Every feature gets a verdict before code" text={PRODUCT.verdicts} />
            <Card compact className={f.tileCard}>
              <Tag>Sample run on an example idea</Tag>
              <VerdictList />
            </Card>
          </div>
          <div className={cx(f.tile, f.span5)}>
            <TileHead title="One date to steer by" text={PRODUCT.date} />
            <Card compact className={f.tileCard}>
              <Tag>Example forecast</Tag>
              <DateReadout compact />
            </Card>
          </div>
          <div className={cx(f.tile, f.span5)}>
            <TileHead title="People are asked first" text={PRODUCT.customers} />
            <div className={f.asked}>
              <span className={cx(ds.numeral, f.indigo)}>40</span>
              <span className={ds.bodyMd}>
                gym owners, real and synthetic, asked about one example idea. <b>31</b> asked for class booking first.
              </span>
              <Tag>Example</Tag>
            </div>
          </div>
          <div className={cx(f.tile, f.span7)}>
            <TileHead title="Seven stages, one chat" text="Astra carries the idea through each stage in the same conversation, from the first question to the launch posts." />
            <Card compact className={f.tileCard}>
              <StageSteps current={4} />
            </Card>
          </div>
          <Ground kind="dawn" grain className={cx(f.tile, f.span6, f.tileDawn)}>
            <TileHead title="It starts with a sentence" text="The start page takes an idea straight away. There is no form to fill in first." />
            <PromptBar />
          </Ground>
          <div className={cx(f.tile, f.span6, f.tileSheet)}>
            <TileHead
              title="Things you can hold"
              text="For a physical product, Meridian designs the casing and the circuit board and quotes a fabricated prototype."
            />
            <div className={f.hw}>
              <i className={f.hwBand} aria-hidden />
              <dl className={cx(ds.spec, f.hwRows)}>
                <div>
                  <dt>Casing</dt>
                  <dd>Designed</dd>
                </div>
                <div>
                  <dt>Circuit board</dt>
                  <dd>Designed</dd>
                </div>
                <div>
                  <dt>Prototype</dt>
                  <dd>Quoted for fabrication</dd>
                </div>
                <div>
                  <dt>Units</dt>
                  <dd>Coming with Armature Labs</dd>
                </div>
              </dl>
            </div>
          </div>
        </div>
      </Sub>

      <Sub title="What we never promise" note="The promise is only as strong as the honesty around it.">
        <ul className={f.never}>
          {[
            ["Success", "The verdicts are evidence and the date is a forecast. Neither is a guarantee, and we never write as if it were."],
            ["Customers we do not have", "No invented testimonials, logos or numbers. Every illustration carries a visible “Example” label."],
            ["A partnership before it is agreed", "Armature Labs is “coming”. We say no more than both sides have agreed to say."],
            ["That nobody needs to think", "Astra does the legwork; the founder makes the calls. The product asks questions as often as it answers them."],
          ].map(([t, d]) => (
            <li key={t}>
              <span className={ds.titleMd}>{t}</span>
              <span className={cx(ds.bodyMd, f.muted)}>{d}</span>
            </li>
          ))}
        </ul>
      </Sub>
    </Section>
  );
}

function TileHead({ title, text }: { title: string; text: string }) {
  return (
    <div className={f.tileHead}>
      <h3 className={ds.titleLg}>{title}</h3>
      <p className={cx(ds.bodySm, f.muted)}>{text}</p>
    </div>
  );
}

/* ---------- 1.3 Positioning ---------- */

function Positioning() {
  return (
    <Section
      chapter="foundation"
      id="positioning"
      lead="Where Meridian stands, in plain words: who it is for, what it does and how it differs. We describe what Meridian does; we never name or describe a competitor."
    >
      <div className={f.posStatement}>
        {(
          [
            ["For", "people at the very start of a company: often young, often with a job, deciding whether an idea is worth their nights and weekends,"],
            ["Meridian is", "a product-building system with an AI agent, Astra,"],
            ["that", "takes an idea from one sentence to a launched product."],
            ["Before any code", "it tests demand with real and synthetic customers, gives every feature a verdict and forecasts the day the product will pay for itself."],
          ] as const
        ).map(([k, v]) => (
          <div key={k} className={f.posRow}>
            <span className={f.posKey}>{k}</span>
            <p className={ds.dSm}>{v}</p>
          </div>
        ))}
      </div>

      <Sub
        title="What it does: one loop, idea to revenue"
        onHold
        note="The product’s shape: stages 1 to 4 decide; nothing is built until the verdicts are in. Stages 5 to 7 build. The drawing uses the v2 split."
      >
        <div className={f.loop}>
          <Ground kind="dawn" grain className={f.loopAm} />
          <Ground kind="noon" grain className={f.loopPm} />
          <i className={f.loopLine} aria-hidden />
          <div className={f.loopHead}>
            <span>
              <b className={ds.titleMd}>Decide</b> Before the line: questions, people, position, verdicts
            </span>
            <span className={f.onIndigo}>
              <b className={ds.titleMd}>Build</b> After it: the product, the release, the launch
            </span>
          </div>
          <ol className={f.loopStages}>
            {STAGES.map((s) => (
              <li key={s.n} className={s.n > 4 ? f.onIndigo : undefined}>
                <span className={f.loopNum}>{s.n}</span>
                <span className={ds.label}>{s.name}</span>
                <span className={f.loopText}>{s.line}</span>
              </li>
            ))}
          </ol>
        </div>
      </Sub>

      <Sub title="How it differs" note="Five things a visitor would not guess, each true of the product today.">
        <ol className={f.diffs}>
          {(
            [
              ["It decides before it builds.", "Every feature gets a verdict, build, defer or kill, scored by expected commercial value, before any code is written.", <VerdictMark key="v" verdict="build">Class booking</VerdictMark>],
              ["It asks people first.", "Demand is tested with real and synthetic customers, matched to real ones, before anything is built.", <span key="p" className={f.diffStat}>31 of 40</span>],
              ["It steers by a date.", "The Revenue Viability Date forecasts the day the product starts paying for itself. It is the number the whole product steers by.", <span key="d" className={cx(f.diffStat, f.indigo)}>96 days</span>],
              ["It reaches the physical world.", "For hardware it designs the casing and the circuit board and quotes a prototype. Units are coming with Armature Labs.", <span key="h" className={f.diffBand}>Hardware</span>],
              ["It starts with a sentence.", "No account is needed. The start page takes an idea straight away.", <span key="s" className={f.diffPill}>{LINES.prompt}</span>],
            ] as [string, string, ReactNode][]
          ).map(([t, d, show]) => (
            <li key={t}>
              <h3 className={ds.dSm}>{t}</h3>
              <p className={cx(ds.bodyMd, f.muted)}>{d}</p>
              <div className={f.diffShow}>{show}</div>
            </li>
          ))}
        </ol>
        <p className={cx(ds.caption, f.hint)}>Figures beside each line come from the sample run on an example idea.</p>
      </Sub>
    </Section>
  );
}

/* ---------- 1.4 Personality ---------- */

const TRAITS: { name: string; line: string; is: string[]; not: string[]; says: string; look: ReactNode }[] = [
  {
    name: "Clear",
    line: "Says the specific thing, in plain words, and shows the evidence.",
    is: ["Plain", "Specific", "Visual"],
    not: ["Clever", "Vague", "Jargon-heavy"],
    says: "31 of the 40 asked for class booking first.",
    look: <span className={cx(ds.dMd, f.lookNum)}>31 of 40</span>,
  },
  {
    name: "Candid",
    line: "Tells the founder what the evidence says, kindly, including no.",
    is: ["Honest", "Direct", "Kind"],
    not: ["Harsh", "Hedging", "Flattering"],
    says: "Nobody asked for it. It is cut before it costs you a weekend.",
    look: <VerdictMark verdict="kill">A supplements marketplace</VerdictMark>,
  },
  {
    name: "Warm",
    line: "On the founder’s side, generous with help, never gushing.",
    is: ["Encouraging", "Generous", "Patient"],
    not: ["Gushing", "Cute", "Overfamiliar"],
    says: "An idea is all you need.",
    look: (
      <Ground kind="dawn" grain className={f.lookGround}>
        <span className={f.lookPrompt}>{LINES.prompt}</span>
      </Ground>
    ),
  },
  {
    name: "Bright",
    line: "Light, open and optimistic about what people can build.",
    is: ["Light", "Open", "Hopeful"],
    not: ["Dark", "Solemn", "Mysterious"],
    says: "Build anything.",
    look: (
      <Ground kind="noon" grain className={f.lookGround}>
        <span className={cx(ds.dSm, f.onIndigo)}>Build anything.</span>
      </Ground>
    ),
  },
  {
    name: "Decisive",
    line: "Moves the idea to the next decision, and says what comes next.",
    is: ["Focused", "Steady", "Forward"],
    not: ["Rushed", "Pushy", "Hyped"],
    says: "Here is what goes into the first version, and what waits.",
    look: (
      <span className={f.lookStep}>
        <i>4</i>
        <mark className={ds.build}>Shape workflows</mark>
      </span>
    ),
  },
];

const SCALES: [string, string, number][] = [
  ["Formal", "Casual", 58],
  ["Serious", "Playful", 34],
  ["Reserved", "Enthusiastic", 46],
  ["Expert", "Friend", 62],
  ["Quiet", "Loud", 28],
];

function Personality() {
  return (
    <Section
      chapter="foundation"
      id="personality"
      lead="If Meridian were a person, it would be the friend who has built things before: clear, candid, warm, bright and decisive. Five traits, each with its limit."
    >
      <div className={f.traits}>
        {TRAITS.map((t) => (
          <article key={t.name} className={f.trait}>
            <div className={f.traitName}>
              <h3 className={ds.dMd}>{t.name}</h3>
              <p className={cx(ds.bodyMd, f.muted)}>{t.line}</p>
            </div>
            <div className={f.traitLists}>
              <div>
                <span className={f.isKey}>Is</span>
                <ul>
                  {t.is.map((w) => (
                    <li key={w}>{w}</li>
                  ))}
                </ul>
              </div>
              <div>
                <span className={f.notKey}>Is not</span>
                <ul className={f.notList}>
                  {t.not.map((w) => (
                    <li key={w}>{w}</li>
                  ))}
                </ul>
              </div>
            </div>
            <div className={f.traitLook}>
              <div className={f.lookStage}>{t.look}</div>
              <p className={f.says}>
                <span>Sounds like</span> “{t.says}”
              </p>
            </div>
          </article>
        ))}
      </div>

      <Sub title="Calibrated" note="Where the voice sits between opposites. Set the dial here for every surface; Voice shows how it moves by moment.">
        <div className={f.scales}>
          {SCALES.map(([a, b, v]) => (
            <div key={a} className={f.scale}>
              <span className={f.scaleEnd}>{a}</span>
              <span className={f.scaleTrack}>
                <i style={{ left: `${v}%` }} />
              </span>
              <span className={cx(f.scaleEnd, f.scaleEndR)}>{b}</span>
            </div>
          ))}
        </div>
      </Sub>
    </Section>
  );
}

/* ---------- 1.5 Audiences ---------- */

const AUDIENCES: { name: string; who: string; source: string; asks: string; hear: string; show: string; idea?: string }[] = [
  {
    name: "The salaried builder",
    who: "Has a job and an idea, and builds on nights and weekends.",
    source: "Meeting notes: “salaried people want to make an informed decision”",
    asks: "Is this worth my weekends?",
    hear: LINES.know,
    show: "The verdicts, and the date",
    idea: EXAMPLE_IDEAS[0],
  },
  {
    name: "The young first-timer",
    who: "Early, with little money and no team yet.",
    source: "Meeting notes: “Target early young users”",
    asks: "Where do I even start?",
    hear: `${LINES.anIdea} ${LINES.noAccount}`,
    show: "The prompt, and the first question Astra asks",
    idea: EXAMPLE_IDEAS[2],
  },
  {
    name: "The solo builder",
    who: "Can build alone, and needs people to use what gets built.",
    source: "The product and live site: solo builders",
    asks: "Who will actually use this?",
    hear: LINES.validate,
    show: "The ideal users, and the launch posts",
    idea: EXAMPLE_IDEAS[1],
  },
  {
    name: "The pre-seed founder",
    who: "About to raise, or raising, and has to show evidence.",
    source: "The product and live site: pre-seed founders",
    asks: "When does this pay for itself?",
    hear: "The Revenue Viability Date: the day your product starts paying for itself.",
    show: "The date, and the people asked",
  },
  {
    name: "The early product manager",
    who: "Deciding what goes into a first version, with a small team.",
    source: "The product and live site: early product managers",
    asks: "What do we build first?",
    hear: "Every feature gets a verdict before any code is written.",
    show: "The verdict list, with its reasons",
  },
];

function Audiences() {
  return (
    <Section
      chapter="foundation"
      id="audiences"
      lead="Meridian is for people at the very start of a company. Most are young, have an idea and little money, may still have a job, and are deciding whether the idea is worth their nights and weekends."
    >
      <div className={f.audFacts}>
        <div>
          <span className={ds.caption}>First audience</span>
          <p className={ds.titleLg}>India, without limiting it to India</p>
          <p className={cx(ds.bodySm, f.muted)}>The live site’s examples are Indian: a CBSE maths tutor, GST books for wholesalers, Razorpay for payments.</p>
        </div>
        <div>
          <span className={ds.caption}>Where they are</span>
          <p className={ds.titleLg}>Instagram, X, LinkedIn, Discord</p>
          <p className={cx(ds.bodySm, f.muted)}>The team plans Instagram and X accounts and a Discord community. Meridian itself publishes launch posts to LinkedIn.</p>
        </div>
        <div>
          <span className={ds.caption}>What they share</span>
          <p className={ds.titleLg}>Little time, a real idea</p>
          <p className={cx(ds.bodySm, f.muted)}>Every message answers the same worry: is this idea worth the time it will take?</p>
        </div>
      </div>

      <div className={f.audList}>
        <div className={f.audHead}>
          <span>Who</span>
          <span>They ask</span>
          <span>They need to hear</span>
        </div>
        {AUDIENCES.map((a) => (
          <article key={a.name} className={f.aud}>
            <div className={f.audWho}>
              <h3 className={ds.titleLg}>{a.name}</h3>
              <p className={ds.bodySm}>{a.who}</p>
              <p className={f.audSource}>{a.source}</p>
            </div>
            <p className={cx(ds.dSm, f.audAsk)}>“{a.asks}”</p>
            <div className={f.audHear}>
              <p className={ds.titleLg}>{a.hear}</p>
              <p className={f.audShow}>
                <span>Show them</span> {a.show}
              </p>
              {a.idea && (
                <span className={f.audIdea}>
                  <Tag>Example idea</Tag> <span className={ds.caption}>{a.idea}</span>
                </span>
              )}
            </div>
          </article>
        ))}
      </div>

      <Sub title="Also reading" note="People who are not founders but meet the brand: what each needs from it.">
        <SpecTable
          head={["Reader", "Needs", "Start with"]}
          rows={[
            ["Partners (Armature Labs)", "Exact words about what is agreed, and their logo treated properly", "Logo: partnership lockups"],
            ["Press and events", "A short, true description and a clean logo", "Voice: messaging and boilerplate"],
            ["The community (Discord, planned)", "In the team’s words: “educate, engage, empower”", "Voice: tone by moment"],
            ["The team and contractors", "One system for every surface", "DESIGN.md, then this book"],
          ]}
        />
      </Sub>
    </Section>
  );
}

/* ---------- 1.6 Brand architecture ---------- */

function Architecture() {
  return (
    <Section
      chapter="foundation"
      id="architecture"
      lead="A branded house: one master brand, and everything inside it named for what it does. Only Meridian has a logo. Astra is a character, not a sub-brand; the stages, verdicts and the date are named ideas, not products."
    >
      <div className={f.arch}>
        <svg className={f.archWires} viewBox="0 0 1024 800" aria-hidden>
          <path d="M512 150V196M170 196H854M170 196V232M512 196V232M854 196V232" />
          <path d="M512 502V525M300 525H782M300 525V548M782 525V548" />
          <path className={f.archDashed} d="M652 94H748" />
        </svg>

        <div className={cx(f.node, f.nMaster)}>
          <span className={f.nKind}>Master brand</span>
          <Lockup size={34} />
          <span className={f.nNote}>The company, the product and the only logo</span>
        </div>

        <div className={cx(f.node, f.nPartner)}>
          <span className={f.nKind}>Partnership, coming</span>
          <span className={f.partnerName}>Armature Labs</span>
          <span className={f.nNote}>Partner’s logo here, joined as Meridian × partner</span>
        </div>
        <span className={f.archTimes} aria-hidden>
          ×
        </span>

        <div className={cx(f.node, f.nAstra)}>
          <span className={f.nKind}>The agent</span>
          <span className={ds.dSm}>Astra</span>
          <Bubble from="astra">Before anything is built: who pays?</Bubble>
          <span className={f.nNote}>A name and a voice in the chat. No logo, no face.</span>
        </div>

        <div className={cx(f.node, f.nStages)}>
          <span className={f.nKind}>The way it works</span>
          <span className={ds.dSm}>Seven stages</span>
          <ol className={f.archStages}>
            {STAGES.map((s) => (
              <li key={s.n}>
                <i>{s.n}</i>
                <span>{s.short === "mvp" ? "MVP" : s.short}</span>
              </li>
            ))}
          </ol>
          <span className={f.nNote}>Numbered 1 to 7, always in this order</span>
        </div>

        <div className={cx(f.node, f.nShow)}>
          <span className={f.nKind}>Proof</span>
          <span className={ds.dSm}>Showcases</span>
          <ul className={f.archShow}>
            {SHOWCASES.map((s) => (
              <li key={s.name}>
                <span>{s.name}</span>
                <span className={f.showStatus}>{s.status}</span>
              </li>
            ))}
          </ul>
        </div>

        <div className={cx(f.node, f.nVerdicts)}>
          <span className={f.nKind}>Named idea</span>
          <span className={ds.dSm}>Verdicts</span>
          <span className={f.archMarks}>
            <VerdictMark verdict="build">Class booking</VerdictMark>
            <VerdictMark verdict="defer">Diet plans</VerdictMark>
            <VerdictMark verdict="kill">Supplements</VerdictMark>
          </span>
          <span className={f.nNote}>Build, defer, kill: always all three, in this order</span>
        </div>

        <div className={cx(f.node, f.nDate)}>
          <span className={f.nKind}>Named idea</span>
          <span className={ds.dSm}>Revenue Viability Date</span>
          <span className={f.archDate}>
            <span className={cx(ds.dSm, f.indigo)}>96 days</span>
            <Tag>Example forecast</Tag>
          </span>
          <span className={f.nNote}>Written in full the first time, then “the date”</span>
        </div>
      </div>

      <Sub title="Naming" note="How each name is written. Names are set in the running text’s style; none of them gets its own typeface, colour or logo.">
        <SpecTable
          head={["Name", "Write", "Never", "Notes"]}
          rows={[
            ["Meridian", "Meridian", "MERIDIAN, meridian, Meridian AI", "One name for the company and the product"],
            ["Astra", "Astra; “it” after that", "ASTRA, Astra AI, the bot, our AI", "The agent. No logo, avatar face or mascot"],
            ["The stages", "Brainstorm idea, Target ideal users, Build positioning, Shape workflows, Develop MVP, Deploy and release, Market to socials", "Steps, phases, modules", "Short forms where space is tight: idea, users, positioning, workflows, MVP, deploy, market"],
            ["Verdicts", "build, defer, kill", "approve, reject, pass, score", "Lower case in sentences; always all three when listed"],
            ["Revenue Viability Date", "Revenue Viability Date, then “the date”", "RVD, break-even date, profit date", "Always a forecast; illustrative ones say “Example forecast”"],
            ["Showcases", "Showcases", "Case studies, customers, clients", "Real products built with Meridian, as listed on the live site"],
            ["Armature Labs", "Coming with Armature Labs", "Powered by, in partnership with", "Until the partnership is announced; their own logo only"],
          ]}
        />
      </Sub>
      <Note title="Sample">
        The sample run in this chapter (a booking tool for indie gyms, 40 owners asked, 96 days) is invented to show how the product looks. It is labelled
        wherever it appears.
      </Note>
    </Section>
  );
}
