import type { Metadata } from "next";
import { LINES, PRODUCT, SAMPLE_RUN, STAGES } from "../_brand/content";
import { NOON, noonVars } from "../_brand/noon";
import { LanyardDiagram } from "./Diagram";
import s from "./brand.module.css";

export const metadata: Metadata = {
  title: "Brand palette v2: Noon. Meridian",
};

/*
 * The v2 palette shown in use, as the first draft of the landing page's
 * language: Noon Line's paper, ink and cobalt; One Light's colours only as
 * gradients; The Edit's marks only inside product pieces; one orange band
 * where something physical is built.
 */
export default function Page() {
  return (
    <main className={s.page} style={noonVars()}>
      <Hero />
      <Inside />
      <Armature />
      <Close />
    </main>
  );
}

function Arrow() {
  return (
    <svg width="20" height="20" viewBox="0 0 20 20" fill="none" aria-hidden>
      <path d="M4 10h11M11 5l5 5-5 5" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" />
    </svg>
  );
}

function Prompt() {
  return (
    <div className={s.prompt}>
      <input className={s.promptInput} placeholder={LINES.prompt} aria-label="Your business idea" />
      <button type="button" className={s.send} aria-label="Send">
        <Arrow />
      </button>
    </div>
  );
}

function Hero() {
  return (
    <header className={s.hero}>
      <div className={`${s.half} ${s.am}`} />
      <div className={`${s.half} ${s.pm}`} />
      <div className={s.grain} />
      <div className={s.ticks} />
      <div className={s.noonLine} />

      <nav className={s.nav}>
        <div className={s.navLeft}>
          <a href="#" className={s.wordmark}>
            <span className={s.mark} />
            Meridian
          </a>
          <a href="#">How it works</a>
        </div>
        <div className={s.navRight}>
          <a href="#">Showcases</a>
          <a href="#" className={s.start}>
            Start
          </a>
        </div>
      </nav>

      <h1 className={s.heroLine}>
        <span className={s.before}>Build</span>
        <span className={s.after}>anything.</span>
      </h1>

      <div className={s.heroAm}>
        <p className={s.heroSay}>Too many ideas? Start with one sentence.</p>
        <Prompt />
        <p className={s.fine}>{LINES.noAccount}</p>
      </div>

      <div className={s.heroPm}>
        <div className={s.classes}>
          <div className={s.classesHead}>
            <span>Classes today</span>
            <span className={s.example}>Example</span>
          </div>
          {[
            ["07:00", "Spin"],
            ["08:30", "Yoga flow"],
            ["18:00", "Strength"],
          ].map(([t, n], i) => (
            <div key={t} className={s.classRow}>
              <span className={s.time}>{t}</span>
              <span>{n}</span>
              <span className={i === 0 ? s.booked : s.book}>{i === 0 ? "Booked" : "Book"}</span>
            </div>
          ))}
        </div>
        <p className={s.heroPmLine}>{LINES.validate}</p>
      </div>

      <div className={s.clock}>
        <span>
          <b>a.m.</b> before Meridian
        </span>
        <span>
          <b>p.m.</b> after Meridian
        </span>
      </div>
    </header>
  );
}

function Inside() {
  const weeks = Math.ceil(SAMPLE_RUN.viabilityInDays / 7);
  return (
    <section className={s.inside}>
      <div className={s.wrap}>
        <div className={s.head}>
          <h2 className={s.h2}>Know your idea, before you build.</h2>
          <p className={s.headLine}>{PRODUCT.verdicts}</p>
        </div>

        <div className={s.bento}>
          <article className={`${s.card} ${s.run}`}>
            <p className={s.cardLabel}>Sample run on an example idea</p>
            <h3 className={s.runIdea}>{SAMPLE_RUN.idea}</h3>
            <ul className={s.edits}>
              {SAMPLE_RUN.features.map((f) => (
                <li key={f.feature} className={s.edit}>
                  <span className={s.feature}>
                    {f.verdict === "build" && <mark className={s.kept}>{f.feature}</mark>}
                    {f.verdict === "defer" && (
                      <span className={s.deferred}>
                        <b>defer</b> {f.feature}
                      </span>
                    )}
                    {f.verdict === "kill" && (
                      <span className={s.killed}>
                        <b>kill</b> <s>{f.feature}</s>
                      </span>
                    )}
                  </span>
                  <span className={s.reason}>{f.reason}</span>
                </li>
              ))}
            </ul>
            <div className={s.people}>
              <div className={s.dots} aria-hidden>
                {Array.from({ length: 40 }, (_, i) => (
                  <i key={i} className={i < 31 ? s.dotOn : undefined} />
                ))}
              </div>
              <p className={s.asked}>
                Asked: {SAMPLE_RUN.asked}. 31 wanted class booking first.
              </p>
            </div>
          </article>

          <article className={`${s.card} ${s.date}`}>
            <p className={s.cardLabel}>Example forecast</p>
            <div className={s.dateNum}>
              {SAMPLE_RUN.viabilityInDays}
              <span>days</span>
            </div>
            <p className={s.dateLine}>to the Revenue Viability Date: {PRODUCT.date.replace(/^The Revenue Viability Date is /, "")}</p>
            <div className={s.weeks} aria-hidden>
              {Array.from({ length: weeks }, (_, i) => (
                <i key={i} className={i === weeks - 1 ? s.weekNow : undefined} style={{ height: `${24 + (i / (weeks - 1)) * 76}%` }} />
              ))}
            </div>
          </article>

          <article className={`${s.card} ${s.stages}`}>
            <p className={s.cardLabel}>Seven stages, one chat</p>
            <ol className={s.stageList}>
              {STAGES.map((st) => (
                <li key={st.n} className={st.n < 3 ? s.done : st.n === 3 ? s.now : undefined}>
                  <span className={s.stageN}>{st.n}</span>
                  <span>{st.n === 3 ? <mark className={s.kept}>{st.name}</mark> : st.name}</span>
                </li>
              ))}
            </ol>
          </article>
        </div>
      </div>
    </section>
  );
}

function Armature() {
  const rows = [
    ["Validate", "Demand tested with real and synthetic customers"],
    ["Design", "A hardware prototype, drawn by Meridian"],
    ["Build", "Real units, made with Armature Labs"],
    ["Launch", "Pilot users, a changelog, the next version"],
  ];
  return (
    <section className={s.sheet}>
      <div className={s.band}>
        <span className={s.bandWord}>Physical products</span>
        <svg className={s.bandArrow} viewBox="0 0 48 48" aria-hidden>
          <path d="M10 38 38 10M16 10h22v22" fill="none" stroke="currentColor" strokeWidth="5" strokeLinecap="square" />
        </svg>
      </div>
      <div className={s.sheetBody}>
        <div className={s.sheetTop}>
          <span>Meridian × Armature Labs</span>
          <span>Hardware, from idea to unit</span>
          <span>Build sheet 001</span>
        </div>
        <div className={s.sheetGrid}>
          <div className={s.sheetText}>
            <span className={s.soon}>Coming with Armature Labs</span>
            <h2 className={s.sheetTitle}>Ideas you can hold.</h2>
            <p className={s.sheetPara}>
              Meridian already designs hardware prototypes. With Armature Labs, the same loop goes one step further: the
              physical product gets built, too.
            </p>
            <table className={s.spec}>
              <thead>
                <tr>
                  <th>Stage</th>
                  <th>Output</th>
                </tr>
              </thead>
              <tbody>
                {rows.map(([a, b]) => (
                  <tr key={a}>
                    <td>{a}</td>
                    <td>{b}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
          <figure className={s.drawing}>
            <figcaption className={s.drawingHead}>
              <span>SafeGuard Lanyard, exploded</span>
              <span>A real product built with Meridian. Drawn for this page.</span>
            </figcaption>
            <LanyardDiagram className={s.diagram} />
          </figure>
        </div>
      </div>
    </section>
  );
}

function Close() {
  const c = NOON.core;
  return (
    <section className={s.close}>
      <div className={s.grain} />
      <div className={s.wrap}>
        <h2 className={s.closeLine}>{LINES.anIdea}</h2>
        <div className={s.closeRow}>
          <Prompt />
          <p className={s.closeNote}>{LINES.know}</p>
        </div>
        <footer className={s.foot}>
          <span className={s.wordmark}>
            <span className={s.mark} />
            Meridian
          </span>
          <span className={s.key}>
            Palette v2, Noon: paper {c.paper} · ink {c.ink} · cobalt {c.cobalt} · light (gradients only){" "}
            {Object.values(NOON.light).join(" ")} · marks {NOON.marks.lime} {NOON.marks.lilac} · band {NOON.band.orange}
          </span>
          <span>© 2026 Meridian</span>
        </footer>
      </div>
    </section>
  );
}
